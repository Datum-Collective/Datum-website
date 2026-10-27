import { render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { ReleaseList } from './ReleaseList';

const release = {
  tag_name: 'v0.4.0',
  name: 'Verification loop',
  html_url: 'https://github.com/Datum-Collective/RIFT-coding-agent/releases/tag/v0.4.0',
  published_at: '2026-10-12T09:00:00Z',
  draft: false,
  prerelease: false,
};

afterEach(() => vi.unstubAllGlobals());

test('shows skeleton rows while loading', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const { container } = render(<ReleaseList limit={3} />);
  expect(screen.getByText('Loading releases')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-skeleton]')).toHaveLength(3);
});

test('renders rows as external links with version, name and date', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify([release]), { status: 200 }))));
  render(<ReleaseList limit={3} />);
  const row = await screen.findByRole('link', { name: /v0\.4\.0.*Verification loop.*12 Oct 2026.*opens in new tab/ });
  expect(row).toHaveAttribute('href', release.html_url);
  expect(row).toHaveAttribute('target', '_blank');
});

test('"See all releases" points at the releases page', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify([release]), { status: 200 }))));
  render(<ReleaseList limit={3} />);
  const all = await screen.findByRole('link', { name: /See all releases/ });
  expect(all).toHaveAttribute('href', 'https://github.com/Datum-Collective/RIFT-coding-agent/releases');
});

test('on error shows only the GitHub fallback and no version text', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))));
  const { container } = render(<ReleaseList limit={3} />);
  const fallback = await screen.findByRole('link', { name: /Release notes live on GitHub/ });
  expect(fallback).toHaveAttribute('href', 'https://github.com/Datum-Collective/RIFT-coding-agent/releases');
  expect(container.textContent).not.toMatch(/v\d/);
  expect(within(container).getAllByRole('link')).toHaveLength(1);
});

test('reserves the same height in loading, ready and error states (nothing jumps)', async () => {
  const heights: string[] = [];
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const a = render(<ReleaseList limit={3} />);
  heights.push((a.container.firstElementChild as HTMLElement).style.minHeight);
  a.unmount();
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify([release]), { status: 200 }))));
  const b = render(<ReleaseList limit={3} />);
  await screen.findByRole('link', { name: /See all releases/ });
  heights.push((b.container.firstElementChild as HTMLElement).style.minHeight);
  b.unmount();
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))));
  const c = render(<ReleaseList limit={3} />);
  await screen.findByRole('link', { name: /Release notes live on GitHub/ });
  heights.push((c.container.firstElementChild as HTMLElement).style.minHeight);
  expect(heights[0]).not.toBe('');
  expect(new Set(heights).size).toBe(1);
});
