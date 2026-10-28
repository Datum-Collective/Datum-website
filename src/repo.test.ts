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

test.each(['rift', 'collective', 'contact'])('Netlify serves /%s directly (forced 200 rewrite, no trailing-slash redirect)', (page) => {
  const toml = read('netlify.toml').replace(/\r\n/g, '\n');
  const block = new RegExp(
    String.raw`\[\[redirects\]\]\n  from = "/${page}"\n  to = "/${page}/index\.html"\n  status = 200\n  force = true`,
  );
  expect(toml).toMatch(block);
});

test('the web manifest is served with its proper content type', () => {
  const toml = read('netlify.toml').replace(/\r\n/g, '\n');
  expect(toml).toMatch(/\[\[headers\]\]\n  for = "\/site\.webmanifest"\n  \[headers\.values\]\n    Content-Type = "application\/manifest\+json"/);
});
