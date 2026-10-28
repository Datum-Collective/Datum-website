import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const read = (f: string) => readFileSync(resolve(root, f), 'utf8');
const pkg = JSON.parse(read('package.json'));

test('package is named datum-website and has no stale scripts', () => {
  expect(pkg.name).toBe('datum-website');
  expect(pkg.scripts.clean).toBeUndefined();
});

test.each(['@google/genai', 'express', 'dotenv', 'motion', '@types/express'])('no unused dependency %s', (dep) => {
  expect(pkg.dependencies?.[dep]).toBeUndefined();
  expect(pkg.devDependencies?.[dep]).toBeUndefined();
});

test('no AI Studio leftovers', () => {
  expect(read('vite.config.ts')).not.toContain('DISABLE_HMR');
  expect(read('.gitignore')).not.toContain('.env.example');
  expect(existsSync(resolve(root, 'metadata.json'))).toBe(false);
  expect(existsSync(resolve(root, '.env.example'))).toBe(false);
});
