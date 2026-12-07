import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { initializeCloudAIFromSettings, isAIAvailable } from "../src/lib/aiConfig";
import { cloudAI } from "../src/lib/cloudAI";
import { AI_TEXT_MODEL_OPTIONS } from "../src/lib/aiModelOptions";
import { settings, type Settings } from "../src/lib/settings";
import { settingsUpdateSchema } from "../src/lib/validations/settings";
import { loadModule } from "./helpers/loadModule";

const originalMode = process.env.NEXT_PUBLIC_AI_MODE;
const originalEnvKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

function installSettingsStorage(settingsJson: string) {
  const storage: Storage = {
    length: 1,
    clear() {},
    getItem(key) {
      return key === "rowing_app_settings" ? settingsJson : null;
    },
    key(index) {
      return index === 0 ? "rowing_app_settings" : null;
    },
    removeItem() {},
    setItem() {},
  };

  Object.defineProperty(globalThis, "window", {
    value: globalThis,
    configurable: true,
  });
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
  });
}

afterEach(() => {
  if (originalMode === undefined) delete process.env.NEXT_PUBLIC_AI_MODE;
  else process.env.NEXT_PUBLIC_AI_MODE = originalMode;
  if (originalEnvKey === undefined) {
    delete process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  } else {
    process.env.NEXT_PUBLIC_OPENAI_API_KEY = originalEnvKey;
  }

  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, "window", originalWindowDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }

  if (originalLocalStorageDescriptor) {
    Object.defineProperty(globalThis, "localStorage", originalLocalStorageDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("initializeCloudAIFromSettings treats a missing API key as quiet unconfigured state", () => {
  process.env.NEXT_PUBLIC_AI_MODE = "personal";
  delete process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  const storedSettings = JSON.parse(JSON.stringify(settings.getSettings())) as Settings;
  storedSettings.aiSettings.cloudAIEnabled = true;
  storedSettings.aiSettings.openaiApiKey = "";
  installSettingsStorage(JSON.stringify(storedSettings));

  const warnings: unknown[][] = [];
  const originalWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    warnings.push(args);
  };

  try {
    assert.equal(initializeCloudAIFromSettings(), false);
    assert.deepEqual(warnings, []);
  } finally {
    console.warn = originalWarn;
  }
});

test("operator environment keys never initialize browser AI", () => {
  process.env.NEXT_PUBLIC_AI_MODE = 'personal';
  process.env.NEXT_PUBLIC_OPENAI_API_KEY = 'synthetic-public-key';
  const storedSettings = JSON.parse(JSON.stringify(settings.getSettings())) as Settings;
  storedSettings.aiSettings.cloudAIEnabled = true;
  storedSettings.aiSettings.openaiApiKey = '';
  installSettingsStorage(JSON.stringify(storedSettings));
  assert.equal(initializeCloudAIFromSettings(), false);
});

test("removing the browser key revokes an already initialized AI client", async (t) => {
  process.env.NEXT_PUBLIC_AI_MODE = "personal";
  const saved = structuredClone(settings.getSettings());
  saved.aiSettings.cloudAIEnabled = true;
  saved.aiSettings.openaiApiKey = "synthetic-personal-key";
  installSettingsStorage(JSON.stringify(saved));
  assert.equal(initializeCloudAIFromSettings(), true);
  assert.equal(isAIAvailable(), true);

  saved.aiSettings.openaiApiKey = "";
  installSettingsStorage(JSON.stringify(saved));
  const provider = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  await assert.rejects(cloudAI.condenseUserProfile("Example profile"), /not configured/);
  assert.equal(await cloudAI.testConnection(), false);
  assert.equal(isAIAvailable(), false);
  assert.equal(provider.mock.callCount(), 0);
});

test("stored Nano aliases load as Luna and the settings API accepts them on save", () => {
  const defaults = settings.getSettings();
  const saved = {
    ...defaults,
    aiSettings: {
      ...defaults.aiSettings,
      chat: { model: 'gpt-5.4-nano', reasoning: 'low', verbosity: 'high' },
      insights: { model: 'gpt-5-nano', reasoning: 'none', verbosity: 'medium' },
    },
  };
  let storage = JSON.stringify(saved);
  let syncScheduled = false;
  const { settings: cached } = loadModule<{ settings: typeof settings }>('src/lib/settings.ts', {}, {
    window: {},
    localStorage: { getItem: () => storage, setItem(_key: string, value: string) { storage = value; } },
    setTimeout: () => { syncScheduled = true; return 1; },
  });
  const { chat, insights, trainingPlans } = cached.getAISettings();
  const expected = {
    chat: { ...saved.aiSettings.chat, model: 'gpt-6-luna' },
    insights: { ...saved.aiSettings.insights, model: 'gpt-6-luna' },
    trainingPlans: defaults.aiSettings.trainingPlans,
  };
  assert.deepEqual(JSON.parse(JSON.stringify({ chat, insights, trainingPlans })), expected);
  assert.partialDeepStrictEqual(JSON.parse(storage).aiSettings, expected);
  assert.equal(syncScheduled, false, 'loading old model IDs does not sync the cached profile');
  const { aiConfig } = settingsUpdateSchema.parse({
    aiConfig: { chat: saved.aiSettings.chat, insights: saved.aiSettings.insights, trainingPlans },
  });
  assert.deepEqual(aiConfig, expected);
  assert.deepEqual(AI_TEXT_MODEL_OPTIONS.map(({ value }) => value), [
    'gpt-5.5', 'gpt-5.4', 'gpt-5.4-mini', 'gpt-6-luna',
  ]);
});
