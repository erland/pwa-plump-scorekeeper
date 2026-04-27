import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BiddingScreen from '../components/BiddingScreen';
import type { Game } from '../domain/gameTypes';
import { getMessages } from '../localization/messages';

const messages = getMessages('en');

function createGame(): Game {
  return {
    id: 'game-1',
    createdAt: '2026-04-27T00:00:00.000Z',
    phase: 'bidding',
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
        'player-1': null,
        'player-2': null,
      },
      tricks: {
        'player-1': null,
        'player-2': null,
      },
    },
  };
}

describe('BiddingScreen', () => {
  it('shows bid inputs and total bid feedback for the current round', async () => {
    const user = userEvent.setup();

    render(<BiddingScreen game={createGame()} messages={messages} onContinue={vi.fn()} />);

    await user.type(screen.getByLabelText(/bid for player: alice/i), '1');
    await user.type(screen.getByLabelText(/bid for player: bob/i), '2');

    expect(screen.getByText(/total bids: 3/i)).toBeInTheDocument();
    expect(screen.getByText(/available tricks: 3/i)).toBeInTheDocument();
  });

  it('continues to result entry with validated bids', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();

    render(<BiddingScreen game={createGame()} messages={messages} onContinue={onContinue} />);

    await user.type(screen.getByLabelText(/bid for player: alice/i), '1');
    await user.type(screen.getByLabelText(/bid for player: bob/i), '2');
    await user.click(screen.getByRole('button', { name: /continue to results/i }));

    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'result-entry',
        currentRound: expect.objectContaining({
          bids: {
            'player-1': 1,
            'player-2': 2,
          },
        }),
      }),
    );
  });

  it('blocks result entry when bids are missing or exceed the round cards', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();

    render(<BiddingScreen game={createGame()} messages={messages} onContinue={onContinue} />);

    await user.type(screen.getByLabelText(/bid for player: alice/i), '4');
    await user.click(screen.getByRole('button', { name: /continue to results/i }));

    const alert = screen.getByRole('alert', { name: /bidding validation errors/i });
    expect(within(alert).getByText(messages.validation.bidMustNotExceedCards)).toBeInTheDocument();
    expect(within(alert).getByText(messages.validation.bidRequired)).toBeInTheDocument();
    expect(onContinue).not.toHaveBeenCalled();
  });
});
