import { vi } from 'vitest';
import { fetchReleases, formatReleaseDate } from './releases';

const api = (over: Record<string, unknown> = {}) => ({
  tag_name: 'v0.4.0',
  name: 'Verification loop',
  html_url: 'https://github.com/Datum-Collective/RIFT-coding-agent/releases/tag/v0.4.0',
  published_at: '2026-10-12T09:00:00Z',
  draft: false,
  prerelease: false,
  ...over,
});

const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('maps and limits releases, skipping drafts and prereleases', async () => {
  fetchMock.mockReturnValue(
    ok([
      api(),
      api({ tag_name: 'v0.5.0-rc', prerelease: true }),
      api({ tag_name: 'v0.3.9', draft: true }),
      api({ tag_name: 'v0.3.0', name: '' }),
      api({ tag_name: 'v0.2.0' }),
    ]),
  );
  const releases = await fetchReleases(2);
  expect(releases).toEqual([
    {
      tag: 'v0.4.0',
      name: 'Verification loop',
      url: 'https://github.com/Datum-Collective/RIFT-coding-agent/releases/tag/v0.4.0',
      publishedAt: '2026-10-12T09:00:00Z',
    },
    expect.objectContaining({ tag: 'v0.3.0', name: 'v0.3.0' }),
  ]);
  expect(fetchMock.mock.calls[0][0]).toBe(
    'https://api.github.com/repos/Datum-Collective/RIFT-coding-agent/releases?per_page=5',
  );
});

test('uses the cache within an hour and refetches after', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
  fetchMock.mockImplementation(() => ok([api()]));
  await fetchReleases(3);
  now.mockReturnValue(1_000_000 + 3_599_000);
  await fetchReleases(3);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  now.mockReturnValue(1_000_000 + 3_601_000);
  await fetchReleases(3);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('ignores unparseable and legacy cache entries', async () => {
  localStorage.setItem('datum_releases_v1', '{not json');
  localStorage.setItem('datum_github_data_cache', '{"timestamp":1,"data":{}}');
  fetchMock.mockReturnValue(ok([api()]));
  await expect(fetchReleases(1)).resolves.toHaveLength(1);
});

test('throws on a 403 rate limit', async () => {
  fetchMock.mockReturnValue(Promise.resolve(new Response('rate limited', { status: 403 })));
  await expect(fetchReleases(3)).rejects.toThrow();
});

test('throws when offline', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(fetchReleases(3)).rejects.toThrow();
});

test('formats dates as "12 Oct 2026"', () => {
  expect(formatReleaseDate('2026-10-12T09:00:00Z')).toBe('12 Oct 2026');
});

test('formatReleaseDate returns an empty string for an invalid date instead of throwing', () => {
  expect(formatReleaseDate('nope')).toBe('');
});

test('a cache entry with a malformed release is ignored and refetched', async () => {
  localStorage.setItem(
    'datum_releases_v1',
    JSON.stringify({ at: Date.now(), releases: [{ tag: 'v1', name: 'x', url: 'https://x', publishedAt: 'nope' }] }),
  );
  fetchMock.mockReturnValue(ok([api()]));
  await fetchReleases(1);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
