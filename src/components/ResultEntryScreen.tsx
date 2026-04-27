import { FormEvent, useMemo, useState } from 'react';
import type { Game, PlayerValues } from '../domain/gameTypes';
import { scoreRound } from '../domain/scoring';
import { completeCurrentRound } from '../domain/totals';
import { validateCurrentRoundTricks } from '../domain/validation';
import type { MessageCatalog } from '../localization/messages';

type ResultEntryScreenProps = {
  game: Game;
  messages: MessageCatalog;
  onSaveRound: (game: Game) => void;
};

function formatTrickValue(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value);
}

function parseTrickValue(value: string): number | null {
  if (value.trim() === '') {
    return null;
  }

  return Number(value);
}

function validationMessagesForTricks(
  game: Game,
  tricks: PlayerValues<number | null>,
  messages: MessageCatalog,
): string[] {
  if (!game.currentRound) {
    return [messages.validation.roundSequenceRequired];
  }

  const result = validateCurrentRoundTricks(game.players, {
    ...game.currentRound,
    tricks,
  });

  return result.issues.map((issue) => {
    if (issue.field === 'cards') {
      return messages.validation.roundSequenceRequired;
    }

    if (issue.field === 'tricks') {
      return messages.validation.tricksMustEqualCards;
    }

    if (issue.field.startsWith('tricks.')) {
      const value = tricks[issue.field.slice('tricks.'.length)];

      if (value === null || value === undefined) {
        return messages.validation.tricksRequired;
      }

      if (!Number.isInteger(value)) {
        return messages.validation.tricksMustBeInteger;
      }

      if (value < 0) {
        return messages.validation.tricksMustBeZeroOrGreater;
      }

      return messages.validation.tricksMustNotExceedCards;
    }

    return issue.message;
  });
}

export default function ResultEntryScreen({
  game,
  messages,
  onSaveRound,
}: ResultEntryScreenProps) {
  const currentRound = game.currentRound;
  const [tricks, setTricks] = useState<PlayerValues<number | null>>(
    currentRound?.tricks ?? {},
  );
  const [errors, setErrors] = useState<string[]>([]);
  const hasValidationErrors = errors.length > 0;
  const validationSummaryId = 'result-entry-validation-summary';
  const trickFeedbackId = 'trick-feedback';

  const totalTricks = useMemo(
    () =>
      game.players.reduce((total, player) => {
        const value = tricks[player.id];
        return Number.isInteger(value) ? total + Number(value) : total;
      }, 0),
    [tricks, game.players],
  );

  const scorePreview = useMemo(() => {
    if (!currentRound) {
      return {};
    }

    return game.players.reduce<PlayerValues<number | null>>((scores, player) => {
      const bid = currentRound.bids[player.id];
      const playerTricks = tricks[player.id];

      scores[player.id] =
        Number.isInteger(bid) && Number.isInteger(playerTricks)
          ? scoreRound(game.scoringRuleId, {
              bid: Number(bid),
              tricks: Number(playerTricks),
            })
          : null;

      return scores;
    }, {});
  }, [currentRound, game.players, game.scoringRuleId, tricks]);

  function handleTrickChange(playerId: string, value: string) {
    setTricks((currentTricks) => ({
      ...currentTricks,
      [playerId]: parseTrickValue(value),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validationMessagesForTricks(game, tricks, messages);
    setErrors([...new Set(nextErrors)]);

    if (nextErrors.length > 0 || !currentRound) {
      return;
    }

    onSaveRound(completeCurrentRound(game, tricks as PlayerValues<number>));
  }

  return (
    <form
      className="game-screen"
      aria-describedby={`${trickFeedbackId}${hasValidationErrors ? ` ${validationSummaryId}` : ''}`}
      aria-labelledby="result-entry-title"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="screen-heading">
        <p className="eyebrow">{messages.navigation.results}</p>
        <h1 id="result-entry-title">{messages.results.title}</h1>
        {currentRound ? (
          <p className="intro">
            Round {currentRound.roundNumber} · {currentRound.cards}{' '}
            {messages.bidding.availableTricks.toLowerCase()}
          </p>
        ) : (
          <p className="intro">{messages.validation.roundSequenceRequired}</p>
        )}
      </div>

      {errors.length > 0 ? (
        <div
          className="validation-summary"
          id={validationSummaryId}
          role="alert"
          aria-label="Result entry validation errors"
        >
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="setup-section" aria-labelledby="tricks-list-title">
        <div className="section-heading">
          <h2 id="tricks-list-title">Player tricks</h2>
        </div>

        <div className="value-list">
          {game.players.map((player) => {
            const bid = currentRound?.bids[player.id];
            const score = scorePreview[player.id];

            return (
              <label key={player.id} className="value-row result-value-row">
                <span>
                  {messages.results.tricksForPlayer}: {player.name}
                  <small>
                    Bid: {Number.isInteger(bid) ? bid : '—'} ·{' '}
                    {messages.results.scorePreview}:{' '}
                    {score === null || score === undefined ? '—' : score}
                  </small>
                </span>
                <input
                  aria-describedby={`${trickFeedbackId}${hasValidationErrors ? ` ${validationSummaryId}` : ''}`}
                  aria-invalid={
                    hasValidationErrors &&
                    (!Number.isInteger(tricks[player.id]) ||
                      Number(tricks[player.id]) < 0 ||
                      Number(tricks[player.id]) > Number(currentRound?.cards ?? 0))
                  }
                  min="0"
                  max={currentRound?.cards}
                  inputMode="numeric"
                  type="number"
                  value={formatTrickValue(tricks[player.id])}
                  onChange={(event) =>
                    handleTrickChange(player.id, event.target.value)
                  }
                />
              </label>
            );
          })}
        </div>
      </section>

      <div className="round-preview" id={trickFeedbackId} aria-live="polite">
        {messages.results.totalTricks}: {totalTricks}
        {currentRound ? (
          <>
            {' '}
            · {messages.bidding.availableTricks}: {currentRound.cards}
          </>
        ) : null}
      </div>

      <button className="primary-button" type="submit">
        {messages.results.saveRound}
      </button>
    </form>
  );
}
