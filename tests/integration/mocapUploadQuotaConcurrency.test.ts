import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, truncate } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { INGESTION_LIMITS as limits } from '../../src/lib/ingestionLimits';
import { BYTES_PER_FRAME_V1, encodeFrame, encodeHeader, HEADER_SIZE, KEYPOINTS_PER_FRAME_V1 } from '../../src/lib/mocap/poseFrameStream';
import { LocalDiskStorage } from '../../src/lib/mocap/storage';
import { loadModule } from '../helpers/loadModule';

type Endpoint = 'pose-stream' | 'video';
type Route = Pick<typeof import('../../src/app/api/mocap/sessions/[id]/pose-stream/route'), 'POST' | 'GET'>;

const poseFps = 1;
const poseCap = HEADER_SIZE + limits.recordingSeconds * poseFps * BYTES_PER_FRAME_V1;

function frame(timestampMs: number) {
  return encodeFrame({ timestampMs, keypoints: new Float32Array(KEYPOINTS_PER_FRAME_V1 * 3), qualityFlags: 0 });
}

async function waitForContendingUpload(admin: Pool) {
  const deadline = performance.now() + 3_000;
  do {
    const { rows } = await admin.query<{ waiting: boolean }>(`
      SELECT EXISTS (
        SELECT 1
        FROM pg_stat_activity AS contender
        JOIN pg_stat_activity AS writer
          ON writer.pid = ANY(pg_blocking_pids(contender.pid))
        WHERE contender.datname = 'rowing_upload_quota_test'
          AND contender.application_name = 'quota-upload-contender'
          AND writer.application_name = 'quota-upload-writer'
          AND contender.wait_event_type = 'Lock'
          AND contender.query LIKE '%FROM "MocapSession"%FOR UPDATE%'
      ) AS waiting
    `);
    if (rows[0].waiting) return;
    await delay(15);
  } while (performance.now() < deadline);
  assert.fail('The second upload did not wait for the first upload’s recording row lock');
}

