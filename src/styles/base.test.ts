import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('anchor jumps and focus scrolling clear the 56px sticky header (WCAG 2.4.11)', () => {
  const css = readFileSync(resolve(__dirname, 'base.css'), 'utf8');
  expect(css).toMatch(/html\s*\{[^}]*scroll-padding-top:\s*4rem/);
});
