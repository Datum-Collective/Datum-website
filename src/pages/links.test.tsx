import { cleanup, render } from '@testing-library/react';
import { vi } from 'vitest';
import React from 'react';
import { MotionProvider } from '../context/MotionContext';
import { HomePage } from './HomePage';
import { RiftPage } from './RiftPage';
import { CollectivePage } from './CollectivePage';
import { NotFoundPage } from './NotFoundPage';
import { ContactPage } from './ContactPage';

const PAGES: Record<string, React.FC> = {
  '/': HomePage,
  '/rift': RiftPage,
  '/collective': CollectivePage,
  '/contact': ContactPage,
  '/404': NotFoundPage,
};

/** Text a screen reader would use for a link: aria-labelledby targets if set, else its content. */
function nameOf(a: HTMLAnchorElement): string {
  const ids = a.getAttribute('aria-labelledby');
  if (ids) return ids.split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
  return a.textContent ?? '';
}

/** Renders a page and returns its links and element ids. */
function scan(Page: React.FC) {
  render(
    <MotionProvider>
      <Page />
    </MotionProvider>,
  );
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')];
  const ids = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
  const mainText = document.querySelector('main')?.textContent ?? '';
  return { links, ids, mainText };
}

beforeEach(() => vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline')))));
afterEach(() => vi.unstubAllGlobals());

const homeIds = (() => {
  // Evaluated lazily inside tests so the fetch stub is in place.
  let ids: Set<string> | null = null;
  return () => {
    if (!ids) {
      vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))));
      ids = scan(HomePage).ids;
      cleanup();
    }
    return ids;
  };
})();

describe.each(Object.entries(PAGES))('links on %s', (_path, Page) => {
  test('internal links go only to known pages or existing anchors', () => {
    const home = homeIds();
    const { links, ids } = scan(Page);
    for (const a of links) {
      const href = a.getAttribute('href')!;
      if (/^https?:\/\//.test(href)) continue;
      if (href.startsWith('/#')) expect(home.has(href.slice(2)), `${href} missing on Home`).toBe(true);
      else if (href.startsWith('#')) expect(ids.has(href.slice(1)), `${href} missing on this page`).toBe(true);
      else expect(['/', '/rift', '/collective', '/contact'], `unknown page ${href}`).toContain(href);
    }
  });

  test('external links open in a new tab, say so, and internal links never do', () => {
    const { links } = scan(Page);
    for (const a of links) {
      const external = /^https?:\/\//.test(a.getAttribute('href')!);
      if (external) {
        expect(a.getAttribute('target')).toBe('_blank');
        expect(a.getAttribute('rel')).toContain('noreferrer');
        expect(nameOf(a)).toContain('(opens in new tab)');
      } else {
        expect(a.hasAttribute('target')).toBe(false);
      }
    }
  });

  test('no invented metrics or statuses', () => {
    const { mainText } = scan(Page);
    expect(mainText).not.toMatch(/stars|All operational|commits:/i);
  });
});
