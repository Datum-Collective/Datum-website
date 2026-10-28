import { PUBLIC_PAGES, absolutizeSocialUrls, buildRobots, buildSitemap } from './seo';

test('makes og/twitter image URLs absolute and adds og:url when a site URL is known', () => {
  const html = '<head><meta property="og:image" content="/og/rift.png" />\n<meta name="twitter:image" content="/og/rift.png" /></head>';
  const out = absolutizeSocialUrls(html, 'https://datum.example', '/rift');
  expect(out).toContain('content="https://datum.example/og/rift.png"');
  expect(out).not.toContain('content="/og/');
  expect(out).toContain('<meta property="og:url" content="https://datum.example/rift" />');
});

test('leaves HTML untouched without a site URL', () => {
  const html = '<meta property="og:image" content="/og/home.png" />';
  expect(absolutizeSocialUrls(html, undefined, '/')).toBe(html);
});

test('canonical link is added for the page when a site URL is known', () => {
  const html = '<head><meta property="og:image" content="/og/rift.png" /></head>';
  expect(absolutizeSocialUrls(html, 'https://x.app', '/rift')).toContain('<link rel="canonical" href="https://x.app/rift" />');
});

test('sitemap lists exactly the four public pages with absolute URLs', () => {
  const xml = buildSitemap('https://x.app', PUBLIC_PAGES);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toEqual(['https://x.app/', 'https://x.app/rift', 'https://x.app/collective', 'https://x.app/contact']);
  expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
  expect(xml).not.toContain('system');
});

test('robots blocks the style guide and only points at a sitemap when the origin is known', () => {
  const local = buildRobots(undefined);
  expect(local).toContain('User-agent: *');
  expect(local).toContain('Disallow: /system.html');
  expect(local).not.toContain('Sitemap:');
  expect(buildRobots('https://x.app/').trim().endsWith('Sitemap: https://x.app/sitemap.xml')).toBe(true);
});

test.each(['/404', '/system'])('no canonical link on non-public page %s', (path) => {
  expect(absolutizeSocialUrls('<head></head>', 'https://x.app', path)).not.toContain('rel="canonical"');
});
