import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the localized setup screen by default', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /game setup/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /start game/i }),
    ).toBeInTheDocument();
  });

  it('asks for confirmation before resetting the current game', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: /start game/i }));
    await screen.findByRole('heading', { name: /enter bids/i });

    await user.click(screen.getByRole('button', { name: /reset game/i }));

    expect(screen.getByRole('dialog', { name: /reset game/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.getByRole('heading', { name: /enter bids/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset game/i }));
    await user.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /game setup/i })).toBeInTheDocument();
    });
  });
});
