import { describe, expect, it } from 'vitest';
import { shouldPlayOpening } from './shouldPlay';

const origin = 'https://datum.example';
const play = (navType: string | undefined, referrer = '', motionEnabled = true) =>
  shouldPlayOpening({ navType, referrer, origin, motionEnabled });

describe('shouldPlayOpening', () => {
  it('plays on a typed address or bookmark', () => expect(play('navigate')).toBe(true));
  it('plays on a link from another site', () => expect(play('navigate', 'https://www.google.com/')).toBe(true));
  it('plays on reload', () => expect(play('reload')).toBe(true));
  it('plays on reload even after an internal link', () => expect(play('reload', `${origin}/rift/`)).toBe(true));
  it('does not play on a link inside the site', () => expect(play('navigate', `${origin}/contact/`)).toBe(false));
  it('does not play on back or forward', () => expect(play('back_forward')).toBe(false));
  it('does not play without a timing entry', () => expect(play(undefined)).toBe(false));
  it('does not play on prerender', () => expect(play('prerender')).toBe(false));
  it('does not play with motion off, even on reload', () => expect(play('reload', '', false)).toBe(false));
  it('treats an unreadable referrer as another site', () => expect(play('navigate', 'not a url')).toBe(true));
});
