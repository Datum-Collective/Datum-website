import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';

// Builds the real site with a site URL, the way Netlify does, and checks what actually ships.
const outDir = mkdtempSync(join(tmpdir(), 'datum-build-'));
const ORIGIN = 'https://datum.example';
const read = (f: string) => readFileSync(join(outDir, f), 'utf8');

beforeAll(async () => {
  const previous = process.env.URL;
  process.env.URL = ORIGIN;
  try {
    await build({ root: resolve(__dirname, '..'), logLevel: 'silent', build: { outDir, emptyOutDir: true } });
  } finally {
    if (previous === undefined) delete process.env.URL;
    else process.env.URL = previous;
  }
}, 120_000);
afterAll(() => rmSync(outDir, { recursive: true, force: true }));

test('ships a sitemap with the four public pages and a robots file pointing at it', () => {
  const locs = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toEqual([`${ORIGIN}/`, `${ORIGIN}/rift`, `${ORIGIN}/collective`, `${ORIGIN}/contact`]);
  expect(read('robots.txt')).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
});

test.each([
  ['index.html', '/'],
  ['rift/index.html', '/rift'],
  ['collective/index.html', '/collective'],
  ['contact/index.html', '/contact'],
])('%s has its canonical, og:url and absolute share image', (file, path) => {
  const html = read(file);
  expect(html).toContain(`<link rel="canonical" href="${ORIGIN}${path}" />`);
  expect(html).toContain(`<meta property="og:url" content="${ORIGIN}${path}" />`);
  expect(html).not.toContain('content="/og/');
});

test.each(['404.html', 'system.html'])('%s claims no canonical URL', (file) => {
  expect(read(file)).not.toContain('rel="canonical"');
});

test('every font preload points at a file that exists in this build', () => {
  const hrefs = [...read('index.html').matchAll(/rel="preload" as="font"[^>]*href="\/([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toHaveLength(2);
  for (const href of hrefs) expect(existsSync(join(outDir, href))).toBe(true);
});
