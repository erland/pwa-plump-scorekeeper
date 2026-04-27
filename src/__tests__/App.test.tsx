import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App', () => {
  it('renders the localized setup screen by default', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /game setup/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /start game/i }),
    ).toBeInTheDocument();
  });
});
