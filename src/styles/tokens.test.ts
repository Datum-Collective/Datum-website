import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { contrastRatio, readTokens } from '../lib/contrast';

const tokens = readTokens(readFileSync(resolve(__dirname, 'tokens.css'), 'utf8'));
const color = (name: string) => {
  const value = tokens[`--color-${name}`];
  if (!value) throw new Error(`Missing token --color-${name}`);
  return value;
};

const surfaces = ['bg', 'surface-1', 'surface-2'];
const rules: [string[], string[], number][] = [
  [['text-primary', 'text-secondary', 'text-muted', 'accent', 'success', 'danger'], surfaces, 4.5],
  [['border-control'], surfaces, 3],
  [['on-primary'], ['primary-fill'], 4.5],
];

describe.each(rules)('contrast %j on %j', (foregrounds, backgrounds, min) => {
  for (const fg of foregrounds) {
    for (const bg of backgrounds) {
      test(`${fg} on ${bg} is at least ${min}:1`, () => {
        const ratio = contrastRatio(color(fg), color(bg));
        expect(ratio, `${fg} on ${bg} measured ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
      });
    }
  }
});
