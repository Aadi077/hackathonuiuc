export interface NormalizedPlay {
  ts: string;
  period: number;
  clock: string;
  team: string;
  player: string | null;
  eventType: string;
  description: string;
  homeScore: number;
  awayScore: number;
  tags: string[];
}

export interface Analysis {
  analysisId: string;
  gameId: string;
  source: 'sportradar' | 'mock';
  createdAt: string;
  updatedAt: string;
  status: 'ready' | 'error';
  plays: NormalizedPlay[];
  metadata?: Record<string, unknown>;
}

export interface PlayByPlayProvider {
  fetchGamePbp(gameId: string): Promise<NormalizedPlay[]>;
}
