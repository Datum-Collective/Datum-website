import { vi } from 'vitest';
import { scrollToHash } from './scrollToHash';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

test('scrolls the element named by the hash into view', () => {
  document.body.innerHTML = '<section id="install"></section>';
  const el = document.getElementById('install')!;
  el.scrollIntoView = vi.fn();
  expect(scrollToHash('#install')).toBe(true);
  expect(el.scrollIntoView).toHaveBeenCalled();
});

test('decodes encoded ids and ignores missing or empty hashes', () => {
  document.body.innerHTML = '<section id="how it"></section>';
  const el = document.getElementById('how it')!;
  el.scrollIntoView = vi.fn();
  expect(scrollToHash('#how%20it')).toBe(true);
  expect(scrollToHash('#missing')).toBe(false);
  expect(scrollToHash('')).toBe(false);
  expect(scrollToHash('#%E0%A4%A')).toBe(false);
});
