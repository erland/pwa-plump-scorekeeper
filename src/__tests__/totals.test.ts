import type { Game } from '../domain/gameTypes';
import {
  advanceAfterRoundSummary,
  calculateRoundScores,
  calculateTotals,
  completeCurrentRound,
  createCompletedRound,
  createRoundDraft,
} from '../domain/totals';

function createGame(): Game {
  return {
    id: 'game-1',
    createdAt: '2026-04-27T00:00:00.000Z',
    phase: 'result-entry',
    players: [
      { id: 'player-1', name: 'Alice' },
      { id: 'player-2', name: 'Bob' },
    ],
    scoringRuleId: 'family-trailing-zero-leading-one',
    roundDefinitions: [
      { roundNumber: 1, cards: 3 },
      { roundNumber: 2, cards: 4 },
    ],
    completedRounds: [],
    currentRound: {
      roundNumber: 1,
      cards: 3,
      bids: {
        'player-1': 1,
        'player-2': 2,
      },
      tricks: {
        'player-1': null,
        'player-2': null,
      },
    },
  };
}

describe('totals', () => {
  it('calculates scores for every player in a completed round', () => {
    expect(
      calculateRoundScores(
        'family-trailing-zero-leading-one',
        {
          'player-1': 0,
          'player-2': 2,
          'player-3': 3,
        },
        {
          'player-1': 0,
          'player-2': 2,
          'player-3': 1,
        },
      ),
    ).toEqual({
      'player-1': 10,
      'player-2': 20,
      'player-3': 0,
    });
  });

  it('creates a completed round with bids, tricks, and scores', () => {
    const game = createGame();

    const completedRound = createCompletedRound(game.scoringRuleId, {
      ...game.currentRound!,
      tricks: {
        'player-1': 1,
        'player-2': 2,
      },
    });

    expect(completedRound).toEqual({
      roundNumber: 1,
      cards: 3,
      bids: {
        'player-1': 1,
        'player-2': 2,
      },
      tricks: {
        'player-1': 1,
        'player-2': 2,
      },
      scores: {
        'player-1': 11,
        'player-2': 20,
      },
    });
  });

  it('calculates running totals across completed rounds', () => {
    expect(
      calculateTotals([
        {
          roundNumber: 1,
          cards: 3,
          bids: { 'player-1': 1, 'player-2': 2 },
          tricks: { 'player-1': 1, 'player-2': 2 },
          scores: { 'player-1': 11, 'player-2': 20 },
        },
        {
          roundNumber: 2,
          cards: 4,
          bids: { 'player-1': 0, 'player-2': 4 },
          tricks: { 'player-1': 0, 'player-2': 4 },
          scores: { 'player-1': 10, 'player-2': 40 },
        },
      ]),
    ).toEqual({
      'player-1': 21,
      'player-2': 60,
    });
  });

  it('completes the current round and moves to round summary', () => {
    const nextGame = completeCurrentRound(createGame(), {
      'player-1': 1,
      'player-2': 2,
    });

    expect(nextGame.phase).toBe('round-summary');
    expect(nextGame.currentRound).toBeNull();
    expect(nextGame.completedRounds).toHaveLength(1);
    expect(nextGame.completedRounds[0]).toMatchObject({
      roundNumber: 1,
      cards: 3,
      scores: {
        'player-1': 11,
        'player-2': 20,
      },
    });
  });


  it('creates an empty draft for the next round', () => {
    const draft = createRoundDraft(createGame(), 2);

    expect(draft).toEqual({
      roundNumber: 2,
      cards: 4,
      bids: {
        'player-1': null,
        'player-2': null,
      },
      tricks: {
        'player-1': null,
        'player-2': null,
      },
    });
  });

  it('advances from summary to bidding for the next round', () => {
    const summaryGame = completeCurrentRound(createGame(), {
      'player-1': 1,
      'player-2': 2,
    });

    const nextGame = advanceAfterRoundSummary(summaryGame);

    expect(nextGame).toMatchObject({
      phase: 'bidding',
      currentRound: {
        roundNumber: 2,
        cards: 4,
      },
    });
  });

  it('marks the game complete after the final round summary', () => {
    const oneRoundGame = {
      ...createGame(),
      roundDefinitions: [{ roundNumber: 1, cards: 3 }],
    };
    const summaryGame = completeCurrentRound(oneRoundGame, {
      'player-1': 1,
      'player-2': 2,
    });

    expect(advanceAfterRoundSummary(summaryGame)).toMatchObject({
      phase: 'complete',
      currentRound: null,
    });
  });

  it('throws when a round is missing required bid or trick values', () => {
    const game = createGame();

    expect(() =>
      createCompletedRound(game.scoringRuleId, game.currentRound!),
    ).toThrow(/missing tricks/i);
  });
});
