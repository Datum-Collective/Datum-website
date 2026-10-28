import { useEffect, useState } from 'react';

export interface Release {
  tag: string;
  name: string;
  url: string;
  publishedAt: string;
}

export type ReleasesState = { status: 'loading' } | { status: 'ready'; releases: Release[] } | { status: 'error' };

const ENDPOINT = 'https://api.github.com/repos/Datum-Collective/RIFT-coding-agent/releases?per_page=5';
const CACHE_KEY = 'datum_releases_v1';
const CACHE_MS = 60 * 60 * 1000;

interface ApiRelease {
  tag_name: string;
  name: string | null;
  html_url: string;
  published_at: string;
  draft: boolean;
  prerelease: boolean;
}

const isValidDate = (iso: unknown) => typeof iso === 'string' && !Number.isNaN(Date.parse(iso));

/** Guards against corrupted or hand-edited cache entries, which would otherwise crash date formatting. */
function isRelease(r: unknown): r is Release {
  const x = r as Release;
  return !!x && typeof x.tag === 'string' && typeof x.name === 'string' && typeof x.url === 'string' && isValidDate(x.publishedAt);
}

function readCache(): Release[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, releases } = JSON.parse(raw);
    const fresh = typeof at === 'number' && Date.now() - at < CACHE_MS;
    return fresh && Array.isArray(releases) && releases.every(isRelease) ? releases : null;
  } catch {
    return null;
  }
}

function writeCache(releases: Release[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), releases }));
  } catch {
    // Storage unavailable: the next visit simply fetches again.
  }
}

/** Latest published RIFT releases, newest first. Throws on rate limits and network errors; callers show the GitHub fallback. */
export async function fetchReleases(limit: number): Promise<Release[]> {
  const cached = readCache();
  if (cached) return cached.slice(0, limit);

  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub releases request failed: ${res.status}`);
  const data: ApiRelease[] = await res.json();
  const releases = data
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => ({ tag: r.tag_name, name: r.name || r.tag_name, url: r.html_url, publishedAt: r.published_at }));
  writeCache(releases);
  return releases.slice(0, limit);
}

export function useReleases(limit: number): ReleasesState {
  const [state, setState] = useState<ReleasesState>({ status: 'loading' });
  useEffect(() => {
    let live = true;
    fetchReleases(limit).then(
      (releases) => live && setState({ status: 'ready', releases }),
      () => live && setState({ status: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [limit]);
  return state;
}

/** The newest release tag, or null while loading or when GitHub can't be reached. */
export function useLatestVersion(): string | null {
  const state = useReleases(1);
  return state.status === 'ready' ? (state.releases[0]?.tag ?? null) : null;
}

export function formatReleaseDate(iso: string): string {
  if (!isValidDate(iso)) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  );
}
