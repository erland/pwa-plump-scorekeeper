import type {
  CompletedRound,
  CurrentRoundDraft,
  Game,
  GamePhase,
  Player,
  PlayerValues,
  RoundDefinition,
  ScoringRuleId,
} from '../domain/gameTypes';

const STORAGE_KEY = 'plump-scorekeeper.current-game';
const STORAGE_VERSION = 1;

type StoredGameEnvelope = {
  version: number;
  game: unknown;
};

export type GameStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const GAME_PHASES: readonly GamePhase[] = [
  'setup',
  'bidding',
  'result-entry',
  'round-summary',
  'complete',
];

const SCORING_RULE_IDS: readonly ScoringRuleId[] = [
  'family-trailing-zero-leading-one',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isInteger(value: unknown): value is number {
  return Number.isInteger(value);
}

function isNullableInteger(value: unknown): value is number | null {
  return value === null || Number.isInteger(value);
}

function isPlayerValues<T>(
  value: unknown,
  isValue: (entry: unknown) => entry is T,
): value is PlayerValues<T> {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => isValue(entry))
  );
}

function isPlayer(value: unknown): value is Player {
  return (
    isRecord(value) &&
    isString(value.id) &&
    value.id.trim().length > 0 &&
    isString(value.name)
  );
}

function isRoundDefinition(value: unknown): value is RoundDefinition {
  return (
    isRecord(value) &&
    isInteger(value.roundNumber) &&
    value.roundNumber >= 1 &&
    isInteger(value.cards) &&
    value.cards >= 1
  );
}

function isCompletedRound(value: unknown): value is CompletedRound {
  return (
    isRecord(value) &&
    isInteger(value.roundNumber) &&
    value.roundNumber >= 1 &&
    isInteger(value.cards) &&
    value.cards >= 1 &&
    isPlayerValues(value.bids, isInteger) &&
    isPlayerValues(value.tricks, isInteger) &&
    isPlayerValues(value.scores, isInteger)
  );
}

function isCurrentRoundDraft(value: unknown): value is CurrentRoundDraft {
  return (
    isRecord(value) &&
    isInteger(value.roundNumber) &&
    value.roundNumber >= 1 &&
    isInteger(value.cards) &&
    value.cards >= 1 &&
    isPlayerValues(value.bids, isNullableInteger) &&
    isPlayerValues(value.tricks, isNullableInteger)
  );
}

export function isGame(value: unknown): value is Game {
  return (
    isRecord(value) &&
    isString(value.id) &&
    value.id.trim().length > 0 &&
    isString(value.createdAt) &&
    GAME_PHASES.includes(value.phase as GamePhase) &&
    Array.isArray(value.players) &&
    value.players.every(isPlayer) &&
    SCORING_RULE_IDS.includes(value.scoringRuleId as ScoringRuleId) &&
    Array.isArray(value.roundDefinitions) &&
    value.roundDefinitions.every(isRoundDefinition) &&
    Array.isArray(value.completedRounds) &&
    value.completedRounds.every(isCompletedRound) &&
    (value.currentRound === null || isCurrentRoundDraft(value.currentRound))
  );
}

function unwrapStoredGame(value: unknown): unknown {
  if (!isRecord(value)) {
    return null;
  }

  if ('version' in value && 'game' in value) {
    const envelope = value as StoredGameEnvelope;

    if (envelope.version !== STORAGE_VERSION) {
      return null;
    }

    return envelope.game;
  }

  // Migration-safe fallback for early builds that saved the bare Game object.
  return value;
}

export function serializeGame(game: Game): string {
  return JSON.stringify({
    version: STORAGE_VERSION,
    game,
  });
}

export function parseSavedGame(rawValue: string | null): Game | null {
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown;
    const candidate = unwrapStoredGame(parsed);

    return isGame(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function saveGame(
  game: Game,
  storage: GameStorage = window.localStorage,
): void {
  storage.setItem(STORAGE_KEY, serializeGame(game));
}

export function loadGame(storage: GameStorage = window.localStorage): Game | null {
  return parseSavedGame(storage.getItem(STORAGE_KEY));
}

export function deleteSavedGame(storage: GameStorage = window.localStorage): void {
  storage.removeItem(STORAGE_KEY);
}

export function hasSavedGame(storage: GameStorage = window.localStorage): boolean {
  return loadGame(storage) !== null;
}

export { STORAGE_KEY, STORAGE_VERSION };
