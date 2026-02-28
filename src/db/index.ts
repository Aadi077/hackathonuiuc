import type { Analysis } from '../types';

const useMongo = Boolean(process.env.DATABASE_URL || process.env.MONGODB_URI);

const memoryStore = new Map<string, Analysis>();

async function mongoSave(analysis: Analysis): Promise<void> {
  const { saveAnalysis: mongoSaveAnalysis } = await import('./repository');
  return mongoSaveAnalysis(analysis);
}

async function mongoFind(id: string): Promise<Analysis | null> {
  const { findAnalysisById } = await import('./repository');
  return findAnalysisById(id);
}

export async function saveAnalysis(analysis: Analysis): Promise<void> {
  if (useMongo) return mongoSave(analysis);
  memoryStore.set(analysis.analysisId, analysis);
}

export async function findAnalysisById(analysisId: string): Promise<Analysis | null> {
  if (useMongo) return mongoFind(analysisId);
  return memoryStore.get(analysisId) ?? null;
}

export { closeDb } from './repository';

export function clearStore(): void {
  memoryStore.clear();
}