test('capture upload quotas with disposable PostgreSQL and disk storage', { timeout: 45_000 }, async t => {
  const target = new URL(process.env.TEST_DATABASE_URL ?? '');
  assert(['postgres:', 'postgresql:'].includes(target.protocol));
  assert.equal(target.hostname, '127.0.0.1');
  assert(target.port, 'use an explicit disposable PostgreSQL port');
  assert.equal(target.pathname, '/rowing_upload_quota_test', 'disposable upload quota database only');
  assert.equal(target.search + target.hash, '', 'database URL options and fragments are not supported');

  const adminUrl = new URL(target);
  adminUrl.pathname = '/postgres';
  const admin = new Pool({ connectionString: adminUrl.href, connectionTimeoutMillis: 2_000, query_timeout: 4_000 });
  const writerPool = new Pool({ connectionString: target.href, application_name: 'quota-upload-writer', max: 1 });
  const contenderPool = new Pool({ connectionString: target.href, application_name: 'quota-upload-contender', max: 1 });
  const writer = new PrismaClient({ adapter: new PrismaPg(writerPool) });
  const contender = new PrismaClient({ adapter: new PrismaPg(contenderPool) });
  const root = await mkdtemp(path.join(tmpdir(), 'mocap-upload-quota-'));
  const storage = new LocalDiskStorage(root);
  let created = false;

  try {
    await admin.query('CREATE DATABASE rowing_upload_quota_test');
    created = true;
    execFileSync(process.execPath, [path.resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], {
      env: { PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: 'test', DATABASE_URL: target.href, DIRECT_URL: target.href },
      stdio: 'pipe',
      timeout: 20_000,
    });
    const user = await writer.user.create({ data: { email: 'upload-quota@example.invalid' } });
    function route(prisma: PrismaClient, endpoint: Endpoint) {
      const storageBoundary = { getMocapStorage: () => storage };
      const boundaries = {
        '@/lib/db/prisma': { prisma },
        '@/lib/auth': { authOptions: {} },
        'next-auth': { getServerSession: async () => ({ user: { id: user.id } }) },
        '@/lib/rateLimit': { applyRateLimit: async () => null },
      };
      const upload = loadModule<typeof import('../../src/lib/mocap/captureUpload')>(
        'src/lib/mocap/captureUpload.ts', { ...boundaries, './storage': storageBoundary },
      );
      return loadModule<Route>(`src/app/api/mocap/sessions/[id]/${endpoint}/route.ts`, {
        ...boundaries, '@/lib/mocap/captureUpload': upload, '@/lib/mocap/storage': storageBoundary,
      });
    }

    async function fixture(endpoint: Endpoint, cap: number, chunkSize: number) {
      const id = randomUUID();
      const capture = await writer.mocapSession.create({ data: {
        id, userId: user.id, status: 'capturing',
        videoStoragePath: storage.videoPath(user.id, id),
        poseStreamPath: storage.poseStreamPath(user.id, id),
        source: 'browser', captureModelVersion: 'test', capturePerspective: 'side-right', captureFps: poseFps,
      } });
      const pose = endpoint === 'pose-stream';
      const storagePath = pose ? capture.poseStreamPath : capture.videoStoragePath;
      const start = cap - chunkSize;
      await storage.appendBytes(storagePath, pose ? encodeHeader({ fps: poseFps }) : new Uint8Array());
      // The hole gives the recording its near-cap size without allocating the preceding chunks.
      await truncate(path.join(root, storagePath), start);
      const url = `http://test/api/mocap/sessions/${id}/${endpoint}`;
      const context = { params: Promise.resolve({ id }) };
      const upload = route(writer, endpoint);
      return {
        storagePath,
        start,
        post: (bytes: Uint8Array) => upload.POST(new Request(url, { method: 'POST', body: new Uint8Array(bytes) }), context),
        compete: (bytes: Uint8Array) => route(contender, endpoint).POST(new Request(url, { method: 'POST', body: new Uint8Array(bytes) }), context),
        async assertReplay(bytes: Uint8Array) {
          // Video replay is available after capture. Seed that state to test the range response.
          if (!pose) await writer.mocapSession.update({ where: { id }, data: { status: 'ready' } });
          assert.equal(await storage.size(storagePath), cap);
          const replay = await upload.GET(new Request(url, { headers: { Range: `bytes=${start}-${cap - 1}` } }), context);
          assert.equal(replay.status, 206);
          assert.equal(replay.headers.get('Content-Range'), `bytes ${start}-${cap - 1}/${cap}`);
          assert.deepEqual(new Uint8Array(await replay.arrayBuffer()), bytes);
        },
      };
    }

    const videoA = new Uint8Array([0x1f, 0x43, 0xb6, 0x75]);
    const videoB = new Uint8Array([0xa3, 0x81, 0x00, 0x01]);
    const scenarios = [
      { endpoint: 'pose-stream', cap: poseCap, first: frame(28_799_000), second: frame(28_800_000), appended: 1, limitMessage: /^Pose recording limit reached/ },
      { endpoint: 'video', cap: limits.videoBytes, first: videoA, second: videoB, appended: videoA.byteLength, limitMessage: /^Video recording limit reached/ },
    ] satisfies { endpoint: Endpoint; cap: number; first: Uint8Array; second: Uint8Array; appended: number; limitMessage: RegExp }[];

    for (const { endpoint, cap, first, second, appended, limitMessage } of scenarios) {
      await t.test(`concurrent ${endpoint} chunks fit individually and only one is stored`, async () => {
        assert.equal(second.byteLength, first.byteLength, 'each chunk exactly fits the initial space');
        const recording = await fixture(endpoint, cap, first.byteLength);
        const reachedAppend = Promise.withResolvers<void>();
        const releaseAppend = Promise.withResolvers<void>();
        const append = storage.appendBytes.bind(storage);
        storage.appendBytes = async (storagePath, bytes) => {
          reachedAppend.resolve();
          await releaseAppend.promise;
          await append(storagePath, bytes);
        };

        const winner = recording.post(first);
        let loser: Promise<Response> | undefined;
        try {
          await Promise.race([
            reachedAppend.promise,
            winner.then(response => assert.fail(`First upload returned HTTP ${response.status} before entering storage`)),
            delay(3_000, undefined, { ref: false }).then(() => assert.fail('The first upload did not enter storage')),
          ]);
          loser = recording.compete(second);
          await waitForContendingUpload(admin);
          releaseAppend.resolve();
          const [accepted, rejected] = await Promise.all([winner, loser]);
          assert.equal(accepted.status, 200);
          assert.deepEqual(await accepted.json(), { appended });
          assert.equal(rejected.status, 413);
          assert.match((await rejected.json()).error, limitMessage);
          await recording.assertReplay(first);
        } finally {
          releaseAppend.resolve();
          await Promise.allSettled([winner, loser]);
          storage.appendBytes = append;
        }
      });
    }

    await t.test('a video append can survive a storage failure response and still counts against a retry', async () => {
      const recording = await fixture('video', limits.videoBytes, videoA.byteLength);
      const append = storage.appendBytes.bind(storage);
      // A storage service can persist an append and lose its acknowledgement.
      storage.appendBytes = async (storagePath, bytes) => {
        await append(storagePath, bytes);
        throw new Error('Injected failure after storage persisted the chunk');
      };
      try {
        assert.equal((await recording.post(videoA)).status, 500);
        assert.equal(await storage.size(recording.storagePath), limits.videoBytes);
        assert.deepEqual(await storage.read(recording.storagePath, { start: recording.start }), videoA);
      } finally {
        storage.appendBytes = append;
      }
      const retry = await recording.post(videoA);
      assert.equal(retry.status, 413);
      assert.match((await retry.json()).error, /^Video recording limit reached/);
      await recording.assertReplay(videoA);
    });
  } finally {
    try {
      await Promise.all([writer.$disconnect(), contender.$disconnect()]);
      await Promise.all([writerPool.end(), contenderPool.end()]);
      if (created) await admin.query('DROP DATABASE rowing_upload_quota_test');
    } finally {
      await Promise.all([admin.end(), rm(root, { recursive: true, force: true })]);
    }
  }
});
