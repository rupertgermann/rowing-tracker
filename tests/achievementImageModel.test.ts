import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AI_ACHIEVEMENT_IMAGE_MODEL_OPTIONS } from '../src/lib/aiModelOptions';
import { settings, type SettingsService } from '../src/lib/settings';
import { loadModule } from './helpers/loadModule';

const flare = 'gpt-image-2.6-flare';
const legacyModels = ['gpt-image-2', 'gpt-image-1.5', 'gpt-image-1', 'gpt-image-1-mini'];
const personalKey = 'synthetic-personal-key';
const authImports = {
  'next/server': { NextResponse: { json: Response.json } },
  'next-auth': { getServerSession: async () => ({ user: { id: 'alice' } }) },
  '@/lib/auth': { authOptions: {} },
};

function post(api: string, body: unknown) {
  return new Request(`http://localhost/api/${api}`, { method: 'POST', body: JSON.stringify(body) });
}

function settingsRoutes() {
  let row: Record<string, unknown> = {};
  const prisma = {
    userSettings: {
      findUnique: async () => row,
      upsert: async ({ update }: { update: Record<string, unknown> }) => {
        row = { ...row, ...update };
        return row;
      },
    },
  };
  const imports = { ...authImports, '@/lib/db/prisma': { prisma } };
  const serverSettings = loadModule('src/lib/server/userSettings.ts', imports);
  const load = (name: string) => loadModule<{
    GET(): Promise<Response>;
    POST(request: Request): Promise<Response>;
  }>(`src/app/api/${name}/route.ts`, { ...imports, '@/lib/server/userSettings': serverSettings });

  return {
    settingsRoute: load('settings'),
    aiConfigRoute: load('ai-config'),
    seed: (data: typeof row) => { row = data; },
    read: () => row,
  };
}

function imageRoute() {
  const providerRequests: Record<string, unknown>[] = [];
  const { POST } = loadModule<{ POST(request: Request): Promise<Response> }>('src/app/api/achievements/image/route.ts', {
    ...authImports,
    '@/lib/aiMode': { isPersonalAIEnabled: () => true },
    '@/lib/rateLimit': { applyRateLimit: async () => null },
  }, {
    console: { ...console, log: () => {} },
    fetch: async (url: string, init: RequestInit) => {
      assert.equal(url, 'https://api.openai.com/v1/images/generations');
      assert.equal(init.method, 'POST');
      assert.equal(new Headers(init.headers).get('authorization'), `Bearer ${personalKey}`);
      providerRequests.push(JSON.parse(String(init.body)));
      return Response.json({ data: [{ b64_json: 'dGVzdA==' }] });
    },
  });
  return {
    providerRequests,
    generate: (options: Record<string, unknown>) => POST(post('achievements/image', {
      title: 'First row', description: 'First kilometer', apiKey: personalKey, ...options,
    })),
  };
}

test('settings APIs migrate legacy image and Nano models on load and save', async () => {
  const app = settingsRoutes();
  for (const model of legacyModels) {
    const aiConfig = {
      achievementImageModel: model, achievementImageQuality: 'high',
      chat: { model: 'gpt-5.4', reasoning: 'low' },
      insights: { model: 'gpt-5.4-nano', verbosity: 'low' },
      userProfileGeneration: { model: 'gpt-5-nano', reasoning: 'none' },
    };
    const migratedConfig = {
      ...aiConfig,
      achievementImageModel: flare,
      insights: { ...aiConfig.insights, model: 'gpt-6-luna' },
      userProfileGeneration: { ...aiConfig.userProfileGeneration, model: 'gpt-6-luna' },
    };
    for (const [endpoint, route, key] of [
      ['settings', app.settingsRoute, 'settings'],
      ['ai-config', app.aiConfigRoute, 'config'],
    ] as const) {
      app.seed({ theme: 'dark', cloudAIEnabled: true, maxTokens: 1400, aiConfig });
      assert.deepEqual((await (await route.GET()).json())[key].aiConfig, migratedConfig, model);
      assert.deepEqual(app.read().aiConfig, aiConfig, 'reading does not rewrite the stored profile');

      const saved = await route.POST(post(endpoint, { aiConfig, cloudAIEnabled: true, maxTokens: 1400 }));
      assert.equal(saved.status, 200, model);
      assert.deepEqual((await saved.json())[key].aiConfig, migratedConfig);
      assert.deepEqual(JSON.parse(JSON.stringify(app.read())), {
        theme: 'dark', cloudAIEnabled: true, maxTokens: 1400, aiConfig: migratedConfig,
      });
    }
  }
  const invalid = await app.settingsRoute.POST(post('settings', { aiConfig: { achievementImageModel: 'unknown' } }));
  assert.equal(invalid.status, 400);
});

