import type { LogoGlyph } from '../logoGlyphs';

/** The opening's timeline, in seconds from its first frame. */
export const T = {
  appear: 0.5,
  appearDur: 0.4,
  settleFrom: 1.3,
  settleTo: 2.6,
  flash: 0.18,
  glint: 3.1,
  part: 3.6,
  partDur: 0.9,
  end: 3.6 + 0.9,
} as const;

/** What a reel shows while it spins. */
export const REEL = '0123456789#%*+=';

const NAME = 'DATUM';
const FAST = 48; // reel ticks per second at full spin
const SLOW = 8; // ticks per second at the moment a reel stops
const SLOWDOWN = 0.9; // seconds a reel spends slowing down
const JITTER = 0.25; // most a reel's stop drifts from its row's

export type GlyphState = 'hidden' | 'spinning' | 'flash' | 'settled';

/** Deterministic noise in [0, 1). */
export const hash = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** The logo row a glyph sits on, 0 at the apex. */
export const rowOf = (g: LogoGlyph): number => Math.round((g.y - 22) / 5);

/** When each glyph's reel stops: row by row from the tip, with a little jitter, all inside [settleFrom, settleTo]. */
export function settleTimes(glyphs: LogoGlyph[]): number[] {
  const rows = glyphs.map(rowOf);
  const last = Math.max(1, ...rows);
  const seen = new Map<number, number>();
  return rows.map((r) => {
    const k = seen.get(r) ?? 0;
    seen.set(r, k + 1);
    return T.settleFrom + (r / last) * (T.settleTo - T.settleFrom - JITTER) + hash(r, k) * JITTER;
  });
}

/**
 * How many reel ticks have passed by time t for a reel that stops at `stop`:
 * FAST per second, easing linearly down to SLOW over the last SLOWDOWN seconds. Always increasing.
 */
export function reelPhase(t: number, stop: number): number {
  const slowFrom = stop - SLOWDOWN;
  if (t <= slowFrom) return FAST * t;
  const u = Math.min(t, stop) - slowFrom;
  return FAST * slowFrom + SLOW * u + ((FAST - SLOW) / SLOWDOWN) * (SLOWDOWN * u - (u * u) / 2);
}

const reelChar = (t: number, stop: number, seed: number) =>
  REEL[Math.floor(hash(seed, Math.floor(reelPhase(t, stop))) * REEL.length)];

/** What one logo glyph shows at time t. */
export function glyphAt(t: number, glyph: LogoGlyph, settle: number, seed: number): { ch: string; state: GlyphState } {
  if (t >= settle) return { ch: glyph.ch, state: t < settle + T.flash ? 'flash' : 'settled' };
  return { ch: reelChar(t, settle, seed), state: t < T.appear ? 'hidden' : 'spinning' };
}

/** How visible the spinning logo is, 0 to 1. */
export const appearAt = (t: number): number => clamp01((t - T.appear) / T.appearDur);

/** When each letter of the name stops: left to right, evenly across the logo's settle window, M with the logo's base. */
const NAME_STOPS = [...NAME].map((_, i) => T.settleFrom + ((i + 1) / NAME.length) * (T.settleTo - T.settleFrom));

/** The name under the logo: five reels that spin with the logo from its first appearance and stop left to right on DATUM. */
export function nameAt(t: number): { ch: string; state: GlyphState }[] {
  return [...NAME].map((letter, i) => {
    const stop = NAME_STOPS[i];
    if (t >= stop) return { ch: letter, state: t < stop + T.flash ? 'flash' : 'settled' };
    return { ch: reelChar(t, stop, 1000 + i), state: t < T.appear ? 'hidden' : 'spinning' };
  });
}

/** How far the sea has parted, 0 to 1, eased. */
export function partAt(t: number): number {
  const v = clamp01((t - T.part) / T.partDur);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
}

/** Whether the amber glint is on a logo row at time t. It runs tip to base between glint and part. */
export function glintAt(t: number, row: number): boolean {
  if (t < T.glint || t >= T.part) return false;
  const front = ((t - T.glint) / (T.part - T.glint)) * 15 - 0.5;
  return Math.abs(front - row) < 0.9;
}
