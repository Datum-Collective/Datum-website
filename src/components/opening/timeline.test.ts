import { describe, expect, it } from 'vitest';
import { LOGO_GLYPHS } from '../logoGlyphs';
import { REEL, T, glintAt, glyphAt, nameAt, partAt, reelPhase, rowOf, settleTimes } from './timeline';

const settle = settleTimes(LOGO_GLYPHS);

describe('opening timeline', () => {
  it('every glyph lands on its real character after settleTo', () => {
    LOGO_GLYPHS.forEach((g, i) => {
      const s = glyphAt(T.settleTo + 0.2, g, settle[i], i);
      expect(s.ch).toBe(g.ch);
      expect(s.state).toBe('settled');
    });
  });

  it('reels show only reel characters while spinning', () => {
    for (let t = T.appear; t < T.settleFrom; t += 0.013) {
      LOGO_GLYPHS.forEach((g, i) => {
        const s = glyphAt(t, g, settle[i], i);
        expect(s.state).toBe('spinning');
        expect(REEL).toContain(s.ch);
      });
    }
  });

  it('reels actually change while spinning', () => {
    const seen = new Set<string>();
    for (let t = T.appear; t < T.settleFrom; t += 0.02) seen.add(glyphAt(t, LOGO_GLYPHS[0], settle[0], 0).ch);
    expect(seen.size).toBeGreaterThan(5);
  });

  it('reels slow down before they stop', () => {
    const s = settle[0];
    const early = reelPhase(s - 1.0, s) - reelPhase(s - 1.1, s);
    const late = reelPhase(s, s) - reelPhase(s - 0.1, s);
    expect(early).toBeCloseTo(4.8, 5);
    expect(late).toBeLessThan(1.5);
    for (let t = T.appear; t < s; t += 0.01) expect(reelPhase(t + 0.01, s)).toBeGreaterThan(reelPhase(t, s));
  });

  it('glyphs are hidden before appear', () => {
    LOGO_GLYPHS.forEach((g, i) => expect(glyphAt(T.appear - 0.01, g, settle[i], i).state).toBe('hidden'));
  });

  it('the tip settles before the base', () => {
    const tip = settle[0];
    const base = LOGO_GLYPHS.map((g, i) => (rowOf(g) === 13 ? settle[i] : -1)).filter((s) => s >= 0);
    expect(base.length).toBe(4);
    base.forEach((s) => expect(s).toBeGreaterThan(tip));
    expect(rowOf(LOGO_GLYPHS[0])).toBe(0);
  });

  it('settle times are deterministic and inside the window', () => {
    expect(settleTimes(LOGO_GLYPHS)).toEqual(settle);
    expect(settle).toHaveLength(112);
    settle.forEach((s) => {
      expect(s).toBeGreaterThanOrEqual(T.settleFrom);
      expect(s).toBeLessThanOrEqual(T.settleTo);
    });
  });

  it('a glyph flashes for 0.18 s after landing', () => {
    const g = LOGO_GLYPHS[5];
    const s = settle[5];
    expect(glyphAt(s - 0.001, g, s, 5).state).toBe('spinning');
    expect(glyphAt(s, g, s, 5)).toEqual({ ch: g.ch, state: 'flash' });
    expect(glyphAt(s + 0.17, g, s, 5).state).toBe('flash');
    expect(glyphAt(s + 0.19, g, s, 5)).toEqual({ ch: g.ch, state: 'settled' });
  });

  const word = (t: number) => nameAt(t).map((l) => l.ch).join('');

  it('the name spins with the logo: hidden before appear, five spinning reels from appear on', () => {
    expect(nameAt(T.appear - 0.01).every((l) => l.state === 'hidden')).toBe(true);
    const spinning = nameAt(T.appear + 0.05);
    expect(spinning).toHaveLength(5);
    expect(spinning.every((l) => l.state === 'spinning')).toBe(true);
  });

  it('the name lands letter by letter, left to right, inside the logo settle window', () => {
    expect(nameAt(T.settleFrom - 0.01).every((l) => l.state === 'spinning')).toBe(true);
    const mid = nameAt((T.settleFrom + T.settleTo) / 2);
    expect(mid.slice(0, 2).map((l) => l.ch).join('')).toBe('DA');
    expect(mid.slice(3).some((l) => l.state === 'spinning')).toBe(true);
    expect(word(T.settleTo)).toBe('DATUM');
    expect(word(T.end)).toBe('DATUM');
  });

  it('each letter flashes for 0.18 s as it lands, like the logo', () => {
    const last = nameAt(T.settleTo)[4];
    expect(last).toEqual({ ch: 'M', state: 'flash' });
    expect(nameAt(T.settleTo + T.flash + 0.01)[4]).toEqual({ ch: 'M', state: 'settled' });
  });

  it('partAt is 0 before part and 1 at end', () => {
    expect(T.end).toBeCloseTo(4.5, 10);
    expect(partAt(T.part - 0.01)).toBe(0);
    expect(partAt(T.part)).toBe(0);
    const mid = partAt(T.part + T.partDur / 2);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    expect(partAt(T.end)).toBe(1);
    expect(partAt(T.end + 5)).toBe(1);
  });

  it('the glint runs down the logo between glint and part', () => {
    expect(glintAt(T.glint - 0.01, 0)).toBe(false);
    expect(glintAt(T.glint + 0.01, 0)).toBe(true);
    expect(glintAt(T.glint + 0.01, 13)).toBe(false);
    const lastRowLit = Array.from({ length: 60 }, (_, k) => T.glint + (k / 60) * (T.part - T.glint)).some((t) => glintAt(t, 13));
    expect(lastRowLit).toBe(true);
    for (let r = 0; r < 14; r++) expect(glintAt(T.part, r)).toBe(false);
  });
});
