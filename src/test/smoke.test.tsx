import { render, screen } from '@testing-library/react';

test('renders and queries by role', () => {
  render(<button>Run</button>);
  expect(screen.getByRole('button', { name: 'Run' })).toBeInTheDocument();
});

test('matchMedia is available and defaults to no reduced motion', () => {
  expect(window.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(false);
});
