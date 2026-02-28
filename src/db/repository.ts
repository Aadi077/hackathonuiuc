import { MongoClient, Collection } from 'mongodb';
import type { Analysis } from '../types';

const COLLECTION = 'analyses';

let client: MongoClient | null = null;

export async function getDb() {
  const uri = process.env.DATABASE_URL ?? process.env.MONGODB_URI ?? 'mongodb://localhost:27017';
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  return client.db();
}

export function getAnalysisCollection(): Promise<Collection<Analysis>> {
  return getDb().then((db) => db.collection<Analysis>(COLLECTION));
}

export async function saveAnalysis(analysis: Analysis): Promise<void> {
  const col = await getAnalysisCollection();
  await col.insertOne(analysis);
}

export async function findAnalysisById(analysisId: string): Promise<Analysis | null> {
  const col = await getAnalysisCollection();
  return col.findOne({ analysisId });
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
  }
}
