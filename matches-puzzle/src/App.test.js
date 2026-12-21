import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the game', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Matches puzzle' })).toBeInTheDocument();
});
