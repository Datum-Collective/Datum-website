import { render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';
import { MotionProvider } from '../context/MotionContext';
import { RiftPage } from './RiftPage';
import { INSTALL_UNIX, INSTALL_WINDOWS } from '../content/site';

const release = {
  tag_name: 'v0.4.0',
  name: 'Verification loop',
  html_url: 'https://github.com/Datum-Collective/RIFT-coding-agent/releases/tag/v0.4.0',
  published_at: '2026-10-12T09:00:00Z',
  draft: false,
  prerelease: false,
};

afterEach(() => vi.unstubAllGlobals());

const renderRift = () =>
  render(
    <MotionProvider>
      <RiftPage />
    </MotionProvider>,
  );
const offline = () => vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))));

test('nav marks RIFT as the current page and the h1 matches', () => {
  offline();
  renderRift();
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  expect(within(desktop).getByRole('link', { name: 'RIFT' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('RIFT');
});

test('sections exist with shareable ids', () => {
  offline();
  renderRift();
  for (const id of ['how-it-works', 'different', 'install', 'releases'])
    expect(document.getElementById(id)?.tagName).toBe('SECTION');
});

test('install shows both platform commands exactly', () => {
  offline();
  renderRift();
  const install = document.getElementById('install')!;
  expect(within(install).getByText(INSTALL_UNIX)).toBeInTheDocument();
  expect(within(install).getByText(INSTALL_WINDOWS)).toBeInTheDocument();
});

test('no version tag in the intro when releases cannot be fetched', async () => {
  offline();
  const { container } = renderRift();
  await screen.findAllByRole('link', { name: /Release notes live on GitHub/ });
  expect(container.querySelector('[data-intro]')!.textContent).not.toMatch(/v\d/);
});

test('version tag appears when releases load', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify([release]), { status: 200 }))));
  const { container } = renderRift();
  await within(container.querySelector('[data-intro]') as HTMLElement).findByText('v0.4.0');
});

test('ends with the install action and a link to the collective', () => {
  offline();
  renderRift();
  expect(screen.getByRole('button', { name: 'Copy install command' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Meet the people behind RIFT' })).toHaveAttribute('href', '/collective');
});

test('rift/index.html has the right title and entry', () => {
  const html = readFileSync(resolve(__dirname, '../../rift/index.html'), 'utf8');
  expect(html).toContain('<title>RIFT · Datum Collective</title>');
  expect(html).toContain('src="/src/pages/rift.tsx"');
});

test('restores the poster strip, tagline and pixel banner', () => {
  offline();
  renderRift();
  expect(screen.getByText('Open source by engineers, for engineers')).toBeInTheDocument();
  expect(screen.getByText(/A coding agent that verifies its work\./)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'RIFT pixel banner' })).toHaveAttribute('src', '/rift-banner.svg');
});

test('how it works shows the four original outcome steps, each with ASCII art', () => {
  offline();
  renderRift();
  const section = document.getElementById('how-it-works')!;
  for (const title of ['Builds real changes', 'Tests and validates', 'Fixes issues and improves', 'Production-ready output'])
    expect(within(section).getByRole('heading', { name: title })).toBeInTheDocument();
  expect(section.querySelectorAll('pre[aria-hidden="true"]')).toHaveLength(4);
});

test('why RIFT lists all five features including the browser console intercept', () => {
  offline();
  renderRift();
  const section = document.getElementById('different')!;
  for (const title of ['Runs actual tests', 'Git diff validation', 'Live console intercept', 'Any model', 'Open and auditable'])
    expect(within(section).getByRole('heading', { name: title })).toBeInTheDocument();
  expect(within(section).getByText('[03 // Browser drive]')).toBeInTheDocument();
});

test('install notes the requirements per platform', () => {
  offline();
  renderRift();
  expect(within(document.getElementById('install')!).getByText(/Requires curl and bash/)).toBeInTheDocument();
});

test('the banner reserves its space with explicit dimensions', () => {
  offline();
  renderRift();
  const banner = screen.getByRole('img', { name: 'RIFT pixel banner' });
  expect(banner).toHaveAttribute('width', '576');
  expect(banner).toHaveAttribute('height', '192');
});
