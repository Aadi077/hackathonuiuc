import type { PlayByPlayProvider } from '../types';
import { MockPlayByPlayProvider } from './mock-provider';
import { SportradarPlayByPlayProvider } from './sportradar-provider';

export type { PlayByPlayProvider } from '../types';
export { MockPlayByPlayProvider } from './mock-provider';
export { SportradarPlayByPlayProvider } from './sportradar-provider';

export function createProvider(
  providerType: 'sportradar' | 'mock',
  config?: {
    apiKey?: string;
    baseUrl?: string;
    languageCode?: string;
  }
): PlayByPlayProvider {
  if (providerType === 'mock') {
    return new MockPlayByPlayProvider();
  }
  const apiKey = config?.apiKey ?? process.env.SPORTRADAR_API_KEY ?? '';
  const baseUrl = config?.baseUrl ?? process.env.SPORTRADAR_BASE_URL ?? 'https://api.sportradar.com/nba/trial/v8';
  const languageCode = config?.languageCode ?? process.env.SPORTRADAR_LANGUAGE_CODE ?? 'en';
  if (!apiKey) {
    throw new Error('SPORTRADAR_API_KEY is required for sportradar provider');
  }
  return new SportradarPlayByPlayProvider(apiKey, baseUrl, languageCode);
}
