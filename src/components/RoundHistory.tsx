import type { CompletedRound, Player } from '../domain/gameTypes';
import type { MessageCatalog } from '../localization/messages';

type RoundHistoryProps = {
  players: Player[];
  completedRounds: readonly CompletedRound[];
  messages: MessageCatalog;
};

export default function RoundHistory({
  players,
  completedRounds,
  messages,
}: RoundHistoryProps) {
  return (
    <section className="setup-section history-section" aria-labelledby="round-history-title">
      <div className="section-heading">
        <h2 id="round-history-title">{messages.navigation.history}</h2>
      </div>

      {completedRounds.length === 0 ? (
        <p className="empty-state">{messages.emptyStates.noCompletedRounds}</p>
      ) : (
        <ol className="round-history-list">
          {completedRounds.map((round) => (
            <li key={round.roundNumber} className="round-history-card">
              <h3>
                {messages.summary.roundTitle} {round.roundNumber}
              </h3>
              <p>
                {messages.summary.cards}: {round.cards}
              </p>
              <ul>
                {players.map((player) => (
                  <li key={player.id}>
                    {player.name}: {messages.summary.bid}{' '}
                    {round.bids[player.id] ?? '—'}, {messages.summary.tricks}{' '}
                    {round.tricks[player.id] ?? '—'},{' '}
                    {messages.scoreboard.roundScore}{' '}
                    {round.scores[player.id] ?? 0}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
