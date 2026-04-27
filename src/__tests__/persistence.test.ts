import type { Game } from '../domain/gameTypes';
import {
  deleteSavedGame,
  hasSavedGame,
  loadGame,
  parseSavedGame,
  saveGame,
  serializeGame,
  STORAGE_KEY,
  STORAGE_VERSION,
} from '../persistence/gameStorage';

function createStorage(): Storage {
  let entries = new Map<string, string>();

  return {
    get length() {
      return entries.size;
    },
    clear: vi.fn(() => {
      entries = new Map<string, string>();
    }),
    getItem: vi.fn((key: string) => entries.get(key) ?? null),
    key: vi.fn((index: number) => Array.from(entries.keys())[index] ?? null),
    removeItem: vi.fn((key: string) => {
      entries.delete(key);
    }),
    setItem: vi.fn((key: string, value: string) => {
      entries.set(key, value);
    }),
  };
}

function createGame(overrides: Partial<Game> = {}): Game {
  return {
    id: 'game-1',
    createdAt: '2026-04-27T00:00:00.000Z',
    phase: 'bidding',
    players: [
      { id: 'player-1', name: 'Alice' },
      { id: 'player-2', name: 'Bob' },
    ],
    scoringRuleId: 'family-trailing-zero-leading-one',
    roundDefinitions: [{ roundNumber: 1, cards: 3 }],
    completedRounds: [],
    currentRound: {
      roundNumber: 1,
      cards: 3,
      bids: {
        'player-1': 1,
        'player-2': null,
      },
      tricks: {
        'player-1': null,
        'player-2': null,
      },
    },
    ...overrides,
  };
}

describe('gameStorage', () => {
  it('serializes games in a versioned envelope', () => {
    const game = createGame();
    const serialized = serializeGame(game);

    expect(JSON.parse(serialized)).toEqual({
      version: STORAGE_VERSION,
      game,
    });
  });

  it('saves, loads, detects, and deletes the current game', () => {
    const storage = createStorage();
    const game = createGame();

    expect(loadGame(storage)).toBeNull();
    expect(hasSavedGame(storage)).toBe(false);

    saveGame(game, storage);

    expect(storage.setItem).toHaveBeenCalledWith(STORAGE_KEY, serializeGame(game));
    expect(loadGame(storage)).toEqual(game);
    expect(hasSavedGame(storage)).toBe(true);

    deleteSavedGame(storage);

    expect(storage.removeItem).toHaveBeenCalledWith(STORAGE_KEY);
    expect(loadGame(storage)).toBeNull();
  });

  it('returns null for missing, invalid, corrupt, or unsupported saved data', () => {
    expect(parseSavedGame(null)).toBeNull();
    expect(parseSavedGame('not json')).toBeNull();
    expect(parseSavedGame(JSON.stringify({ version: 99, game: createGame() }))).toBeNull();
    expect(
      parseSavedGame(
        JSON.stringify({
          version: STORAGE_VERSION,
          game: { ...createGame(), phase: 'unknown' },
        }),
      ),
    ).toBeNull();
  });

  it('accepts bare game objects from early storage versions', () => {
    const game = createGame({ phase: 'round-summary', currentRound: null });

    expect(parseSavedGame(JSON.stringify(game))).toEqual(game);
  });
});
