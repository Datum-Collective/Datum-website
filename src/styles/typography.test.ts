import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const css = readFileSync(resolve(__dirname, 'typography.css'), 'utf8');
const names = ['display', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'label', 'code'];

/** Returns the body of `@utility type-<name> { ... }`. */
const block = (name: string) => css.match(new RegExp(String.raw`@utility type-${name}\s*\{([^}]*)\}`))?.[1];

test.each(names)('defines @utility type-%s', (name) => {
  expect(block(name)).toBeDefined();
});

test('no font size below 0.75rem (12px)', () => {
  for (const [, value] of css.matchAll(/font-size:\s*([^;]+);/g)) {
    for (const [, rem] of value.matchAll(/([\d.]+)rem/g)) {
      expect(Number(rem), value).toBeGreaterThanOrEqual(0.75);
    }
  }
});

test('uppercase is used only by type-label', () => {
  for (const name of names) {
    expect(block(name)?.includes('uppercase') ?? false, name).toBe(name === 'label');
  }
});

test('only weights 400 and 500', () => {
  for (const [, weight] of css.matchAll(/font-weight:\s*(\d+)/g)) {
    expect(['400', '500']).toContain(weight);
  }
});

test('cursor blink ends visible, so motion-off leaves the cursor shown', () => {
  const base = readFileSync(resolve(__dirname, 'base.css'), 'utf8');
  expect(base).toMatch(/@keyframes datum-blink\s*\{[^}]*0%,\s*100%\s*\{\s*opacity:\s*1/);
  expect(base).toMatch(/\.cursor-blink\s*\{[^}]*animation:\s*datum-blink/);
});
