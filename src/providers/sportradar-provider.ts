import type { NormalizedPlay, PlayByPlayProvider } from '../types';

interface SportradarAction {
  actionNumber?: number;
  clock?: string;
  timeActual?: string;
  period?: number;
  teamId?: string;
  teamTricode?: string;
  actionType?: string;
  subType?: string;
  personId?: string;
  scoreHome?: number;
  scoreAway?: number;
  description?: string;
  qualifiers?: string[];
}

interface SportradarResponse {
  game?: {
    id?: string;
    actions?: SportradarAction[];
  };
}

function parseClock(ptTime?: string): string {
  if (!ptTime || typeof ptTime !== 'string') return '0:00';
  // Sportradar uses ISO 8601 duration e.g. PT12M30.5S
  const match = ptTime.match(/PT(?:(\d+)M)?(?:(\d+)(?:\.\d+)?S)?/i);
  if (!match) return '0:00';
  const minutes = parseInt(match[1] || '0', 10);
  const seconds = parseInt(match[2] || '0', 10);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function normalizeAction(action: SportradarAction, idx: number): NormalizedPlay {
  const ts = action.timeActual || new Date().toISOString();
  const clock = parseClock(action.clock) || '0:00';
  return {
    ts,
    period: action.period ?? 1,
    clock,
    team: action.teamTricode ?? action.teamId ?? '',
    player: null,
    eventType: action.actionType ?? action.subType ?? 'unknown',
    description: action.description ?? '',
    homeScore: action.scoreHome ?? 0,
    awayScore: action.scoreAway ?? 0,
    tags: action.qualifiers ?? [],
  };
}

export class SportradarPlayByPlayProvider implements PlayByPlayProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly languageCode: string
  ) {}

  async fetchGamePbp(gameId: string): Promise<NormalizedPlay[]> {
    const url = `${this.baseUrl}/${this.languageCode}/games/${gameId}/pbp.json?api_key=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Sportradar API error: ${res.status} ${res.statusText}`);
    }
    const data = (await res.json()) as SportradarResponse;
    const actions = data?.game?.actions ?? [];
    return actions.map((a, i) => normalizeAction(a, i));
  }
}
