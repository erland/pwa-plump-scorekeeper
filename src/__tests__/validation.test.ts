import type { Player } from '../domain/gameTypes';
import {
  validateBids,
  validateCurrentRoundBids,
  validateCurrentRoundTricks,
  validateSetup,
  validateTricks,
} from '../domain/validation';

const players: Player[] = [
  { id: 'ada', name: 'Ada' },
  { id: 'bo', name: 'Bo' },
  { id: 'cy', name: 'Cy' },
];

describe('setup validation', () => {
  it('accepts a valid setup', () => {
    expect(
      validateSetup({
        players,
        roundDefinitions: [{ roundNumber: 1, cards: 1 }],
        scoringRuleId: 'family-trailing-zero-leading-one',
      }),
    ).toEqual({ valid: true, issues: [] });
  });

  it('rejects setups with fewer than two players', () => {
    const result = validateSetup({
      players: [{ id: 'solo', name: 'Solo' }],
      roundDefinitions: [{ roundNumber: 1, cards: 1 }],
      scoringRuleId: 'family-trailing-zero-leading-one',
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({ field: 'players' }),
    );
  });

  it('rejects empty player names', () => {
    const result = validateSetup({
      players: [
        { id: 'ada', name: 'Ada' },
        { id: 'blank', name: '   ' },
      ],
      roundDefinitions: [{ roundNumber: 1, cards: 1 }],
      scoringRuleId: 'family-trailing-zero-leading-one',
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({ field: 'players.1.name' }),
    );
  });

  it('rejects missing round sequences and scoring rules', () => {
    const result = validateSetup({
      players,
      roundDefinitions: [],
      scoringRuleId: null,
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'roundDefinitions' }),
        expect.objectContaining({ field: 'scoringRuleId' }),
      ]),
    );
  });
});

describe('bidding validation', () => {
  it('accepts one valid bid per player', () => {
    expect(
      validateBids({
        players,
        cards: 5,
        values: { ada: 0, bo: 2, cy: 5 },
      }),
    ).toEqual({ valid: true, issues: [] });
  });

  it('rejects missing and extra bids', () => {
    const result = validateBids({
      players,
      cards: 5,
      values: { ada: 1, bo: 2, unknown: 1 },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'bids.cy' }),
        expect.objectContaining({ field: 'bids.unknown' }),
      ]),
    );
  });

  it.each([
    { value: 1.5, field: 'bids.ada' },
    { value: -1, field: 'bids.ada' },
    { value: 6, field: 'bids.ada' },
  ])('rejects invalid bid value $value', ({ value, field }) => {
    const result = validateBids({
      players,
      cards: 5,
      values: { ada: value, bo: 2, cy: 3 },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(expect.objectContaining({ field }));
  });

  it('validates bids from the current round draft shape', () => {
    expect(
      validateCurrentRoundBids(players, {
        roundNumber: 1,
        cards: 3,
        bids: { ada: 0, bo: 1, cy: 2 },
        tricks: { ada: null, bo: null, cy: null },
      }),
    ).toEqual({ valid: true, issues: [] });
  });
});

describe('result-entry validation', () => {
  it('accepts one valid tricks-taken value per player when the total matches cards', () => {
    expect(
      validateTricks({
        players,
        cards: 5,
        values: { ada: 0, bo: 2, cy: 3 },
      }),
    ).toEqual({ valid: true, issues: [] });
  });

  it('rejects missing and extra tricks-taken values', () => {
    const result = validateTricks({
      players,
      cards: 5,
      values: { ada: 1, bo: 2, unknown: 2 },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'tricks.cy' }),
        expect.objectContaining({ field: 'tricks.unknown' }),
      ]),
    );
  });

  it.each([
    { value: 1.5, field: 'tricks.ada' },
    { value: -1, field: 'tricks.ada' },
    { value: 6, field: 'tricks.ada' },
  ])('rejects invalid tricks-taken value $value', ({ value, field }) => {
    const result = validateTricks({
      players,
      cards: 5,
      values: { ada: value, bo: 2, cy: 3 },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(expect.objectContaining({ field }));
  });

  it('rejects tricks totals that do not match the number of cards in the round', () => {
    const result = validateTricks({
      players,
      cards: 5,
      values: { ada: 1, bo: 1, cy: 1 },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({ field: 'tricks' }),
    );
  });

  it('validates tricks from the current round draft shape', () => {
    expect(
      validateCurrentRoundTricks(players, {
        roundNumber: 1,
        cards: 3,
        bids: { ada: 0, bo: 1, cy: 2 },
        tricks: { ada: 0, bo: 1, cy: 2 },
      }),
    ).toEqual({ valid: true, issues: [] });
  });
});
