import { useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { Game, Player, ScoringRuleId } from '../domain/gameTypes';
import {
  generateRoundSequence,
  type RoundSequenceMode,
} from '../domain/roundSequence';
import type { MessageCatalog } from '../localization/messages';
import ConfirmDialog from './ConfirmDialog';

type SetupScreenProps = {
  messages: MessageCatalog;
  onStartGame: (game: Game) => void;
};

type EditablePlayer = Player;

const DEFAULT_SCORING_RULE: ScoringRuleId = 'family-trailing-zero-leading-one';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createPlayer(index: number): EditablePlayer {
  return {
    id: createId('player'),
    name: `Player ${index}`,
  };
}

function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  const nextItems = [...items];
  const [item] = nextItems.splice(fromIndex, 1);
  nextItems.splice(toIndex, 0, item);
  return nextItems;
}

export default function SetupScreen({ messages, onStartGame }: SetupScreenProps) {
  const [players, setPlayers] = useState<EditablePlayer[]>([
    createPlayer(1),
    createPlayer(2),
  ]);
  const [scoringRuleId, setScoringRuleId] =
    useState<ScoringRuleId>(DEFAULT_SCORING_RULE);
  const [maximumCards, setMaximumCards] = useState(5);
  const [roundSequenceMode, setRoundSequenceMode] =
    useState<RoundSequenceMode>('up-and-down');
  const [errors, setErrors] = useState<string[]>([]);
  const [playerPendingRemoval, setPlayerPendingRemoval] = useState<EditablePlayer | null>(null);
  const hasValidationErrors = errors.length > 0;
  const validationSummaryId = 'setup-validation-summary';

  const roundDefinitions = useMemo(() => {
    try {
      return generateRoundSequence(maximumCards, roundSequenceMode);
    } catch {
      return [];
    }
  }, [maximumCards, roundSequenceMode]);

  function updatePlayerName(playerId: string, name: string) {
    setPlayers((currentPlayers) =>
      currentPlayers.map((player) =>
        player.id === playerId ? { ...player, name } : player,
      ),
    );
  }

  function addPlayer() {
    setPlayers((currentPlayers) => [
      ...currentPlayers,
      createPlayer(currentPlayers.length + 1),
    ]);
  }

  function requestRemovePlayer(player: EditablePlayer) {
    setPlayerPendingRemoval(player);
  }

  function confirmRemovePlayer() {
    if (!playerPendingRemoval) {
      return;
    }

    setPlayers((currentPlayers) =>
      currentPlayers.filter((player) => player.id !== playerPendingRemoval.id),
    );
    setPlayerPendingRemoval(null);
  }

  function cancelRemovePlayer() {
    setPlayerPendingRemoval(null);
  }

  function movePlayer(playerId: string, direction: -1 | 1) {
    setPlayers((currentPlayers) => {
      const fromIndex = currentPlayers.findIndex((player) => player.id === playerId);
      const toIndex = fromIndex + direction;

      if (fromIndex < 0 || toIndex < 0 || toIndex >= currentPlayers.length) {
        return currentPlayers;
      }

      return moveItem(currentPlayers, fromIndex, toIndex);
    });
  }

  function handleMaximumCardsChange(event: ChangeEvent<HTMLInputElement>) {
    setMaximumCards(Number(event.target.value));
  }

  function validateSetup(): string[] {
    const nextErrors: string[] = [];

    if (players.length < 2) {
      nextErrors.push(messages.validation.atLeastTwoPlayers);
    }

    if (players.some((player) => player.name.trim().length === 0)) {
      nextErrors.push(messages.validation.playerNameRequired);
    }

    if (!scoringRuleId) {
      nextErrors.push(messages.validation.scoringRuleRequired);
    }

    if (scoringRuleId !== DEFAULT_SCORING_RULE) {
      nextErrors.push(messages.validation.unsupportedScoringRule);
    }

    if (!Number.isInteger(maximumCards) || maximumCards < 1 || roundDefinitions.length < 1) {
      nextErrors.push(messages.validation.roundSequenceRequired);
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateSetup();
    setErrors(nextErrors);

    if (nextErrors.length > 0) {
      return;
    }

    const firstRound = roundDefinitions[0] ?? null;

    onStartGame({
      id: createId('game'),
      createdAt: new Date().toISOString(),
      phase: 'bidding',
      players: players.map((player) => ({
        ...player,
        name: player.name.trim(),
      })),
      scoringRuleId,
      roundDefinitions,
      completedRounds: [],
      currentRound: firstRound
        ? {
            roundNumber: firstRound.roundNumber,
            cards: firstRound.cards,
            bids: Object.fromEntries(players.map((player) => [player.id, null])),
            tricks: Object.fromEntries(players.map((player) => [player.id, null])),
          }
        : null,
    });
  }

  return (
    <form
      className="setup-screen"
      aria-describedby={hasValidationErrors ? validationSummaryId : undefined}
      aria-labelledby="setup-title"
      onSubmit={handleSubmit}
    >
      <div className="screen-heading">
        <p className="eyebrow">{messages.app.eyebrow}</p>
        <h1 id="setup-title">{messages.setup.title}</h1>
        <p className="intro">{messages.app.intro}</p>
      </div>

      {errors.length > 0 ? (
        <div
          className="validation-summary"
          id={validationSummaryId}
          role="alert"
          aria-label="Setup validation errors"
        >
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="setup-section" aria-labelledby="players-title">
        <div className="section-heading">
          <h2 id="players-title">{messages.scoreboard.player}</h2>
          <button className="secondary-button" type="button" onClick={addPlayer}>
            {messages.setup.addPlayer}
          </button>
        </div>

        <ol className="player-list">
          {players.map((player, index) => (
            <li className="player-row" key={player.id}>
              <label>
                <span>{`${messages.setup.playerName} ${index + 1}`}</span>
                <input
                  aria-describedby={hasValidationErrors ? validationSummaryId : undefined}
                  aria-invalid={hasValidationErrors && player.name.trim().length === 0}
                  aria-label={`${messages.setup.playerName} ${index + 1}`}
                  value={player.name}
                  onChange={(event) => updatePlayerName(player.id, event.target.value)}
                />
              </label>
              <div className="row-actions">
                <button
                  type="button"
                  aria-label={`${messages.setup.movePlayerUp}: ${player.name}`}
                  disabled={index === 0}
                  onClick={() => movePlayer(player.id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`${messages.setup.movePlayerDown}: ${player.name}`}
                  disabled={index === players.length - 1}
                  onClick={() => movePlayer(player.id, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={`${messages.setup.removePlayer}: ${player.name}`}
                  onClick={() => requestRemovePlayer(player)}
                >
                  {messages.setup.removePlayer}
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="setup-section settings-grid" aria-label={messages.setup.title}>
        <label>
          <span>{messages.setup.scoringRule}</span>
          <select
            aria-describedby={hasValidationErrors ? validationSummaryId : undefined}
            aria-invalid={hasValidationErrors && scoringRuleId !== DEFAULT_SCORING_RULE}
            value={scoringRuleId}
            onChange={(event) => setScoringRuleId(event.target.value as ScoringRuleId)}
          >
            <option value={DEFAULT_SCORING_RULE}>Family: trailing zero, leading one</option>
          </select>
        </label>

        <label>
          <span>{messages.setup.maximumCards}</span>
          <input
            aria-describedby={`round-sequence-preview${hasValidationErrors ? ` ${validationSummaryId}` : ''}`}
            aria-invalid={
              hasValidationErrors &&
              (!Number.isInteger(maximumCards) || maximumCards < 1 || roundDefinitions.length < 1)
            }
            min={1}
            step={1}
            type="number"
            value={maximumCards}
            onChange={handleMaximumCardsChange}
          />
        </label>

        <fieldset>
          <legend>{messages.setup.roundSequence}</legend>
          <label>
            <input
              checked={roundSequenceMode === 'increasing'}
              name="round-sequence"
              type="radio"
              value="increasing"
              onChange={() => setRoundSequenceMode('increasing')}
            />
            {messages.setup.increasingSequence}
          </label>
          <label>
            <input
              checked={roundSequenceMode === 'up-and-down'}
              name="round-sequence"
              type="radio"
              value="up-and-down"
              onChange={() => setRoundSequenceMode('up-and-down')}
            />
            {messages.setup.upAndDownSequence}
          </label>
        </fieldset>
      </section>

      <div className="round-preview" id="round-sequence-preview" aria-live="polite">
        {messages.setup.roundSequence}: {roundDefinitions.map((round) => round.cards).join(', ')}
      </div>

      <button className="primary-button" type="submit">
        {messages.setup.startGame}
      </button>

      {playerPendingRemoval ? (
        <ConfirmDialog
          cancelLabel={messages.confirmation.cancel}
          confirmLabel={messages.confirmation.confirm}
          message={`${messages.confirmation.removePlayerBody} ${playerPendingRemoval.name}`}
          onCancel={cancelRemovePlayer}
          onConfirm={confirmRemovePlayer}
          title={messages.confirmation.removePlayerTitle}
        />
      ) : null}
    </form>
  );
}
