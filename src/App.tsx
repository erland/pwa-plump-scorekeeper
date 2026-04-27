import { useState } from 'react';
import SetupScreen from './components/SetupScreen';
import type { Game } from './domain/gameTypes';
import { useMessages } from './localization/useMessages';

export default function App() {
  const { language, messages } = useMessages();
  const [game, setGame] = useState<Game | null>(null);

  return (
    <main className="app-shell" lang={language}>
      {game ? (
        <section className="hero" aria-labelledby="app-title">
          <p className="eyebrow">{messages.navigation.bidding}</p>
          <h1 id="app-title">{messages.app.title}</h1>
          <p className="intro">
            {game.players.length} players · {game.roundDefinitions.length} rounds
          </p>
        </section>
      ) : (
        <SetupScreen messages={messages} onStartGame={setGame} />
      )}
    </main>
  );
}
