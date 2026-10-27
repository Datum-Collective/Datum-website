import { contrastRatio, readTokens } from './contrast';

test('matches known WCAG ratios', () => {
  expect(contrastRatio('#e8e6df', '#080808')).toBeCloseTo(16.04, 2);
  expect(contrastRatio('#080808', '#f2f0ea')).toBeCloseTo(17.57, 2);
});

test('argument order does not matter', () => {
  expect(contrastRatio('#080808', '#8a8a85')).toBe(contrastRatio('#8a8a85', '#080808'));
});

test('readTokens maps custom properties to raw values', () => {
  expect(readTokens('@theme { --color-bg: #080808; --font-sans: "A", sans-serif; }')).toEqual({
    '--color-bg': '#080808',
    '--font-sans': '"A", sans-serif',
  });
});
