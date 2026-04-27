import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SetupScreen from '../components/SetupScreen';
import { getMessages } from '../localization/messages';

const messages = getMessages('en');

describe('SetupScreen', () => {
  it('starts a valid game from the default setup', async () => {
    const user = userEvent.setup();
    const onStartGame = vi.fn();

    render(<SetupScreen messages={messages} onStartGame={onStartGame} />);

    await user.click(screen.getByRole('button', { name: /start game/i }));

    expect(onStartGame).toHaveBeenCalledTimes(1);
    expect(onStartGame).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'bidding',
        players: [
          expect.objectContaining({ name: 'Player 1' }),
          expect.objectContaining({ name: 'Player 2' }),
        ],
        scoringRuleId: 'family-trailing-zero-leading-one',
        completedRounds: [],
      }),
    );
  });

  it('supports adding, renaming, removing, and reordering players', async () => {
    const user = userEvent.setup();
    const onStartGame = vi.fn();

    render(<SetupScreen messages={messages} onStartGame={onStartGame} />);

    await user.click(screen.getByRole('button', { name: /add player/i }));
    await user.clear(screen.getByLabelText(/player name 3/i));
    await user.type(screen.getByLabelText(/player name 3/i), 'Alice');

    await user.click(screen.getByRole('button', { name: /move player up: alice/i }));
    await user.click(screen.getByRole('button', { name: /remove player: player 1/i }));
    await user.click(screen.getByRole('button', { name: /confirm/i }));
    await user.click(screen.getByRole('button', { name: /start game/i }));

    const startedGame = onStartGame.mock.calls[0][0];
    expect(startedGame.players.map((player: { name: string }) => player.name)).toEqual([
      'Alice',
      'Player 2',
    ]);
  });

  it('shows localized validation when setup is invalid', async () => {
    const user = userEvent.setup();
    const onStartGame = vi.fn();

    render(<SetupScreen messages={messages} onStartGame={onStartGame} />);

    await user.clear(screen.getByLabelText(/player name 1/i));
    await user.click(screen.getByRole('button', { name: /remove player: player 2/i }));
    await user.click(screen.getByRole('button', { name: /confirm/i }));
    await user.click(screen.getByRole('button', { name: /start game/i }));

    const alert = screen.getByRole('alert', { name: /setup validation errors/i });
    expect(within(alert).getByText(messages.validation.atLeastTwoPlayers)).toBeInTheDocument();
    expect(within(alert).getByText(messages.validation.playerNameRequired)).toBeInTheDocument();
    expect(onStartGame).not.toHaveBeenCalled();
  });

  it('lets the user choose round sequence settings', async () => {
    const user = userEvent.setup();
    const onStartGame = vi.fn();

    render(<SetupScreen messages={messages} onStartGame={onStartGame} />);

    await user.clear(screen.getByLabelText(/maximum cards/i));
    await user.type(screen.getByLabelText(/maximum cards/i), '3');
    await user.click(screen.getByRole('radio', { name: /^increasing$/i }));
    await user.click(screen.getByRole('button', { name: /start game/i }));

    const startedGame = onStartGame.mock.calls[0][0];
    expect(startedGame.roundDefinitions).toEqual([
      { roundNumber: 1, cards: 1 },
      { roundNumber: 2, cards: 2 },
      { roundNumber: 3, cards: 3 },
    ]);
  });
});
