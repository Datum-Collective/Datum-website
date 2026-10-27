import { absolutizeSocialUrls } from './og';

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
