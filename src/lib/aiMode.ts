import type { AISettings } from './settings';

/** Personal BYOK is an explicit build-time opt-in; hosted AI remains unavailable. */
export function isPersonalAIEnabled(): boolean {
  return process.env.NEXT_PUBLIC_AI_MODE === 'personal';
}

export function getPersonalAIKey(settings: Pick<AISettings, 'cloudAIEnabled' | 'openaiApiKey'>): string | undefined {
  if (!isPersonalAIEnabled() || !settings.cloudAIEnabled) return undefined;
  return settings.openaiApiKey?.trim() || undefined;
}
