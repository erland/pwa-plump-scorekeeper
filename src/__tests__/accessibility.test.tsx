import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BiddingScreen from '../components/BiddingScreen';
import ConfirmDialog from '../components/ConfirmDialog';
import ResultEntryScreen from '../components/ResultEntryScreen';
import SetupScreen from '../components/SetupScreen';
import type { Game } from '../domain/gameTypes';
import { getMessages } from '../localization/messages';

const messages = getMessages('en');

function createBiddingGame(): Game {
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

function createResultEntryGame(): Game {
  return {
    ...createBiddingGame(),
    phase: 'result-entry',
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

describe('accessibility pass', () => {
  it('associates setup validation errors with invalid fields', async () => {
    const user = userEvent.setup();

    render(<SetupScreen messages={messages} onStartGame={vi.fn()} />);

    const firstPlayerName = screen.getByLabelText(/player name 1/i);
    await user.clear(firstPlayerName);
    await user.click(screen.getByRole('button', { name: /start game/i }));

    expect(screen.getByRole('alert', { name: /setup validation errors/i })).toHaveAttribute(
      'id',
      'setup-validation-summary',
    );
    expect(firstPlayerName).toHaveAttribute('aria-invalid', 'true');
    expect(firstPlayerName).toHaveAttribute(
      'aria-describedby',
      'setup-validation-summary',
    );
  });

  it('associates bidding validation errors with bid inputs and live feedback', async () => {
    const user = userEvent.setup();

    render(
      <BiddingScreen
        game={createBiddingGame()}
        messages={messages}
        onContinue={vi.fn()}
      />,
    );

    const aliceBid = screen.getByLabelText(/bid for player: alice/i);
    await user.type(aliceBid, '4');
    await user.click(screen.getByRole('button', { name: /continue to results/i }));

    expect(screen.getByRole('alert', { name: /bidding validation errors/i })).toHaveAttribute(
      'id',
      'bidding-validation-summary',
    );
    expect(aliceBid).toHaveAttribute('aria-invalid', 'true');
    expect(aliceBid).toHaveAttribute(
      'aria-describedby',
      'bid-feedback bidding-validation-summary',
    );
  });

  it('associates result-entry validation errors with trick inputs and live feedback', async () => {
    const user = userEvent.setup();

    render(
      <ResultEntryScreen
        game={createResultEntryGame()}
        messages={messages}
        onSaveRound={vi.fn()}
      />,
    );

    const aliceTricks = screen.getByLabelText(/tricks for player: alice/i);
    await user.type(aliceTricks, '4');
    await user.click(screen.getByRole('button', { name: /save round/i }));

    expect(
      screen.getByRole('alert', { name: /result entry validation errors/i }),
    ).toHaveAttribute('id', 'result-entry-validation-summary');
    expect(aliceTricks).toHaveAttribute('aria-invalid', 'true');
    expect(aliceTricks).toHaveAttribute(
      'aria-describedby',
      'trick-feedback result-entry-validation-summary',
    );
  });

  it('supports keyboard-only confirmation dialog focus and cancellation', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        cancelLabel="Cancel"
        confirmLabel="Confirm"
        message="This action cannot be undone."
        onCancel={onCancel}
        onConfirm={onConfirm}
        title="Reset game?"
      />,
    );

    expect(screen.getByRole('button', { name: /cancel/i })).toHaveFocus();

    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: /confirm/i })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
