import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RoundSummaryScreen from '../components/RoundSummaryScreen';
import type { Game } from '../domain/gameTypes';
import { getMessages } from '../localization/messages';

const messages = getMessages('en');

function createSummaryGame(): Game {
  return {
    id: 'game-1',
    createdAt: '2026-04-27T00:00:00.000Z',
    phase: 'round-summary',
    players: [
      { id: 'player-1', name: 'Alice' },
      { id: 'player-2', name: 'Bob' },
    ],
    scoringRuleId: 'family-trailing-zero-leading-one',
    roundDefinitions: [
      { roundNumber: 1, cards: 3 },
      { roundNumber: 2, cards: 4 },
    ],
    completedRounds: [
      {
        roundNumber: 1,
        cards: 3,
        bids: {
          'player-1': 1,
          'player-2': 2,
        },
        tricks: {
          'player-1': 1,
          'player-2': 2,
        },
        scores: {
          'player-1': 11,
          'player-2': 20,
        },
      },
    ],
    currentRound: null,
  };
}

describe('RoundSummaryScreen', () => {
  it('shows the completed round details and running totals', () => {
    render(
      <RoundSummaryScreen
        game={createSummaryGame()}
        messages={messages}
        onContinue={vi.fn()}
      />,
    );

    expect(screen.getAllByRole('heading', { name: /round summary 1/i })).toHaveLength(2);

    const latestRound = screen.getAllByRole('table')[0];
    expect(within(latestRound).getByText('Alice')).toBeInTheDocument();
    expect(within(latestRound).getByText('Bob')).toBeInTheDocument();
    expect(within(latestRound).getByText('11')).toBeInTheDocument();
    expect(within(latestRound).getAllByText('20')).toHaveLength(2);
  });

  it('shows ranked scoreboard and completed round history', () => {
    render(
      <RoundSummaryScreen
        game={createSummaryGame()}
        messages={messages}
        onContinue={vi.fn()}
      />,
    );

    const scoreboard = screen.getByRole('heading', {
      name: /scoreboard/i,
    }).closest('section')!;
    expect(within(scoreboard).getByText('Bob')).toBeInTheDocument();
    expect(within(scoreboard).getByText('Alice')).toBeInTheDocument();

    const history = screen.getByRole('heading', { name: /history/i }).closest(
      'section',
    )!;
    expect(within(history).getByText(/bid 1, tricks 1/i)).toBeInTheDocument();
    expect(within(history).getByText(/bid 2, tricks 2/i)).toBeInTheDocument();
  });


  it('exposes responsive layout containers for summary, scoreboard, and history', () => {
    const { container } = render(
      <RoundSummaryScreen
        game={createSummaryGame()}
        messages={messages}
        onContinue={vi.fn()}
      />,
    );

    expect(container.querySelector('.game-dashboard')).toBeInTheDocument();
    expect(container.querySelectorAll('.table-scroll')).toHaveLength(2);
    expect(container.querySelector('.history-section')).toBeInTheDocument();
  });

  it('continues to the next round bidding draft', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();

    render(
      <RoundSummaryScreen
        game={createSummaryGame()}
        messages={messages}
        onContinue={onContinue}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: /continue to next round/i }),
    );

    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'bidding',
        currentRound: {
          roundNumber: 2,
          cards: 4,
          bids: {
            'player-1': null,
            'player-2': null,
          },
          tricks: {
            'player-1': null,
            'player-2': null,
          },
        },
      }),
    );
  });

  it('shows final standings without a continue button when the game is complete', () => {
    const completeGame: Game = {
      ...createSummaryGame(),
      phase: 'complete',
      roundDefinitions: [{ roundNumber: 1, cards: 3 }],
    };

    render(
      <RoundSummaryScreen
        game={completeGame}
        messages={messages}
        onContinue={vi.fn()}
      />,
    );

    expect(screen.getByText(/game complete/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /continue to next round/i }),
    ).not.toBeInTheDocument();
  });
});
