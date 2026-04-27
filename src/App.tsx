import { useState } from 'react';
import BiddingScreen from './components/BiddingScreen';
import ResultEntryScreen from './components/ResultEntryScreen';
import RoundSummaryScreen from './components/RoundSummaryScreen';
import SetupScreen from './components/SetupScreen';
import type { Game } from './domain/gameTypes';
import { useMessages } from './localization/useMessages';

export default function App() {
  const { language, messages } = useMessages();
  const [game, setGame] = useState<Game | null>(null);

  if (!game) {
    return (
      <main className="app-shell" lang={language}>
        <SetupScreen messages={messages} onStartGame={setGame} />
      </main>
    );
  }

  if (game.phase === 'bidding') {
    return (
      <main className="app-shell" lang={language}>
        <BiddingScreen game={game} messages={messages} onContinue={setGame} />
      </main>
    );
  }

  if (game.phase === 'result-entry') {
    return (
      <main className="app-shell" lang={language}>
        <ResultEntryScreen
          game={game}
          messages={messages}
          onSaveRound={setGame}
        />
      </main>
    );
  }

  if (game.phase === 'round-summary' || game.phase === 'complete') {
    return (
      <main className="app-shell" lang={language}>
        <RoundSummaryScreen
          game={game}
          messages={messages}
          onContinue={setGame}
        />
      </main>
    );
  }

  return (
    <main className="app-shell" lang={language}>
      <section className="hero" aria-labelledby="app-title">
        <p className="eyebrow">{messages.navigation.results}</p>
        <h1 id="app-title">{messages.app.title}</h1>
        <p className="intro">
          {game.players.length} players · {game.roundDefinitions.length} rounds
        </p>
      </section>
    </main>
  );
}
