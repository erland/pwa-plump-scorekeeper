import type {
  CurrentRoundDraft,
  Player,
  PlayerValues,
  RoundDefinition,
  ScoringRuleId,
} from './gameTypes';

export type ValidationIssue = {
  field: string;
  message: string;
};

export type ValidationResult = {
  valid: boolean;
  issues: ValidationIssue[];
};

export type SetupValidationInput = {
  players: Player[];
  roundDefinitions: RoundDefinition[];
  scoringRuleId: ScoringRuleId | null | undefined;
};

export type RoundValueValidationInput = {
  players: Player[];
  cards: number;
  values: PlayerValues<number | null | undefined>;
};

const SUPPORTED_SCORING_RULES: ReadonlySet<ScoringRuleId> = new Set([
  'family-trailing-zero-leading-one',
]);

function resultFromIssues(issues: ValidationIssue[]): ValidationResult {
  return {
    valid: issues.length === 0,
    issues,
  };
}

function addIssue(
  issues: ValidationIssue[],
  field: string,
  message: string,
): void {
  issues.push({ field, message });
}

function validatePlayerValues(
  { players, cards, values }: RoundValueValidationInput,
  valueLabel: 'bid' | 'tricks',
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const expectedPlayerIds = new Set(players.map((player) => player.id));
  const fieldPrefix = valueLabel === 'bid' ? 'bids' : 'tricks';

  if (!Number.isInteger(cards) || cards < 1) {
    addIssue(issues, 'cards', 'Round cards must be a positive integer.');
  }

  for (const player of players) {
    const field = `${fieldPrefix}.${player.id}`;
    const value = values[player.id];

    if (value === null || value === undefined) {
      addIssue(issues, field, `Missing ${valueLabel} for ${player.name}.`);
      continue;
    }

    if (!Number.isInteger(value)) {
      addIssue(issues, field, `${valueLabel} must be an integer.`);
      continue;
    }

    if (value < 0) {
      addIssue(issues, field, `${valueLabel} must be zero or greater.`);
    }

    if (value > cards) {
      addIssue(
        issues,
        field,
        `${valueLabel} must not exceed the number of cards in the round.`,
      );
    }
  }

  for (const playerId of Object.keys(values)) {
    if (!expectedPlayerIds.has(playerId)) {
      addIssue(
        issues,
        `${fieldPrefix}.${playerId}`,
        `Unexpected ${valueLabel} for unknown player.`,
      );
    }
  }

  return issues;
}

export function validateSetup(input: SetupValidationInput): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (input.players.length < 2) {
    addIssue(issues, 'players', 'At least two players are required.');
  }

  input.players.forEach((player, index) => {
    if (player.name.trim().length === 0) {
      addIssue(
        issues,
        `players.${index}.name`,
        'Player names must not be empty.',
      );
    }
  });

  if (input.roundDefinitions.length < 1) {
    addIssue(
      issues,
      'roundDefinitions',
      'Round sequence must contain at least one round.',
    );
  }

  if (!input.scoringRuleId) {
    addIssue(issues, 'scoringRuleId', 'A scoring rule must be selected.');
  } else if (!SUPPORTED_SCORING_RULES.has(input.scoringRuleId)) {
    addIssue(issues, 'scoringRuleId', 'Selected scoring rule is not supported.');
  }

  return resultFromIssues(issues);
}

export function validateBids(input: RoundValueValidationInput): ValidationResult {
  return resultFromIssues(validatePlayerValues(input, 'bid'));
}

export function validateTricks(
  input: RoundValueValidationInput,
): ValidationResult {
  const issues = validatePlayerValues(input, 'tricks');

  const knownTrickValues = input.players.map(
    (player) => input.values[player.id],
  );
  const allKnownTricksAreIntegers = knownTrickValues.every((value) =>
    Number.isInteger(value),
  );

  if (allKnownTricksAreIntegers) {
    const trickValues = knownTrickValues as number[];
    const trickTotal = trickValues.reduce(
      (total, value) => total + value,
      0,
    );

    if (trickTotal !== input.cards) {
      addIssue(
        issues,
        'tricks',
        'Sum of tricks taken must equal the number of cards in the round.',
      );
    }
  }

  return resultFromIssues(issues);
}

export function validateCurrentRoundBids(
  players: Player[],
  currentRound: CurrentRoundDraft,
): ValidationResult {
  return validateBids({
    players,
    cards: currentRound.cards,
    values: currentRound.bids,
  });
}

export function validateCurrentRoundTricks(
  players: Player[],
  currentRound: CurrentRoundDraft,
): ValidationResult {
  return validateTricks({
    players,
    cards: currentRound.cards,
    values: currentRound.tricks,
  });
}
