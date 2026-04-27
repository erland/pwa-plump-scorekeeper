import { FormEvent, useMemo, useState } from 'react';
import type { Game, PlayerValues } from '../domain/gameTypes';
import { validateCurrentRoundBids } from '../domain/validation';
import type { MessageCatalog } from '../localization/messages';

type BiddingScreenProps = {
  game: Game;
  messages: MessageCatalog;
  onContinue: (game: Game) => void;
};

function formatBidValue(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value);
}

function parseBidValue(value: string): number | null {
  if (value.trim() === '') {
    return null;
  }

  return Number(value);
}

function validationMessagesForBids(
  game: Game,
  bids: PlayerValues<number | null>,
  messages: MessageCatalog,
): string[] {
  if (!game.currentRound) {
    return [messages.validation.roundSequenceRequired];
  }

  const result = validateCurrentRoundBids(game.players, {
    ...game.currentRound,
    bids,
  });

  return result.issues.map((issue) => {
    if (issue.field === 'cards') {
      return messages.validation.roundSequenceRequired;
    }

    if (issue.field.startsWith('bids.')) {
      const value = bids[issue.field.slice('bids.'.length)];

      if (value === null || value === undefined) {
        return messages.validation.bidRequired;
      }

      if (!Number.isInteger(value)) {
        return messages.validation.bidMustBeInteger;
      }

      if (value < 0) {
        return messages.validation.bidMustBeZeroOrGreater;
      }

      return messages.validation.bidMustNotExceedCards;
    }

    return issue.message;
  });
}

export default function BiddingScreen({
  game,
  messages,
  onContinue,
}: BiddingScreenProps) {
  const currentRound = game.currentRound;
  const [bids, setBids] = useState<PlayerValues<number | null>>(
    currentRound?.bids ?? {},
  );
  const [errors, setErrors] = useState<string[]>([]);
  const hasValidationErrors = errors.length > 0;
  const validationSummaryId = 'bidding-validation-summary';
  const bidFeedbackId = 'bid-feedback';

  const totalBids = useMemo(
    () =>
      game.players.reduce((total, player) => {
        const value = bids[player.id];
        return Number.isInteger(value) ? total + Number(value) : total;
      }, 0),
    [bids, game.players],
  );

  function handleBidChange(playerId: string, value: string) {
    setBids((currentBids) => ({
      ...currentBids,
      [playerId]: parseBidValue(value),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validationMessagesForBids(game, bids, messages);
    setErrors([...new Set(nextErrors)]);

    if (nextErrors.length > 0 || !currentRound) {
      return;
    }

    onContinue({
      ...game,
      phase: 'result-entry',
      currentRound: {
        ...currentRound,
        bids,
      },
    });
  }

  return (
    <form
      className="game-screen"
      aria-describedby={`${bidFeedbackId}${hasValidationErrors ? ` ${validationSummaryId}` : ''}`}
      aria-labelledby="bidding-title"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="screen-heading">
        <p className="eyebrow">{messages.navigation.bidding}</p>
        <h1 id="bidding-title">{messages.bidding.title}</h1>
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
          aria-label="Bidding validation errors"
        >
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="setup-section" aria-labelledby="bid-list-title">
        <div className="section-heading">
          <h2 id="bid-list-title">Player bids</h2>
        </div>

        <div className="value-list">
          {game.players.map((player) => (
            <label key={player.id} className="value-row">
              <span>
                {messages.bidding.bidForPlayer}: {player.name}
              </span>
              <input
                aria-describedby={`${bidFeedbackId}${hasValidationErrors ? ` ${validationSummaryId}` : ''}`}
                aria-invalid={
                  hasValidationErrors &&
                  (!Number.isInteger(bids[player.id]) ||
                    Number(bids[player.id]) < 0 ||
                    Number(bids[player.id]) > Number(currentRound?.cards ?? 0))
                }
                min="0"
                max={currentRound?.cards}
                inputMode="numeric"
                type="number"
                value={formatBidValue(bids[player.id])}
                onChange={(event) => handleBidChange(player.id, event.target.value)}
              />
            </label>
          ))}
        </div>
      </section>

      <div className="round-preview" id={bidFeedbackId} aria-live="polite">
        {messages.bidding.totalBids}: {totalBids}
        {currentRound ? (
          <>
            {' '}
            · {messages.bidding.availableTricks}: {currentRound.cards}
          </>
        ) : null}
      </div>

      <button className="primary-button" type="submit">
        {messages.bidding.continueToResults}
      </button>
    </form>
  );
}
