import type { SupportedLanguage } from './language';

export type MessageCatalog = {
  app: {
    title: string;
    eyebrow: string;
    intro: string;
    resetGame: string;
    deleteSavedData: string;
  };
  navigation: {
    setup: string;
    bidding: string;
    results: string;
    summary: string;
    scoreboard: string;
    history: string;
  };
  setup: {
    title: string;
    addPlayer: string;
    playerName: string;
    removePlayer: string;
    movePlayerUp: string;
    movePlayerDown: string;
    scoringRule: string;
    maximumCards: string;
    roundSequence: string;
    increasingSequence: string;
    upAndDownSequence: string;
    startGame: string;
  };
  bidding: {
    title: string;
    bidForPlayer: string;
    totalBids: string;
    availableTricks: string;
    continueToResults: string;
  };
  results: {
    title: string;
    tricksForPlayer: string;
    totalTricks: string;
    scorePreview: string;
    saveRound: string;
  };
  scoreboard: {
    title: string;
    player: string;
    roundScore: string;
    totalScore: string;
    rank: string;
  };
  summary: {
    roundTitle: string;
    latestRound: string;
    cards: string;
    bid: string;
    tricks: string;
    continueToNextRound: string;
    gameComplete: string;
    finalStandings: string;
  };
  validation: {
    atLeastTwoPlayers: string;
    playerNameRequired: string;
    roundSequenceRequired: string;
    scoringRuleRequired: string;
    unsupportedScoringRule: string;
    bidRequired: string;
    bidMustBeInteger: string;
    bidMustBeZeroOrGreater: string;
    bidMustNotExceedCards: string;
    tricksRequired: string;
    tricksMustBeInteger: string;
    tricksMustBeZeroOrGreater: string;
    tricksMustNotExceedCards: string;
    tricksMustEqualCards: string;
  };
  confirmation: {
    resetGameTitle: string;
    resetGameBody: string;
    deleteSavedDataTitle: string;
    deleteSavedDataBody: string;
    newGameTitle: string;
    newGameBody: string;
    removePlayerTitle: string;
    removePlayerBody: string;
    confirm: string;
    cancel: string;
  };
  emptyStates: {
    noPlayers: string;
    noCompletedRounds: string;
    noSavedGame: string;
  };
};

