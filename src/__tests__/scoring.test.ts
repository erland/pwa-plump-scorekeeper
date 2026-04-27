import {
  scoreFamilyTrailingZeroLeadingOne,
  scoreRound,
} from '../domain/scoring';

describe('family trailing-zero leading-one scoring rule', () => {
  it.each([
    { bid: 0, tricks: 0, expectedScore: 10 },
    { bid: 1, tricks: 1, expectedScore: 11 },
    { bid: 2, tricks: 2, expectedScore: 20 },
    { bid: 5, tricks: 5, expectedScore: 50 },
    { bid: 2, tricks: 3, expectedScore: 0 },
    { bid: 3, tricks: 2, expectedScore: 0 },
  ])(
    'scores bid $bid and tricks $tricks as $expectedScore',
    ({ bid, tricks, expectedScore }) => {
      expect(scoreFamilyTrailingZeroLeadingOne({ bid, tricks })).toBe(
        expectedScore,
      );
    },
  );

  it('routes the configured family scoring rule through scoreRound', () => {
    expect(
      scoreRound('family-trailing-zero-leading-one', { bid: 4, tricks: 4 }),
    ).toBe(40);
  });
});
