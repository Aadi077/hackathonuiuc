import type { NormalizedPlay, PlayByPlayProvider } from '../types';

const MOCK_PLAYS: NormalizedPlay[] = [
  {
    ts: '2024-01-15T19:00:00.000Z',
    period: 1,
    clock: '12:00',
    team: 'LAL',
    player: 'LeBron James',
    eventType: 'jumpball',
    description: 'Jump ball won by LAL',
    homeScore: 0,
    awayScore: 0,
    tags: ['start', 'jumpball'],
  },
  {
    ts: '2024-01-15T19:00:15.000Z',
    period: 1,
    clock: '11:45',
    team: 'LAL',
    player: 'Anthony Davis',
    eventType: '2pt',
    description: 'A. Davis made 2pt shot',
    homeScore: 2,
    awayScore: 0,
    tags: ['fieldgoal', '2pt'],
  },
  {
    ts: '2024-01-15T19:00:32.000Z',
    period: 1,
    clock: '11:28',
    team: 'BOS',
    player: 'Jayson Tatum',
    eventType: '3pt',
    description: 'J. Tatum made 3pt shot',
    homeScore: 2,
    awayScore: 3,
    tags: ['fieldgoal', '3pt'],
  },
];

export class MockPlayByPlayProvider implements PlayByPlayProvider {
  async fetchGamePbp(gameId: string): Promise<NormalizedPlay[]> {
    if (gameId === 'fail-provider') {
      throw new Error('Simulated provider failure');
    }
    return [...MOCK_PLAYS];
  }
}
