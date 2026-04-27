import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ResultEntryScreen from '../components/ResultEntryScreen';
import type { Game } from '../domain/gameTypes';
import { getMessages } from '../localization/messages';

const messages = getMessages('en');

function createGame(): Game {
  return {
    id: 'game-1',
    createdAt: '2026-04-27T00:00:00.000Z',
    phase: 'result-entry',
    players: [
      { id: 'player-1', name: 'Alice' },
      { id: 'player-2', name: 'Bob' },
    ],
    scoringRuleId: 'family-trailing-zero-leading-one',
    roundDefinitions: [{ roundNumber: 1, cards: 3 }],
    completedRounds: [],
    currentRound: {
      roundNumber: 1,
      cards: 3,
      bids: {
        'player-1': 1,
        'player-2': 2,
      },
      tricks: {
        'player-1': null,
        'player-2': null,
      },
    },
  };
}

describe('ResultEntryScreen', () => {
  it('shows trick inputs, bid context, and total trick feedback', async () => {
    const user = userEvent.setup();

    render(
      <ResultEntryScreen
        game={createGame()}
        messages={messages}
        onSaveRound={vi.fn()}
      />,
    );

    expect(screen.getByText(/bid: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/bid: 2/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/tricks for player: alice/i), '1');
    await user.type(screen.getByLabelText(/tricks for player: bob/i), '2');

    expect(screen.getByText(/total tricks: 3/i)).toBeInTheDocument();
    expect(screen.getByText(/available tricks: 3/i)).toBeInTheDocument();
  });

  it('previews calculated scores when tricks are entered', async () => {
    const user = userEvent.setup();

    render(
      <ResultEntryScreen
        game={createGame()}
        messages={messages}
        onSaveRound={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/tricks for player: alice/i), '1');
    await user.type(screen.getByLabelText(/tricks for player: bob/i), '2');

    expect(screen.getByText(/score preview: 11/i)).toBeInTheDocument();
    expect(screen.getByText(/score preview: 20/i)).toBeInTheDocument();
  });

  it('saves the current round draft with validated tricks', async () => {
    const user = userEvent.setup();
    const onSaveRound = vi.fn();

    render(
      <ResultEntryScreen
        game={createGame()}
        messages={messages}
        onSaveRound={onSaveRound}
      />,
    );

    await user.type(screen.getByLabelText(/tricks for player: alice/i), '1');
    await user.type(screen.getByLabelText(/tricks for player: bob/i), '2');
    await user.click(screen.getByRole('button', { name: /save round/i }));

    expect(onSaveRound).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'round-summary',
        currentRound: null,
        completedRounds: [
          expect.objectContaining({
            roundNumber: 1,
            cards: 3,
            tricks: {
              'player-1': 1,
              'player-2': 2,
            },
            scores: {
              'player-1': 11,
              'player-2': 20,
            },
          }),
        ],
      }),
    );
  });

  it('blocks saving when total tricks do not equal available cards', async () => {
    const user = userEvent.setup();
    const onSaveRound = vi.fn();

    render(
      <ResultEntryScreen
        game={createGame()}
        messages={messages}
        onSaveRound={onSaveRound}
      />,
    );

    await user.type(screen.getByLabelText(/tricks for player: alice/i), '1');
    await user.type(screen.getByLabelText(/tricks for player: bob/i), '1');
    await user.click(screen.getByRole('button', { name: /save round/i }));

    const alert = screen.getByRole('alert', {
      name: /result entry validation errors/i,
    });
    expect(
      within(alert).getByText(messages.validation.tricksMustEqualCards),
    ).toBeInTheDocument();
    expect(onSaveRound).not.toHaveBeenCalled();
  });

  it('blocks saving when tricks are missing or exceed the round cards', async () => {
    const user = userEvent.setup();
    const onSaveRound = vi.fn();

    render(
      <ResultEntryScreen
        game={createGame()}
        messages={messages}
        onSaveRound={onSaveRound}
      />,
    );

    await user.type(screen.getByLabelText(/tricks for player: alice/i), '4');
    await user.click(screen.getByRole('button', { name: /save round/i }));

    const alert = screen.getByRole('alert', {
      name: /result entry validation errors/i,
    });
    expect(
      within(alert).getByText(messages.validation.tricksMustNotExceedCards),
    ).toBeInTheDocument();
    expect(
      within(alert).getByText(messages.validation.tricksRequired),
    ).toBeInTheDocument();
    expect(onSaveRound).not.toHaveBeenCalled();
  });
});