test('cached settings migrate each legacy model and a regular save reaches the image API with Flare', async () => {
  const defaults = settings.getSettings();
  assert.equal(defaults.aiSettings.achievementImageModel, flare);
  assert.deepEqual(AI_ACHIEVEMENT_IMAGE_MODEL_OPTIONS.map(({ value }) => value), [flare]);

  const app = settingsRoutes();
  app.seed({
    theme: 'dark', aiConfig: {
      achievementImageModel: 'gpt-image-1', achievementImageQuality: 'high',
      achievementImageColors: 'ocean', achievementImageSize: '1536x1024',
      achievementText: { model: 'gpt-5.5', reasoning: 'high', verbosity: 'low' },
    },
  });
  let stored = '';
  let cacheWritable = true;
  let save: (() => Promise<void>) | undefined;
  const service = loadModule<{ settings: SettingsService }>('src/lib/settings.ts', {}, {
    console: { ...console, warn: () => {} },
    window: {},
    localStorage: {
      getItem: () => stored,
      setItem: (key: string, value: string) => {
        assert.equal(key, 'rowing_app_settings');
        if (!cacheWritable) throw new Error('Cache write failed');
        stored = value;
      },
    },
    setTimeout: (callback: () => Promise<void>) => { save = callback; return 1; },
    clearTimeout: () => { save = undefined; },
    fetch: async (url: string, init?: RequestInit) => {
      assert.equal(url, '/api/settings');
      if (init?.method !== 'POST') return app.settingsRoute.GET();
      const response = await app.settingsRoute.POST(post('settings', JSON.parse(String(init.body))));
      assert.equal(response.status, 200);
      return response;
    },
  }).settings;

  for (const model of legacyModels) {
    const cached = {
      ...defaults,
      aiSettings: { ...defaults.aiSettings, openaiApiKey: personalKey, achievementImageModel: model },
    };
    stored = JSON.stringify(cached);
    const expected = { ...cached, aiSettings: { ...cached.aiSettings, achievementImageModel: flare } };
    assert.deepEqual(JSON.parse(JSON.stringify(service.getSettings())), JSON.parse(JSON.stringify(expected)), model);
    assert.equal(JSON.parse(stored).aiSettings.achievementImageModel, flare);
    assert.equal(save, undefined, 'an image model-only migration does not sync the local profile');
  }

  stored = JSON.stringify({
    ...defaults,
    aiSettings: { ...defaults.aiSettings, openaiApiKey: personalKey, achievementImageModel: legacyModels[0] },
  });
  cacheWritable = false;
  const cachedAI = service.getAISettings();
  assert.equal(cachedAI.achievementImageModel, flare);
  assert.equal(cachedAI.openaiApiKey, personalKey);
  cacheWritable = true;

  await service.initializeFromDB();
  const loaded = service.getSettings();
  assert.equal(loaded.aiSettings.achievementImageModel, flare);
  assert.equal(loaded.userPreferences.theme, 'dark');
  assert.equal(loaded.aiSettings.openaiApiKey, personalKey);
  assert.equal(loaded.aiSettings.achievementImageColors, 'ocean');
  assert.equal(loaded.aiSettings.achievementText.model, 'gpt-5.5');
  service.updateAISettings({ achievementImageModel: flare, achievementImageQuality: 'medium' });
  assert.ok(save);
  await save();
  assert.partialDeepStrictEqual(app.read(), {
    theme: 'dark', aiConfig: {
      achievementImageModel: flare, achievementImageQuality: 'medium',
      achievementImageColors: 'ocean', achievementImageSize: '1536x1024',
      achievementText: { model: 'gpt-5.5', reasoning: 'high', verbosity: 'low' },
    },
  });
  const ai = service.getAISettings();
  const image = imageRoute();
  const response = await image.generate({
    model: ai.achievementImageModel, apiKey: ai.openaiApiKey, size: ai.achievementImageSize,
    quality: ai.achievementImageQuality, colorPalette: ai.achievementImageColors,
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).imageUrl, 'data:image/png;base64,dGVzdA==');
  assert.equal(image.providerRequests.length, 1);
  const [{ prompt, ...options }] = image.providerRequests;
  assert.ok(typeof prompt === 'string');
  assert.match(prompt, /First row/);
  assert.deepEqual(options, {
    model: flare, size: '1536x1024', quality: 'medium', n: 1, output_format: 'png',
  });
});

test('the public image endpoint sends Flare for omitted and legacy model IDs and rejects unknown IDs', async () => {
  const { generate, providerRequests } = imageRoute();
  for (const model of [undefined, ...legacyModels]) {
    assert.equal((await generate({ model })).status, 200, model);
  }
  assert.equal((await generate({ model: 'unknown' })).status, 400);
  assert.deepEqual(providerRequests.map(payload => payload.model), Array(1 + legacyModels.length).fill(flare));
});
