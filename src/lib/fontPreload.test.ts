import { fontPreloadTags } from './fontPreload';

test('preloads exactly the two above-the-fold fonts from this build', () => {
  const tags = fontPreloadTags([
    'assets/ibm-plex-sans-latin-500-normal-AbC.woff2',
    'assets/ibm-plex-mono-latin-400-normal-XyZ.woff2',
    'assets/ibm-plex-sans-latin-400-normal-Q.woff2',
    'assets/ibm-plex-mono-latin-500-normal-R.woff',
    'assets/index.js',
  ]);
  const hrefs = [...tags.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toEqual(['/assets/ibm-plex-sans-latin-500-normal-AbC.woff2', '/assets/ibm-plex-mono-latin-400-normal-XyZ.woff2']);
  expect(tags).toContain('rel="preload" as="font" type="font/woff2" crossorigin');
});

test('returns nothing when the fonts are absent', () => {
  expect(fontPreloadTags([])).toBe('');
});
