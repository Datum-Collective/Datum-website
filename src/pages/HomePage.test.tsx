import { render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';
import { MotionProvider } from '../context/MotionContext';
import { HomePage } from './HomePage';

beforeEach(() => vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline')))));
afterEach(() => vi.unstubAllGlobals());

const renderHome = () =>
  render(
    <MotionProvider>
      <HomePage />
    </MotionProvider>,
  );

test('has exactly one h1, the tagline, with the concrete lead below it', () => {
  renderHome();
  const h1s = screen.getAllByRole('heading', { level: 1 });
  expect(h1s).toHaveLength(1);
  expect(h1s[0]).toHaveTextContent('Tools for a more capable tomorrow.');
  expect(
    screen.getByText('An independent engineering collective building open-source tools that verify their own work.'),
  ).toBeInTheDocument();
});

test('sections appear in order: about, products, members, epochs', () => {
  renderHome();
  const ids = [...document.querySelectorAll('main section[id]')].map((s) => s.id);
  expect(ids).toEqual(['about', 'projects', 'members', 'epochs']);
});

test('Home explains Datum as an interdisciplinary collective, with Purpose, Philosophy, Structure', () => {
  renderHome();
  const about = screen.getByRole('region', { name: 'What Datum is' });
  expect(within(about).getByText(/Some of us write software. Some build machines./)).toBeInTheDocument();
  expect(within(about).getByText(/Across software, robotics, research and engineering/)).toBeInTheDocument();
  for (const title of ['Follow interesting problems', 'Build, experiment, understand', 'Many disciplines, one collective'])
    expect(within(about).getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
  for (const tag of ['Focus: exploration through building', 'Principle: curiosity over convention', 'Structure: independent teams, shared curiosity'])
    expect(within(about).getByText(tag)).toBeInTheDocument();
});

test('mission line sits between About and Products', () => {
  renderHome();
  const mission = screen.getByText('Software should prove its work. We build the tools that make it.');
  const about = document.getElementById('about')!;
  const projects = document.getElementById('projects')!;
  expect(about.compareDocumentPosition(mission) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(mission.compareDocumentPosition(projects) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('hero primary goes to /rift and secondary to the members section', () => {
  renderHome();
  const explore = screen.getByRole('link', { name: 'Explore RIFT' });
  expect(explore).toHaveAttribute('href', '/rift');
  expect(explore).not.toHaveAttribute('target');
  expect(screen.getByRole('link', { name: 'Meet the people' })).toHaveAttribute('href', '#members');
});

test('members are grouped by team (h3) with each person as an h4', () => {
  renderHome();
  const section = document.getElementById('members')!;
  expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
    'Founders',
    'Development',
    'Research',
    'Design and communications',
  ]);
  expect(within(section).getAllByRole('heading', { level: 4 })).toHaveLength(9);
  expect(section.textContent).not.toMatch(/\bcommits\b|\bowner\b|\bactive\b/i);
});

test('only the current epoch is expanded at first', () => {
  renderHome();
  const toggles = within(document.getElementById('epochs')!).getAllByRole('button');
  expect(toggles.map((b) => b.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false']);
});

test('release notes are not on Home; they live on the RIFT page', () => {
  renderHome();
  expect(document.getElementById('latest')).toBeNull();
  expect(screen.queryByText('Release notes live on GitHub')).toBeNull();
});

test('ends with contribute (external) and get in touch (/contact)', () => {
  renderHome();
  expect(screen.getByRole('link', { name: 'Contribute on GitHub (opens in new tab)' })).toHaveAttribute('href', 'https://github.com/Datum-Collective');
  expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '/contact');
});

test('at most one primary action per section', () => {
  const { container } = renderHome();
  for (const region of screen.getAllByRole('region')) {
    expect(region.querySelectorAll('.bg-primary-fill').length).toBeLessThanOrEqual(1);
  }
  const hero = container.querySelector('[data-hero]')!;
  expect(hero.querySelectorAll('.bg-primary-fill')).toHaveLength(1);
});

test('the products index links RIFT', () => {
  renderHome();
  const projects = screen.getByRole('region', { name: 'What we build' });
  expect(within(projects).getByRole('link', { name: 'RIFT' })).toHaveAttribute('href', '/rift');
});

test('index.html sets the page title and points at the home entry', () => {
  const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
  expect(html).toContain('<title>Datum Collective</title>');
  expect(html).toContain('src="/src/pages/home.tsx"');
  expect(html).not.toContain('fonts.googleapis');
});

test('RIFT row shows the live version tag when releases load', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify([{ tag_name: 'v0.4.0', name: 'x', html_url: 'https://github.com/x', published_at: '2026-10-12T09:00:00Z', draft: false, prerelease: false }]), { status: 200 }))));
  renderHome();
  const projects = screen.getByRole('region', { name: 'What we build' });
  expect(await within(projects).findByText('v0.4.0')).toBeInTheDocument();
});

test('the mission band carries an ASCII field in its empty side', () => {
  const { container } = renderHome();
  expect(container.querySelector('[data-mission] canvas[aria-hidden="true"]')).not.toBeNull();
});
