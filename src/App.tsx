import { useEffect, useMemo, useState } from 'react';
import BiddingScreen from './components/BiddingScreen';
import ResultEntryScreen from './components/ResultEntryScreen';
import RoundSummaryScreen from './components/RoundSummaryScreen';
import SetupScreen from './components/SetupScreen';
import type { Game } from './domain/gameTypes';
import { useMessages } from './localization/useMessages';
import {
  deleteSavedGame,
  hasSavedGame,
  loadGame,
  saveGame,
} from './persistence/gameStorage';

function isUnfinishedGame(game: Game | null): boolean {
  return game !== null && game.phase !== 'complete';
}

export default function App() {
  const { language, messages } = useMessages();
  const initialGame = useMemo(() => loadGame(), []);
  const [game, setGame] = useState<Game | null>(initialGame);
  const [savedGameExists, setSavedGameExists] = useState(() => hasSavedGame());

  useEffect(() => {
    if (!game) {
      return;
    }

    saveGame(game);
    setSavedGameExists(true);
  }, [game]);

  function confirmAction(message: string): boolean {
    if (typeof window === 'undefined' || typeof window.confirm !== 'function') {
      return true;
    }

    return window.confirm(message);
  }

  function handleStartGame(nextGame: Game) {
    const shouldConfirmReplacement =
      savedGameExists &&
      (!game || isUnfinishedGame(game)) &&
      confirmAction(`${messages.confirmation.newGameTitle}\n\n${messages.confirmation.newGameBody}`) === false;

    if (shouldConfirmReplacement) {
      return;
    }

    saveGame(nextGame);
    setSavedGameExists(true);
    setGame(nextGame);
  }

  function handleResetGame() {
    if (
      !confirmAction(
        `${messages.confirmation.resetGameTitle}\n\n${messages.confirmation.resetGameBody}`,
      )
    ) {
      return;
    }

    deleteSavedGame();
    setSavedGameExists(false);
    setGame(null);
  }

  function renderGameScreen() {
    if (!game) {
      return <SetupScreen messages={messages} onStartGame={handleStartGame} />;
    }

    if (game.phase === 'bidding') {
      return <BiddingScreen game={game} messages={messages} onContinue={setGame} />;
    }

    if (game.phase === 'result-entry') {
      return (
        <ResultEntryScreen
          game={game}
          messages={messages}
          onSaveRound={setGame}
        />
      );
    }

    if (game.phase === 'round-summary' || game.phase === 'complete') {
      return (
        <RoundSummaryScreen
          game={game}
          messages={messages}
          onContinue={setGame}
        />
      );
    }

    return (
      <section className="hero" aria-labelledby="app-title">
        <p className="eyebrow">{messages.navigation.results}</p>
        <h1 id="app-title">{messages.app.title}</h1>
        <p className="intro">
          {game.players.length} players · {game.roundDefinitions.length} rounds
        </p>
      </section>
    );
  }

  return (
    <main className="app-shell" lang={language}>
      {game ? (
        <div className="app-actions" aria-label={messages.app.title}>
          <button className="secondary-button" type="button" onClick={handleResetGame}>
            {messages.app.resetGame}
          </button>
        </div>
      ) : null}
      {renderGameScreen()}
    </main>
  );
}
