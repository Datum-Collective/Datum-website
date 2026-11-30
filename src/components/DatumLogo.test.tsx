import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DatumLogo } from './DatumLogo';
import { LOGO_GLYPHS } from './logoGlyphs';

describe('DatumLogo', () => {
  it('renders the 112 glyphs from LOGO_GLYPHS in order', () => {
    const { container } = render(<DatumLogo />);
    const texts = [...container.querySelectorAll('text')];
    expect(LOGO_GLYPHS).toHaveLength(112);
    expect(texts).toHaveLength(112);
    texts.forEach((node, i) => {
      const g = LOGO_GLYPHS[i];
      expect(node.textContent).toBe(g.ch);
      expect(node.getAttribute('fill')).toBe(g.fill);
      expect(Number(node.getAttribute('x'))).toBe(g.x);
      expect(Number(node.getAttribute('y'))).toBe(g.y);
    });
  });

  it('two logos on one page use different filter ids', () => {
    const { container } = render(
      <>
        <DatumLogo />
        <DatumLogo />
      </>,
    );
    const ids = [...container.querySelectorAll('filter')].map((f) => f.id);
    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
    const refs = [...container.querySelectorAll('svg > g[filter]')].map((g) => g.getAttribute('filter'));
    expect(refs).toEqual(ids.map((id) => `url(#${id})`));
  });
});
