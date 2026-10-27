import { render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MotionProvider } from '../context/MotionContext';
import { CollectivePage } from './CollectivePage';

const renderPage = () =>
  render(
    <MotionProvider>
      <CollectivePage />
    </MotionProvider>,
  );

test('nav marks Collective as the current page and the h1 matches', () => {
  renderPage();
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  expect(within(desktop).getByRole('link', { name: 'Collective' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Collective');
});

test('sections exist in order with shareable ids', () => {
  renderPage();
  const ids = [...document.querySelectorAll('main section[id]')].map((s) => s.id);
  expect(ids).toEqual(['principles', 'contribute', 'members', 'epochs']);
});

test('renders 8 member cards with no commit counts or badges', () => {
  renderPage();
  const members = document.getElementById('members')!;
  expect(within(members).getAllByRole('link')).toHaveLength(8);
  expect(members.textContent).not.toMatch(/\bcommits\b|\bowner\b|\bactive\b/i);
});

test('only the current epoch is expanded at first', () => {
  renderPage();
  const epochs = document.getElementById('epochs')!;
  const toggles = within(epochs).getAllByRole('button');
  expect(toggles.map((b) => b.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false']);
});

test('ends with contribute (external) and see what we build (/#projects)', () => {
  renderPage();
  expect(screen.getAllByRole('link', { name: 'Contribute on GitHub (opens in new tab)' }).length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: 'See what we build' })).toHaveAttribute('href', '/#projects');
});

test('collective/index.html has the right title and entry', () => {
  const html = readFileSync(resolve(__dirname, '../../collective/index.html'), 'utf8');
  expect(html).toContain('<title>Collective · Datum Collective</title>');
  expect(html).toContain('src="/src/pages/collective.tsx"');
});

test('member names are h3 under the Members h2 (no skipped level)', () => {
  renderPage();
  const members = document.getElementById('members')!;
  expect(within(members).getAllByRole('heading', { level: 3 })).toHaveLength(8);
  expect(within(members).queryAllByRole('heading', { level: 4 })).toHaveLength(0);
});

test('intro restores the original collective description', () => {
  renderPage();
  expect(screen.getByText(/focused on autonomous systems, verification runtimes, and developer tooling/)).toBeInTheDocument();
});

test('principles restore Purpose, Philosophy and Structure with their tags', () => {
  renderPage();
  const section = document.getElementById('principles')!;
  for (const title of ['Verification over prediction', 'Uncompromising craft', 'Distributed guild'])
    expect(within(section).getByRole('heading', { name: title })).toBeInTheDocument();
  expect(within(section).getByText(/Code is only as good as the tests that verify it./)).toBeInTheDocument();
  expect(within(section).getByText(/zero vanity metrics, zero hollow marketing/)).toBeInTheDocument();
  for (const tag of ['Focus: deterministic runtimes', 'Principle: radical transparency', 'Governance: RFC and peer review'])
    expect(within(section).getByText(tag)).toBeInTheDocument();
});

test('contributing restores the original note and pull request link', () => {
  renderPage();
  const section = document.getElementById('contribute')!;
  expect(within(section).getByText(/We welcome pull requests, RFCs, and bug reports/)).toBeInTheDocument();
  expect(within(section).getByRole('link', { name: 'Open a pull request (opens in new tab)' })).toHaveAttribute(
    'href',
    'https://github.com/Datum-Collective/RIFT-coding-agent/pulls',
  );
});

test('the intro carries an ASCII field and a blinking cursor', () => {
  const { container } = renderPage();
  expect(container.querySelector('[data-intro] canvas[aria-hidden="true"]')).not.toBeNull();
  expect(container.querySelector('[data-intro] .cursor-blink')).not.toBeNull();
});
