import type {
  CompletedRound,
  CurrentRoundDraft,
  Game,
  PlayerValues,
  ScoringRuleId,
} from './gameTypes';
import { scoreRound } from './scoring';

function requireIntegerValue(
  values: PlayerValues<number | null>,
  playerId: string,
  valueLabel: string,
): number {
  const value = values[playerId];

  if (!Number.isInteger(value)) {
    throw new Error(`Cannot complete round with missing ${valueLabel} for ${playerId}.`);
  }

  return Number(value);
}

export function calculateRoundScores(
  scoringRuleId: ScoringRuleId,
  bids: PlayerValues<number>,
  tricks: PlayerValues<number>,
): PlayerValues<number> {
  return Object.keys(bids).reduce<PlayerValues<number>>((scores, playerId) => {
    scores[playerId] = scoreRound(scoringRuleId, {
      bid: bids[playerId],
      tricks: tricks[playerId],
    });

    return scores;
  }, {});
}

export function createCompletedRound(
  scoringRuleId: ScoringRuleId,
  currentRound: CurrentRoundDraft,
): CompletedRound {
  const bids = Object.keys(currentRound.bids).reduce<PlayerValues<number>>(
    (requiredBids, playerId) => {
      requiredBids[playerId] = requireIntegerValue(
        currentRound.bids,
        playerId,
        'bid',
      );
      return requiredBids;
    },
    {},
  );

  const tricks = Object.keys(currentRound.tricks).reduce<PlayerValues<number>>(
    (requiredTricks, playerId) => {
      requiredTricks[playerId] = requireIntegerValue(
        currentRound.tricks,
        playerId,
        'tricks',
      );
      return requiredTricks;
    },
    {},
  );

  return {
    roundNumber: currentRound.roundNumber,
    cards: currentRound.cards,
    bids,
    tricks,
    scores: calculateRoundScores(scoringRuleId, bids, tricks),
  };
}

export function calculateTotals(
  completedRounds: readonly CompletedRound[],
): PlayerValues<number> {
  return completedRounds.reduce<PlayerValues<number>>((totals, round) => {
    for (const [playerId, score] of Object.entries(round.scores)) {
      totals[playerId] = (totals[playerId] ?? 0) + score;
    }

    return totals;
  }, {});
}

export function completeCurrentRound(
  game: Game,
  tricks: PlayerValues<number>,
): Game {
  if (!game.currentRound) {
    throw new Error('Cannot complete a game without a current round.');
  }

  const completedRound = createCompletedRound(game.scoringRuleId, {
    ...game.currentRound,
    tricks,
  });
  const completedRounds = [...game.completedRounds, completedRound];

  return {
    ...game,
    phase: 'round-summary',
    completedRounds,
    currentRound: null,
  };
}

export function createRoundDraft(
  game: Game,
  roundNumber: number,
): CurrentRoundDraft {
  const roundDefinition = game.roundDefinitions.find(
    (round) => round.roundNumber === roundNumber,
  );

  if (!roundDefinition) {
    throw new Error(`Round ${roundNumber} is not defined.`);
  }

  const emptyPlayerValues = game.players.reduce<PlayerValues<number | null>>(
    (values, player) => {
      values[player.id] = null;
      return values;
    },
    {},
  );

  return {
    roundNumber: roundDefinition.roundNumber,
    cards: roundDefinition.cards,
    bids: { ...emptyPlayerValues },
    tricks: { ...emptyPlayerValues },
  };
}

export function advanceAfterRoundSummary(game: Game): Game {
  const latestRound = game.completedRounds[game.completedRounds.length - 1];

  if (!latestRound) {
    throw new Error('Cannot advance without a completed round.');
  }

  const nextRoundNumber = latestRound.roundNumber + 1;
  const hasNextRound = game.roundDefinitions.some(
    (round) => round.roundNumber === nextRoundNumber,
  );

  if (!hasNextRound) {
    return {
      ...game,
      phase: 'complete',
      currentRound: null,
    };
  }

  return {
    ...game,
    phase: 'bidding',
    currentRound: createRoundDraft(game, nextRoundNumber),
  };
}
