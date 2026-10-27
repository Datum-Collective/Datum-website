import { render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MotionProvider } from '../context/MotionContext';
import { NotFoundPage } from './NotFoundPage';

test('has the 404 heading and three internal recovery links', () => {
  render(
    <MotionProvider>
      <NotFoundPage />
    </MotionProvider>,
  );
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("This page doesn't exist");
  const links = within(screen.getByRole('list', { name: 'Where to go instead' })).getAllByRole('link');
  expect(links.map((l) => l.getAttribute('href'))).toEqual(['/', '/rift', '/collective']);
  for (const l of links) expect(l).not.toHaveAttribute('target');
});

test('404.html is noindex with the right title', () => {
  const html = readFileSync(resolve(__dirname, '../../404.html'), 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex" />');
  expect(html).toContain('<title>Page not found · Datum Collective</title>');
  expect(html).toContain('src="/src/pages/not-found.tsx"');
});

test('shows a large decorative ASCII 404', () => {
  const { container } = render(
    <MotionProvider>
      <NotFoundPage />
    </MotionProvider>,
  );
  const art = container.querySelector('pre[aria-hidden="true"]');
  expect(art).not.toBeNull();
  expect(art!.textContent!.split('\n').length).toBeGreaterThanOrEqual(5);
});
