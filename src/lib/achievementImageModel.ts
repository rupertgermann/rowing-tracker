export const DEFAULT_ACHIEVEMENT_IMAGE_MODEL = 'gpt-image-2.6-flare';

export const ACCEPTED_ACHIEVEMENT_IMAGE_MODEL_IDS = [
  DEFAULT_ACHIEVEMENT_IMAGE_MODEL,
  'gpt-image-2',
  'gpt-image-1.5',
  'gpt-image-1',
  'gpt-image-1-mini',
] as const;

export function normalizeAchievementImageModel(value: unknown) {
  return ACCEPTED_ACHIEVEMENT_IMAGE_MODEL_IDS.some(id => id === value)
    ? DEFAULT_ACHIEVEMENT_IMAGE_MODEL
    : undefined;
}

export function migrateAchievementImageConfig<T>(config: T) {
  if (config && typeof config === 'object' && 'achievementImageModel' in config) {
    const model = normalizeAchievementImageModel(config.achievementImageModel);
    if (model && model !== config.achievementImageModel) {
      return { ...config, achievementImageModel: model };
    }
  }
  return config;
}
