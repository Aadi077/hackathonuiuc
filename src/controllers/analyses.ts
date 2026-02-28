import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createProvider } from '../providers';
import { saveAnalysis, findAnalysisById } from '../db';
import { createAnalysisSchema, tableQuerySchema } from '../validation/analyses';
import { BadRequestError, NotFoundError, ProviderError, StorageError } from '../errors';
import type { NormalizedPlay } from '../types';

const COLUMN_DEFS = [
  { key: 'ts', label: 'Time', type: 'datetime' },
  { key: 'period', label: 'Period', type: 'number' },
  { key: 'clock', label: 'Clock', type: 'string' },
  { key: 'team', label: 'Team', type: 'string' },
  { key: 'player', label: 'Player', type: 'string' },
  { key: 'eventType', label: 'Event', type: 'string' },
  { key: 'description', label: 'Description', type: 'string' },
  { key: 'homeScore', label: 'Home', type: 'number' },
  { key: 'awayScore', label: 'Away', type: 'number' },
] as const;

const COLUMN_KEYS = new Set<string>(COLUMN_DEFS.map((c) => c.key));

function getColumns(requested?: string) {
  if (!requested) return [...COLUMN_DEFS];
  const keys = requested.split(',').map((k) => k.trim()).filter(Boolean);
  if (keys.length === 0) return [...COLUMN_DEFS];
  return COLUMN_DEFS.filter((c) => keys.includes(c.key));
}

function projectRow(row: NormalizedPlay, columnKeys: readonly string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const r = row as unknown as Record<string, unknown>;
  for (const k of columnKeys) {
    if (COLUMN_KEYS.has(k) && k in r) out[k] = r[k];
  }
  return out;
}

export async function createAnalysis(req: Request, res: Response): Promise<void> {
  const parsed = createAnalysisSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new BadRequestError(parsed.error.errors.map((e) => e.message).join('; '));
  }
  const { gameId, source, metadata } = parsed.data;

  const providerType = source ?? (process.env.PBP_PROVIDER as 'sportradar' | 'mock') ?? 'mock';
  let provider;
  try {
    provider = createProvider(providerType);
  } catch (e) {
    throw new BadRequestError((e as Error).message);
  }

  let plays: NormalizedPlay[];
  try {
    plays = await provider.fetchGamePbp(gameId);
  } catch (e) {
    throw new ProviderError((e as Error).message);
  }

  const analysisId = uuidv4();
  const now = new Date().toISOString();
  const analysis = {
    analysisId,
    gameId,
    source: providerType,
    createdAt: now,
    updatedAt: now,
    status: 'ready' as const,
    plays,
    metadata: metadata ?? {},
  };

  try {
    await saveAnalysis(analysis);
  } catch (e) {
    throw new StorageError((e as Error).message);
  }

  res.status(201).json({
    analysisId,
    status: 'ready',
    gameId,
    source: providerType,
    counts: { plays: plays.length },
    createdAt: now,
  });
}

export async function getTable(req: Request, res: Response): Promise<void> {
  const { analysisId } = req.params;
  const parsed = tableQuerySchema.safeParse({
    limit: req.query.limit,
    offset: req.query.offset,
    sort: req.query.sort,
    columns: req.query.columns,
  });
  const query = parsed.success ? parsed.data : {
    limit: 200,
    offset: 0,
    sort: 'ts.asc' as const,
    columns: undefined as string | undefined,
  };

  const analysis = await findAnalysisById(analysisId);
  if (!analysis) {
    throw new NotFoundError(`Analysis ${analysisId} not found`);
  }

  const plays = analysis.plays ?? [];
  const [sortKey, sortDir] = query.sort.split('.');
  const sorted = [...plays].sort((a, b) => {
    const va = (a as unknown as Record<string, unknown>)[sortKey] as string | number;
    const vb = (b as unknown as Record<string, unknown>)[sortKey] as string | number;
    if (va === vb) return 0;
    const cmp = va < vb ? -1 : 1;
    return sortDir === 'desc' ? -cmp : cmp;
  });

  const totalRows = sorted.length;
  const rows = sorted
    .slice(query.offset, query.offset + query.limit)
    .map((p) => projectRow(p, getColumns(query.columns).map((c) => c.key)));

  res.json({
    analysisId,
    meta: {
      gameId: analysis.gameId,
      source: analysis.source,
      totalRows,
      limit: query.limit,
      offset: query.offset,
      sort: query.sort,
    },
    columns: getColumns(query.columns),
    rows,
  });
}
