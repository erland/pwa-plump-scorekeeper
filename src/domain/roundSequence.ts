import type { RoundDefinition } from './gameTypes';

export type RoundSequenceMode = 'increasing' | 'up-and-down';

export function assertValidMaximumCards(maximumCards: number): void {
  if (!Number.isInteger(maximumCards) || maximumCards < 1) {
    throw new Error('maximumCards must be a positive integer');
  }
}

export function generateIncreasingRoundSequence(
  maximumCards: number,
): RoundDefinition[] {
  assertValidMaximumCards(maximumCards);

  return Array.from({ length: maximumCards }, (_, index) => ({
    roundNumber: index + 1,
    cards: index + 1,
  }));
}

export function generateUpAndDownRoundSequence(
  maximumCards: number,
): RoundDefinition[] {
  assertValidMaximumCards(maximumCards);

  const ascendingCards = Array.from(
    { length: maximumCards },
    (_, index) => index + 1,
  );
  const descendingCards = ascendingCards.slice(0, -1).reverse();
  const cardsByRound = [...ascendingCards, ...descendingCards];

  return cardsByRound.map((cards, index) => ({
    roundNumber: index + 1,
    cards,
  }));
}

export function generateRoundSequence(
  maximumCards: number,
  mode: RoundSequenceMode,
): RoundDefinition[] {
  switch (mode) {
    case 'increasing':
      return generateIncreasingRoundSequence(maximumCards);
    case 'up-and-down':
      return generateUpAndDownRoundSequence(maximumCards);
    default: {
      const exhaustiveCheck: never = mode;
      throw new Error(`Unsupported round sequence mode: ${exhaustiveCheck}`);
    }
  }
}
