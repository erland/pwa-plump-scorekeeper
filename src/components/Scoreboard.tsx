import type { CompletedRound, Player } from '../domain/gameTypes';
import { calculateTotals } from '../domain/totals';
import type { MessageCatalog } from '../localization/messages';

type ScoreboardProps = {
  players: Player[];
  completedRounds: readonly CompletedRound[];
  messages: MessageCatalog;
};

export default function Scoreboard({
  players,
  completedRounds,
  messages,
}: ScoreboardProps) {
  const totals = calculateTotals(completedRounds);
  const rankedPlayers = players
    .map((player, index) => ({
      player,
      originalOrder: index,
      total: totals[player.id] ?? 0,
    }))
    .sort((first, second) => {
      if (second.total !== first.total) {
        return second.total - first.total;
      }

      return first.originalOrder - second.originalOrder;
    });

  return (
    <section className="setup-section" aria-labelledby="scoreboard-title">
      <div className="section-heading">
        <h2 id="scoreboard-title">{messages.scoreboard.title}</h2>
      </div>

      {rankedPlayers.length === 0 ? (
        <p className="empty-state">{messages.emptyStates.noPlayers}</p>
      ) : (
        <div className="table-scroll" role="region" aria-labelledby="scoreboard-title">
          <table className="score-table">
            <thead>
              <tr>
                <th scope="col">{messages.scoreboard.rank}</th>
                <th scope="col">{messages.scoreboard.player}</th>
                <th scope="col">{messages.scoreboard.totalScore}</th>
              </tr>
            </thead>
            <tbody>
              {rankedPlayers.map(({ player, total }, index) => (
                <tr key={player.id}>
                  <td>{index + 1}</td>
                  <td>{player.name}</td>
                  <td>{total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