export const messages: Record<SupportedLanguage, MessageCatalog> = {
  en: {
    app: {
      title: 'Plump Scorekeeper',
      eyebrow: 'Offline Plump scorekeeping',
      intro:
        'Set up players, record bids and tricks, and keep the table focused on playing.',
      resetGame: 'Reset game',
      deleteSavedData: 'Delete saved data',
    },
    navigation: {
      setup: 'Setup',
      bidding: 'Bidding',
      results: 'Results',
      summary: 'Round summary',
      scoreboard: 'Scoreboard',
      history: 'History',
    },
    setup: {
      title: 'Game setup',
      addPlayer: 'Add player',
      playerName: 'Player name',
      removePlayer: 'Remove player',
      movePlayerUp: 'Move player up',
      movePlayerDown: 'Move player down',
      scoringRule: 'Scoring rule',
      maximumCards: 'Maximum cards',
      roundSequence: 'Round sequence',
      increasingSequence: 'Increasing',
      upAndDownSequence: 'Up and down',
      startGame: 'Start game',
    },
    bidding: {
      title: 'Enter bids',
      bidForPlayer: 'Bid for player',
      totalBids: 'Total bids',
      availableTricks: 'Available tricks',
      continueToResults: 'Continue to results',
    },
    results: {
      title: 'Enter tricks',
      tricksForPlayer: 'Tricks for player',
      totalTricks: 'Total tricks',
      scorePreview: 'Score preview',
      saveRound: 'Save round',
    },
    scoreboard: {
      title: 'Scoreboard',
      player: 'Player',
      roundScore: 'Round score',
      totalScore: 'Total score',
      rank: 'Rank',
    },
    summary: {
      roundTitle: 'Round summary',
      latestRound: 'Latest round',
      cards: 'Cards',
      bid: 'Bid',
      tricks: 'Tricks',
      continueToNextRound: 'Continue to next round',
      gameComplete: 'Game complete',
      finalStandings: 'Final standings',
    },
    validation: {
      atLeastTwoPlayers: 'At least two players are required.',
      playerNameRequired: 'Player names must not be empty.',
      roundSequenceRequired: 'Round sequence must contain at least one round.',
      scoringRuleRequired: 'A scoring rule must be selected.',
      unsupportedScoringRule: 'Selected scoring rule is not supported.',
      bidRequired: 'Enter one bid for each player.',
      bidMustBeInteger: 'Bid must be an integer.',
      bidMustBeZeroOrGreater: 'Bid must be zero or greater.',
      bidMustNotExceedCards:
        'Bid must not exceed the number of cards in the round.',
      tricksRequired: 'Enter tricks taken for each player.',
      tricksMustBeInteger: 'Tricks taken must be an integer.',
      tricksMustBeZeroOrGreater: 'Tricks taken must be zero or greater.',
      tricksMustNotExceedCards:
        'Tricks taken must not exceed the number of cards in the round.',
      tricksMustEqualCards:
        'Sum of tricks taken must equal the number of cards in the round.',
    },
    confirmation: {
      resetGameTitle: 'Reset game?',
      resetGameBody: 'This clears the current game from this device.',
      deleteSavedDataTitle: 'Delete saved data?',
      deleteSavedDataBody: 'This removes the saved game from this device.',
      newGameTitle: 'Start a new game?',
      newGameBody: 'The unfinished game will be replaced.',
      removePlayerTitle: 'Remove player?',
      removePlayerBody: 'This player will be removed from setup.',
      confirm: 'Confirm',
      cancel: 'Cancel',
    },
    emptyStates: {
      noPlayers: 'No players yet.',
      noCompletedRounds: 'No completed rounds yet.',
      noSavedGame: 'No saved game found.',
    },
  },
  sv: {
    app: {
      title: 'Plump poängräknare',
      eyebrow: 'Poängräkning för Plump utan uppkoppling',
      intro:
        'Lägg till spelare, skriv in bud och stick, och håll fokus på spelet.',
      resetGame: 'Nollställ spel',
      deleteSavedData: 'Ta bort sparade data',
    },
    navigation: {
      setup: 'Inställningar',
      bidding: 'Budgivning',
      results: 'Resultat',
      summary: 'Rundsammanfattning',
      scoreboard: 'Poängställning',
      history: 'Historik',
    },
    setup: {
      title: 'Spelinställningar',
      addPlayer: 'Lägg till spelare',
      playerName: 'Spelarnamn',
      removePlayer: 'Ta bort spelare',
      movePlayerUp: 'Flytta spelare upp',
      movePlayerDown: 'Flytta spelare ned',
      scoringRule: 'Poängregel',
      maximumCards: 'Max antal kort',
      roundSequence: 'Rundföljd',
      increasingSequence: 'Ökande',
      upAndDownSequence: 'Upp och ned',
      startGame: 'Starta spel',
    },
    bidding: {
      title: 'Skriv in bud',
      bidForPlayer: 'Bud för spelare',
      totalBids: 'Totala bud',
      availableTricks: 'Tillgängliga stick',
      continueToResults: 'Fortsätt till resultat',
    },
    results: {
      title: 'Skriv in stick',
      tricksForPlayer: 'Stick för spelare',
      totalTricks: 'Totala stick',
      scorePreview: 'Poängförhandsvisning',
      saveRound: 'Spara runda',
    },
    scoreboard: {
      title: 'Poängställning',
      player: 'Spelare',
      roundScore: 'Rundpoäng',
      totalScore: 'Totalpoäng',
      rank: 'Placering',
    },
    summary: {
      roundTitle: 'Rundsammanfattning',
      latestRound: 'Senaste runda',
      cards: 'Kort',
      bid: 'Bud',
      tricks: 'Stick',
      continueToNextRound: 'Fortsätt till nästa runda',
      gameComplete: 'Spelet är klart',
      finalStandings: 'Slutställning',
    },
    validation: {
      atLeastTwoPlayers: 'Minst två spelare krävs.',
      playerNameRequired: 'Spelarnamn får inte vara tomma.',
      roundSequenceRequired: 'Rundföljden måste innehålla minst en runda.',
      scoringRuleRequired: 'En poängregel måste väljas.',
      unsupportedScoringRule: 'Den valda poängregeln stöds inte.',
      bidRequired: 'Ange ett bud för varje spelare.',
      bidMustBeInteger: 'Bud måste vara ett heltal.',
      bidMustBeZeroOrGreater: 'Bud måste vara noll eller större.',
      bidMustNotExceedCards:
        'Bud får inte vara större än antalet kort i rundan.',
      tricksRequired: 'Ange tagna stick för varje spelare.',
      tricksMustBeInteger: 'Tagna stick måste vara ett heltal.',
      tricksMustBeZeroOrGreater: 'Tagna stick måste vara noll eller större.',
      tricksMustNotExceedCards:
        'Tagna stick får inte vara fler än antalet kort i rundan.',
      tricksMustEqualCards:
        'Summan av tagna stick måste vara lika med antalet kort i rundan.',
    },
    confirmation: {
      resetGameTitle: 'Nollställa spelet?',
      resetGameBody: 'Detta tar bort det aktuella spelet från den här enheten.',
      deleteSavedDataTitle: 'Ta bort sparade data?',
      deleteSavedDataBody: 'Detta tar bort det sparade spelet från den här enheten.',
      newGameTitle: 'Starta ett nytt spel?',
      newGameBody: 'Det oavslutade spelet kommer att ersättas.',
      removePlayerTitle: 'Ta bort spelare?',
      removePlayerBody: 'Den här spelaren tas bort från inställningarna.',
      confirm: 'Bekräfta',
      cancel: 'Avbryt',
    },
    emptyStates: {
      noPlayers: 'Inga spelare har lagts till ännu.',
      noCompletedRounds: 'Inga rundor har avslutats ännu.',
      noSavedGame: 'Inget sparat spel finns på den här enheten.',
    },
  },
};

export function getMessages(language: SupportedLanguage): MessageCatalog {
  return messages[language];
}
