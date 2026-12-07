import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { loadModule } from './helpers/loadModule';
import { isPersonalAIEnabled } from '../src/lib/aiMode';
import { cloudAI } from '../src/lib/cloudAI';
import * as settingsModule from '../src/lib/settings';

const originalMode = process.env.NEXT_PUBLIC_AI_MODE;
const originalKey = process.env.OPENAI_API_KEY;
afterEach(() => {
  if (originalMode === undefined) delete process.env.NEXT_PUBLIC_AI_MODE;
  else process.env.NEXT_PUBLIC_AI_MODE = originalMode;
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalKey;
  cloudAI.initialize();
});

for (const name of ['story', 'image', 'suggestions']) {
  test(`${name} rejects hosted requests without contacting a provider`, async () => {
    delete process.env.NEXT_PUBLIC_AI_MODE;
    process.env.OPENAI_API_KEY = 'synthetic-operator-secret';
    let calls = 0;
    const route = loadModule<{ POST: (request: Request) => Promise<Response> }>(`src/app/api/achievements/${name}/route.ts`, {
      'next/server': { NextResponse: { json: (body: unknown, init?: ResponseInit) => Response.json(body, init) } },
      'next-auth': { getServerSession: async () => ({ user: { id: 'alice' } }) },
      '@/lib/auth': { authOptions: {} },
      '@/lib/rateLimit': { applyRateLimit: async () => null },
      '@/lib/aiMode': { isPersonalAIEnabled },
      '@/lib/server/userSettings': {},
      '@/lib/settings': { SettingsService: { getInstance: () => ({ getAISettings: () => ({ achievementText: {}, achievementImage: {} }) }) }, normalizeAITextModel: () => 'gpt-5.4-mini' },
      '@/lib/db/prisma': { prisma: {} },
    }, { fetch: async () => { calls++; return Response.json({}); }, console: { error() {} } });
    const response = await route.POST(new Request('http://localhost/api', { method: 'POST', body: JSON.stringify({ title: 'A', description: 'B', apiKey: 'personal-key', sessions: [{ timestamp: '2026-01-01', distance: 1000, duration: 300, avgSplit: 150, avgPower: 100, avgStrokeRate: 25 }] }) }));
    assert.equal(response.status, 503);
    assert.equal(calls, 0);
    process.env.NEXT_PUBLIC_AI_MODE = 'personal';
    const missingKey = await route.POST(new Request('http://localhost/api', { method: 'POST', body: JSON.stringify({ title: 'A', description: 'B', sessions: [{ distance: 1000 }] }) }));
    assert.equal(missingKey.status, 401, 'personal mode must not fall back to an operator key');
    assert.equal(calls, 0);
  });
}

test('browser BYOK requires explicit personal mode and clears a previous configuration', () => {
  process.env.NEXT_PUBLIC_AI_MODE = 'personal';
  assert.equal(cloudAI.initialize('synthetic-personal-key'), true);
  delete process.env.NEXT_PUBLIC_AI_MODE;
  assert.equal(cloudAI.initialize('synthetic-personal-key'), false);
  assert.equal(cloudAI.isConfigured(), false);
});

test('chat title generation sends Luna with the existing short output budget', async (t) => {
  process.env.NEXT_PUBLIC_AI_MODE = 'personal';
  cloudAI.initialize('synthetic-personal-key');
  const provider = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ output_text: '"First Splash"' }));

  assert.equal(await cloudAI.generateChatTitle('I finished my first row.'), 'First Splash');
  assert.equal(provider.mock.callCount(), 1);
  const [url, init] = provider.mock.calls[0].arguments;
  assert.equal(url, 'https://api.openai.com/v1/responses');
  assert.ok(init);
  assert.partialDeepStrictEqual(JSON.parse(String(init.body)), {
    model: 'gpt-6-luna', reasoning: { effort: 'none' }, max_output_tokens: 50, store: false,
  });
});

test('image text extraction sends Luna only while the personal key remains enabled', async (t) => {
  process.env.NEXT_PUBLIC_AI_MODE = 'personal';
  let openaiApiKey = 'synthetic-personal-key';
  const requests: { url: string; init: RequestInit }[] = [];
  const { processImage } = loadModule<Pick<typeof import('../src/lib/documentProcessor'), 'processImage'>>(
    'src/lib/documentProcessor.ts', {
      '@/lib/settings': {
        ...settingsModule,
        settings: { getAISettings: () => ({ cloudAIEnabled: true, openaiApiKey }) },
      },
    }, {
      Image: class {
        width = 1;
        height = 1;
        onload?: () => void;
        set src(_value: string) { this.onload?.(); }
      },
      document: {
        createElement: () => ({
          getContext: () => ({ drawImage() {} }),
          toBlob: (callback: (blob: Blob) => void) => callback(new Blob(['fixture'])),
        }),
      },
      btoa,
      fetch: async (url: string, init: RequestInit) => {
        requests.push({ url, init });
        return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text: 'First Splash' }] }] });
      },
    },
  );
  const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNjcAAAAASUVORK5CYII=';
  const image = new File([Buffer.from(b64, 'base64')], 'fixture.png', { type: 'image/png' });
  assert.equal((await processImage(image)).extractedText, 'First Splash');
  assert.equal(requests.length, 1);
  const [{ url, init }] = requests;
  assert.equal(url, 'https://api.openai.com/v1/responses');
  assert.partialDeepStrictEqual(JSON.parse(String(init.body)), {
    model: 'gpt-6-luna', reasoning: { effort: 'none' }, max_output_tokens: 2000,
    input: [{ content: [{ type: 'input_image', image_url: `data:image/png;base64,${b64}` }] }],
  });

  t.mock.method(image, 'arrayBuffer', async () => {
    openaiApiKey = '';
    return new ArrayBuffer(1);
  });
  assert.equal((await processImage(image)).extractedText, '');
  assert.equal(requests.length, 1, 'removing the key during the read prevents the next upload');
});

test('scanned PDF extraction respects cloud AI being switched off while the file is read', async (t) => {
  process.env.NEXT_PUBLIC_AI_MODE = 'personal';
  let cloudAIEnabled = true;
  const provider = t.mock.fn(async () => Response.json({}));
  const { processPDF } = loadModule<Pick<typeof import('../src/lib/documentProcessor'), 'processPDF'>>(
    'src/lib/documentProcessor.ts', {
      unpdf: { getDocumentProxy: async () => ({}), extractText: async () => ({ text: '', totalPages: 1 }) },
      '@/lib/settings': { settings: { getAISettings: () => ({ cloudAIEnabled, openaiApiKey: 'synthetic-key' }) } },
    }, { btoa, fetch: provider },
  );
  const file = new File(['scan'], 'scan.pdf', { type: 'application/pdf' });
  let reads = 0;
  t.mock.method(file, 'arrayBuffer', async () => {
    if (++reads === 2) cloudAIEnabled = false;
    return new ArrayBuffer(1);
  });
  assert.equal((await processPDF(file)).extractedText, '');
  assert.equal(reads, 2);
  assert.equal(provider.mock.callCount(), 0);
});
