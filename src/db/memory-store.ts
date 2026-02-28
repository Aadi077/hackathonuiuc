import type { Analysis } from '../types';

const store = new Map<string, Analysis>();

export async function saveAnalysis(analysis: Analysis): Promise<void> {
  store.set(analysis.analysisId, analysis);
}

export async function findAnalysisById(analysisId: string): Promise<Analysis | null> {
  return store.get(analysisId) ?? null;
}

export function clearStore(): void {
  store.clear();
}
