import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const ENTRIES = ['index.html', 'rift/index.html', 'collective/index.html', 'contact/index.html', '404.html', 'system.html'];

test.each(ENTRIES)('%s carries theme colour, touch icon and manifest', (file) => {
  const html = readFileSync(resolve(root, file), 'utf8');
  expect(html).toContain('<meta name="theme-color" content="#080808" />');
  expect(html).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
  expect(html).toContain('<link rel="manifest" href="/site.webmanifest" />');
});

test.each(['404.html', 'system.html'])('%s is kept out of search engines', (file) => {
  expect(readFileSync(resolve(root, file), 'utf8')).toContain('noindex');
});
