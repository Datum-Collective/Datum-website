import { render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MotionProvider } from '../context/MotionContext';
import { ContactPage } from './ContactPage';

const renderPage = () =>
  render(
    <MotionProvider>
      <ContactPage />
    </MotionProvider>,
  );

test('nav marks Contact as the current page and the h1 matches', () => {
  renderPage();
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  expect(within(desktop).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Contact');
});

test('lists every channel with its description', () => {
  renderPage();
  const channels = document.getElementById('channels')!;
  expect(within(channels).getAllByRole('listitem')).toHaveLength(4);
  expect(within(channels).getByText('Engineering updates, release drops, and discussions.')).toBeInTheDocument();
});

test('carries the original contributing note and pull request link', () => {
  renderPage();
  const section = document.getElementById('contribute')!;
  expect(within(section).getByText(/We welcome pull requests, RFCs, and bug reports/)).toBeInTheDocument();
  expect(within(section).getByRole('link', { name: 'Open a pull request (opens in new tab)' })).toHaveAttribute(
    'href',
    'https://github.com/Datum-Collective/RIFT-coding-agent/pulls',
  );
});

test('ends with a next step back into the site', () => {
  renderPage();
  expect(screen.getByRole('link', { name: 'Meet the collective' })).toHaveAttribute('href', '/collective');
});

test('contact/index.html has the right title and entry', () => {
  const html = readFileSync(resolve(__dirname, '../../contact/index.html'), 'utf8');
  expect(html).toContain('<title>Contact · Datum Collective</title>');
  expect(html).toContain('src="/src/pages/contact.tsx"');
});
