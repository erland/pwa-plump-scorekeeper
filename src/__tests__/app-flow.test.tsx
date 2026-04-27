import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { STORAGE_KEY } from '../persistence/gameStorage';

function setNavigatorLanguages(languages: readonly string[]) {
  Object.defineProperty(window.navigator, 'languages', {
    configurable: true,
    value: languages,
  });
  Object.defineProperty(window.navigator, 'language', {
    configurable: true,
    value: languages[0] ?? 'en-US',
  });
}

async function startTwoRoundGame(user: ReturnType<typeof userEvent.setup>) {
  await user.clear(screen.getByLabelText(/player name 1/i));
  await user.type(screen.getByLabelText(/player name 1/i), 'Anna');

  await user.clear(screen.getByLabelText(/player name 2/i));
  await user.type(screen.getByLabelText(/player name 2/i), 'Bo');

  await user.clear(screen.getByLabelText(/maximum cards/i));
  await user.type(screen.getByLabelText(/maximum cards/i), '2');
  await user.click(screen.getByLabelText(/increasing/i));

  await user.click(screen.getByRole('button', { name: /start game/i }));

  await screen.findByRole('heading', { name: /enter bids/i });
}

async function completeRound(
  user: ReturnType<typeof userEvent.setup>,
  values: {
    annaBid: string;
    boBid: string;
    annaTricks: string;
    boTricks: string;
  },
) {
  await user.type(screen.getByLabelText(/bid for player: anna/i), values.annaBid);
  await user.type(screen.getByLabelText(/bid for player: bo/i), values.boBid);
  await user.click(screen.getByRole('button', { name: /continue to results/i }));

  await screen.findByRole('heading', { name: /enter tricks/i });

  await user.type(
    screen.getByLabelText(/tricks for player: anna/i),
    values.annaTricks,
  );
  await user.type(screen.getByLabelText(/tricks for player: bo/i), values.boTricks);
  await user.click(screen.getByRole('button', { name: /save round/i }));
}

describe('app user flows', () => {
  beforeEach(() => {
    localStorage.clear();
    setNavigatorLanguages(['en-US']);
  });

  it('covers a complete small game from setup through final scores', async () => {
    const user = userEvent.setup();

    render(<App />);

    await startTwoRoundGame(user);

    await completeRound(user, {
      annaBid: '1',
      boBid: '0',
      annaTricks: '1',
      boTricks: '0',
    });

    expect(
      await screen.findByRole('heading', { name: /round summary 1/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/anna: bid 1, tricks 1, round score 11/i)).toBeInTheDocument();
    expect(screen.getByText(/bo: bid 0, tricks 0, round score 10/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /continue to next round/i }));

    await screen.findByRole('heading', { name: /enter bids/i });
    expect(screen.getByText(/round 2 · 2 available tricks/i)).toBeInTheDocument();

    await completeRound(user, {
      annaBid: '1',
      boBid: '2',
      annaTricks: '0',
      boTricks: '2',
    });

    expect(
      await screen.findByRole('heading', { name: /final standings/i }),
    ).toBeInTheDocument();

    const scoreboard = screen
      .getByRole('heading', { name: /scoreboard/i })
      .closest('section');

    expect(scoreboard).not.toBeNull();

    const scoreboardQueries = within(scoreboard as HTMLElement);
    const boRow = scoreboardQueries.getByRole('row', { name: /1 bo 30/i });
    const annaRow = scoreboardQueries.getByRole('row', { name: /2 anna 11/i });

    expect(boRow).toBeInTheDocument();
    expect(annaRow).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /continue to next round/i }),
    ).not.toBeInTheDocument();
  });

  it('renders Swedish user-facing copy when the browser language is Swedish', () => {
    setNavigatorLanguages(['sv-SE', 'en-US']);

    render(<App />);

    expect(
      screen.getByRole('heading', { name: /spelinställningar/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /starta spel/i }),
    ).toBeInTheDocument();
  });

  it('restores a saved active game after the application is remounted', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await startTwoRoundGame(user);

    await waitFor(() => {
      expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    });

    unmount();
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /enter bids/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/round 1 · 1 available tricks/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /reset game/i }),
    ).toBeInTheDocument();
  });
});
