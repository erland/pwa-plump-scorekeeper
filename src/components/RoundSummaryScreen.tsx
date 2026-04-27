import type { Game } from '../domain/gameTypes';
import { advanceAfterRoundSummary, calculateTotals } from '../domain/totals';
import type { MessageCatalog } from '../localization/messages';
import RoundHistory from './RoundHistory';
import Scoreboard from './Scoreboard';

type RoundSummaryScreenProps = {
  game: Game;
  messages: MessageCatalog;
  onContinue: (game: Game) => void;
};

export default function RoundSummaryScreen({
  game,
  messages,
  onContinue,
}: RoundSummaryScreenProps) {
  const latestRound = game.completedRounds[game.completedRounds.length - 1];
  const totals = calculateTotals(game.completedRounds);
  const isComplete =
    game.phase === 'complete' ||
    game.completedRounds.length >= game.roundDefinitions.length;

  if (!latestRound) {
    return (
      <section className="game-screen" aria-labelledby="summary-title">
        <div className="screen-heading">
          <p className="eyebrow">{messages.navigation.summary}</p>
          <h1 id="summary-title">{messages.summary.roundTitle}</h1>
          <p className="intro">{messages.emptyStates.noCompletedRounds}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="game-screen" aria-labelledby="summary-title">
      <div className="screen-heading">
        <p className="eyebrow">
          {isComplete ? messages.summary.gameComplete : messages.navigation.summary}
        </p>
        <h1 id="summary-title">
          {isComplete
            ? messages.summary.finalStandings
            : `${messages.summary.roundTitle} ${latestRound.roundNumber}`}
        </h1>
        <p className="intro">
          {messages.summary.roundTitle} {latestRound.roundNumber} ·{' '}
          {messages.summary.cards}: {latestRound.cards}
        </p>
      </div>

      <div className="game-dashboard">
        <section className="setup-section summary-panel" aria-labelledby="latest-round-title">
          <div className="section-heading">
            <h2 id="latest-round-title">
              {messages.summary.latestRound} {latestRound.roundNumber}
            </h2>
          </div>

          <div className="table-scroll" role="region" aria-labelledby="latest-round-title">
            <table className="score-table">
              <thead>
                <tr>
                  <th scope="col">{messages.scoreboard.player}</th>
                  <th scope="col">{messages.summary.bid}</th>
                  <th scope="col">{messages.summary.tricks}</th>
                  <th scope="col">{messages.scoreboard.roundScore}</th>
                  <th scope="col">{messages.scoreboard.totalScore}</th>
                </tr>
              </thead>
              <tbody>
                {game.players.map((player) => (
                  <tr key={player.id}>
                    <td>{player.name}</td>
                    <td>{latestRound.bids[player.id] ?? '—'}</td>
                    <td>{latestRound.tricks[player.id] ?? '—'}</td>
                    <td>{latestRound.scores[player.id] ?? 0}</td>
                    <td>{totals[player.id] ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Scoreboard
          players={game.players}
          completedRounds={game.completedRounds}
          messages={messages}
        />
      </div>

      <RoundHistory
        players={game.players}
        completedRounds={game.completedRounds}
        messages={messages}
      />

      {!isComplete ? (
        <button
          className="primary-button"
          type="button"
          onClick={() => onContinue(advanceAfterRoundSummary(game))}
        >
          {messages.summary.continueToNextRound}
        </button>
      ) : null}
    </section>
  );
}
