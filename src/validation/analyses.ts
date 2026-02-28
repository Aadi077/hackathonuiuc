import { z } from 'zod';

export const createAnalysisSchema = z.object({
  gameId: z.string().min(1, 'gameId is required'),
  source: z.enum(['sportradar', 'mock']).optional().default('sportradar'),
  metadata: z.record(z.unknown()).optional(),
});

export const tableQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(2000).optional().default(200),
  offset: z.coerce.number().int().min(0).optional().default(0),
  sort: z.enum(['ts.asc', 'ts.desc']).optional().default('ts.asc'),
  columns: z.string().optional(),
});

export type CreateAnalysisInput = z.infer<typeof createAnalysisSchema>;
export type TableQueryInput = z.infer<typeof tableQuerySchema>;
