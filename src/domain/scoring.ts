import type { ScoringRuleId } from './gameTypes';

export type ScoreInput = {
  bid: number;
  tricks: number;
};

export function scoreFamilyTrailingZeroLeadingOne({
  bid,
  tricks,
}: ScoreInput): number {
  if (bid !== tricks) {
    return 0;
  }

  if (bid === 0) {
    return 10;
  }

  if (bid === 1) {
    return 11;
  }

  return bid * 10;
}

export function scoreRound(
  scoringRuleId: ScoringRuleId,
  input: ScoreInput,
): number {
  switch (scoringRuleId) {
    case 'family-trailing-zero-leading-one':
      return scoreFamilyTrailingZeroLeadingOne(input);
    default: {
      const exhaustiveCheck: never = scoringRuleId;
      throw new Error(`Unsupported scoring rule: ${exhaustiveCheck}`);
    }
  }
}
