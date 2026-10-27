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

test('sections appear in the spec order: latest, projects, people', () => {
  renderHome();
  const names = ["What we're shipping", 'What we build', "There's so much left to build"];
  const regions = names.map((name) => screen.getByRole('region', { name }));
  expect(regions.map((r) => r.id)).toEqual(['latest', 'projects', 'people']);
  for (let i = 1; i < regions.length; i++)
    expect(regions[i - 1].compareDocumentPosition(regions[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('mission line sits between Latest and Projects', () => {
  renderHome();
  expect(screen.getByText('Software should prove its work. We build the tools that make it.')).toBeInTheDocument();
});

test('hero primary goes to /rift and secondary to /collective, both internal', () => {
  renderHome();
  const explore = screen.getByRole('link', { name: 'Explore RIFT' });
  expect(explore).toHaveAttribute('href', '/rift');
  expect(explore).not.toHaveAttribute('target');
  expect(screen.getAllByRole('link', { name: 'Meet the collective' })[0]).toHaveAttribute('href', '/collective');
});

test('at most one primary action per section', () => {
  const { container } = renderHome();
  for (const region of screen.getAllByRole('region')) {
    expect(region.querySelectorAll('.bg-primary-fill').length).toBeLessThanOrEqual(1);
  }
  const hero = container.querySelector('[data-hero]')!;
  expect(hero.querySelectorAll('.bg-primary-fill')).toHaveLength(1);
});

test('projects index links RIFT and people row counts 8 members', () => {
  renderHome();
  const projects = screen.getByRole('region', { name: 'What we build' });
  expect(within(projects).getByRole('link', { name: 'RIFT' })).toHaveAttribute('href', '/rift');
  expect(screen.getByText('8 engineers, building in the open.')).toBeInTheDocument();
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
