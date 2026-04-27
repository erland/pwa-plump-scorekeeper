import {
  generateIncreasingRoundSequence,
  generateRoundSequence,
  generateUpAndDownRoundSequence,
} from '../domain/roundSequence';

describe('round sequence generation', () => {
  it('generates an increasing sequence from 1 to the maximum cards', () => {
    expect(generateIncreasingRoundSequence(5)).toEqual([
      { roundNumber: 1, cards: 1 },
      { roundNumber: 2, cards: 2 },
      { roundNumber: 3, cards: 3 },
      { roundNumber: 4, cards: 4 },
      { roundNumber: 5, cards: 5 },
    ]);
  });

  it('generates an up-and-down sequence without repeating the maximum twice', () => {
    expect(generateUpAndDownRoundSequence(5)).toEqual([
      { roundNumber: 1, cards: 1 },
      { roundNumber: 2, cards: 2 },
      { roundNumber: 3, cards: 3 },
      { roundNumber: 4, cards: 4 },
      { roundNumber: 5, cards: 5 },
      { roundNumber: 6, cards: 4 },
      { roundNumber: 7, cards: 3 },
      { roundNumber: 8, cards: 2 },
      { roundNumber: 9, cards: 1 },
    ]);
  });

  it('generates a single-round up-and-down sequence when maximum cards is one', () => {
    expect(generateUpAndDownRoundSequence(1)).toEqual([
      { roundNumber: 1, cards: 1 },
    ]);
  });

  it('routes supported sequence modes through generateRoundSequence', () => {
    expect(generateRoundSequence(3, 'increasing')).toEqual([
      { roundNumber: 1, cards: 1 },
      { roundNumber: 2, cards: 2 },
      { roundNumber: 3, cards: 3 },
    ]);

    expect(generateRoundSequence(3, 'up-and-down')).toEqual([
      { roundNumber: 1, cards: 1 },
      { roundNumber: 2, cards: 2 },
      { roundNumber: 3, cards: 3 },
      { roundNumber: 4, cards: 2 },
      { roundNumber: 5, cards: 1 },
    ]);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid maximum-card value %s',
    (maximumCards) => {
      expect(() => generateIncreasingRoundSequence(maximumCards)).toThrow(
        /positive integer/i,
      );
      expect(() => generateUpAndDownRoundSequence(maximumCards)).toThrow(
        /positive integer/i,
      );
    },
  );
});
