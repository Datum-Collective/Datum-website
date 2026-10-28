import { legacyHashTarget } from './legacyHash';

test.each([
  ['#about', '/collective#principles'],
  ['#members', '/collective#members'],
  ['#epochs', '/collective#epochs'],
  ['#contact', '/contact'],
])('old one-page anchor %s forwards to %s', (hash, target) => {
  expect(legacyHashTarget(hash)).toBe(target);
});

test.each(['#latest', '#projects', '#people', '', '#', '#MEMBERS'])('leaves %j alone', (hash) => {
  expect(legacyHashTarget(hash)).toBeNull();
});
