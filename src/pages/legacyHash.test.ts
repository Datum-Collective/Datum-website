import { legacyHashTarget } from './legacyHash';

test.each([
  ['#contact', '/contact'],
  ['#principles', '/#about'],
])('old one-page anchor %s forwards to %s', (hash, target) => {
  expect(legacyHashTarget(hash)).toBe(target);
});

test.each(['#about', '#members', '#epochs', '#projects', '', '#', '#MEMBERS'])('leaves %j alone', (hash) => {
  expect(legacyHashTarget(hash)).toBeNull();
});
