import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from './components/ConfirmDialog';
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
  const [pendingConfirmation, setPendingConfirmation] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    if (!game) {
      return;
    }

    saveGame(game);
    setSavedGameExists(true);
  }, [game]);

  function commitNewGame(nextGame: Game) {
    saveGame(nextGame);
    setSavedGameExists(true);
    setGame(nextGame);
  }

  function handleStartGame(nextGame: Game) {
    if (savedGameExists && (!game || isUnfinishedGame(game))) {
      setPendingConfirmation({
        title: messages.confirmation.newGameTitle,
        message: messages.confirmation.newGameBody,
        onConfirm: () => commitNewGame(nextGame),
      });
      return;
    }

    commitNewGame(nextGame);
  }

  function clearSavedGame() {
    deleteSavedGame();
    setSavedGameExists(false);
    setGame(null);
  }

  function handleResetGame() {
    setPendingConfirmation({
      title: messages.confirmation.resetGameTitle,
      message: messages.confirmation.resetGameBody,
      onConfirm: clearSavedGame,
    });
  }

  function handleDeleteSavedData() {
    setPendingConfirmation({
      title: messages.confirmation.deleteSavedDataTitle,
      message: messages.confirmation.deleteSavedDataBody,
      onConfirm: clearSavedGame,
    });
  }

  function confirmPendingAction() {
    if (!pendingConfirmation) {
      return;
    }

    pendingConfirmation.onConfirm();
    setPendingConfirmation(null);
  }

  function cancelPendingAction() {
    setPendingConfirmation(null);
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
      {game || savedGameExists ? (
        <div className="app-actions" aria-label={messages.app.title}>
          {game ? (
            <button className="secondary-button" type="button" onClick={handleResetGame}>
              {messages.app.resetGame}
            </button>
          ) : null}
          {savedGameExists ? (
            <button className="secondary-button" type="button" onClick={handleDeleteSavedData}>
              {messages.app.deleteSavedData}
            </button>
          ) : null}
        </div>
      ) : null}
      {renderGameScreen()}
      {pendingConfirmation ? (
        <ConfirmDialog
          cancelLabel={messages.confirmation.cancel}
          confirmLabel={messages.confirmation.confirm}
          message={pendingConfirmation.message}
          onCancel={cancelPendingAction}
          onConfirm={confirmPendingAction}
          title={pendingConfirmation.title}
        />
      ) : null}
    </main>
  );
}
