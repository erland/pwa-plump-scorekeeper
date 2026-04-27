export type GamePhase =
  | 'setup'
  | 'bidding'
  | 'result-entry'
  | 'round-summary'
  | 'complete';

export type Player = {
  id: string;
  name: string;
};

export type ScoringRuleId = 'family-trailing-zero-leading-one';

export type RoundDefinition = {
  roundNumber: number;
  cards: number;
};

export type PlayerValues<T> = Record<string, T>;

export type CompletedRound = {
  roundNumber: number;
  cards: number;
  bids: PlayerValues<number>;
  tricks: PlayerValues<number>;
  scores: PlayerValues<number>;
};

export type CurrentRoundDraft = {
  roundNumber: number;
  cards: number;
  bids: PlayerValues<number | null>;
  tricks: PlayerValues<number | null>;
};

export type Game = {
  id: string;
  createdAt: string;
  phase: GamePhase;
  players: Player[];
  scoringRuleId: ScoringRuleId;
  roundDefinitions: RoundDefinition[];
  completedRounds: CompletedRound[];
  currentRound: CurrentRoundDraft | null;
};
