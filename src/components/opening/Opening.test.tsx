import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider, useMotion } from '../../context/MotionContext';
import { LOGO_GLYPHS } from '../logoGlyphs';
import { Opening, type FieldLoader } from './Opening';
import { T } from './timeline';

const destroy = vi.fn();
const fieldBackground = vi.fn(() => ({ supported: true, destroy }));
const loadField: FieldLoader = () => Promise.resolve({ fieldBackground } as never);

// Drive requestAnimationFrame by hand: each frame() runs the queued callbacks at the given time in seconds.
let queue: FrameRequestCallback[] = [];
const frame = (seconds: number) =>
  act(() => {
    const q = queue;
    queue = [];
    q.forEach((cb) => cb(seconds * 1000));
  });
const flushImport = () => act(async () => {});

beforeEach(() => {
  queue = [];
  destroy.mockClear();
  fieldBackground.mockClear();
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  localStorage.clear();
});
afterEach(() => vi.unstubAllGlobals());

const mount = (props: Parameters<typeof Opening>[0]) =>
  render(
    <MotionProvider>
      <p>page</p>
      <Opening loadField={loadField} {...props} />
    </MotionProvider>,
  );
const overlay = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-opening]');
const wheel = () => {
  const e = new WheelEvent('wheel', { cancelable: true, deltaY: 100 });
  window.dispatchEvent(e);
  return e;
};

describe('Opening', () => {
  it('renders nothing when play is false', () => {
    const { container } = mount({ play: false });
    expect(overlay(container)).toBeNull();
  });

  it('renders nothing when motion is off, even with play', () => {
    localStorage.setItem('datum_motion', 'off');
    const { container } = mount({ play: true });
    expect(overlay(container)).toBeNull();
  });

  it('is an aria-hidden fixed overlay holding the real logo', async () => {
    const { container } = mount({ play: true });
    const el = overlay(container)!;
    expect(el).not.toBeNull();
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.className).toContain('fixed');
    expect(el.querySelectorAll('svg text')).toHaveLength(112);
    await flushImport();
    expect(fieldBackground).toHaveBeenCalledWith(el, expect.objectContaining({ preset: 'hero', lazy: false }));
  });

  it('holds page scroll while it covers the page and lets go when done', async () => {
    const { container } = mount({ play: true });
    await flushImport();
    frame(0);
    frame(1);
    expect(wheel().defaultPrevented).toBe(true);
    frame(1 + T.partDur + 0.01);
    expect(overlay(container)).toBeNull();
    expect(wheel().defaultPrevented).toBe(false);
    expect(destroy).toHaveBeenCalled();
  });

  it('a key press skips to the parting and the overlay is gone within partDur', async () => {
    const { container } = mount({ play: true });
    await flushImport();
    frame(10);
    frame(10.6);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    });
    frame(10.61);
    expect(overlay(container)).not.toBeNull();
    frame(10.62 + T.partDur);
    expect(overlay(container)).toBeNull();
  });

  it('the logo ends on the exact LOGO_GLYPHS characters and fills', async () => {
    const { container } = mount({ play: true });
    await flushImport();
    frame(0);
    frame(T.part - 0.01);
    const texts = [...container.querySelectorAll<SVGTextElement>('[data-opening] svg text')];
    expect(texts).toHaveLength(112);
    texts.forEach((node, i) => {
      expect(node.textContent).toBe(LOGO_GLYPHS[i].ch);
      expect(node.style.fill).toBe('');
      expect(node.getAttribute('fill')).toBe(LOGO_GLYPHS[i].fill);
      expect(node.style.opacity).toBe('');
    });
    expect(container.querySelector('[data-opening-name]')!.textContent).toBe('DATUM');
  });

  it('spins the reels before they land', async () => {
    const { container } = mount({ play: true });
    await flushImport();
    frame(0);
    frame(1);
    const texts = [...container.querySelectorAll<SVGTextElement>('[data-opening] svg text')];
    const changed = texts.filter((n, i) => n.textContent !== LOGO_GLYPHS[i].ch).length;
    expect(changed).toBeGreaterThan(40);
    expect(texts[0].style.fill).not.toBe('');
    const name = container.querySelector('[data-opening-name]')!;
    expect(name.textContent).toHaveLength(5);
    expect(name.textContent).not.toBe('DATUM');
  });

  it('asciify failing to load still completes the opening without throwing', async () => {
    const { container } = render(
      <MotionProvider>
        <Opening play loadField={() => Promise.reject(new Error('offline'))} />
      </MotionProvider>,
    );
    await flushImport();
    frame(0);
    frame(2);
    expect(overlay(container)).not.toBeNull();
    frame(T.end + 0.01);
    expect(overlay(container)).toBeNull();
  });

  it('a scroll the browser makes itself (restoration, #hash) does not skip the opening', async () => {
    const { container } = mount({ play: true });
    await flushImport();
    frame(0);
    frame(0.5);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    frame(T.part - 0.1);
    expect(container.querySelector<HTMLElement>('[data-opening]')!.style.maskImage).toBe('');
    expect(wheel().defaultPrevented).toBe(true);
  });

  it('turning motion off mid-play ends it for good: turning it back on does not replay', async () => {
    let setPref: (p: 'on' | 'off') => void = () => {};
    const Switch = () => {
      setPref = useMotion().setPreference;
      return null;
    };
    const { container } = render(
      <MotionProvider>
        <Switch />
        <Opening play loadField={loadField} />
      </MotionProvider>,
    );
    await flushImport();
    frame(0);
    frame(1);
    act(() => setPref('off'));
    expect(overlay(container)).toBeNull();
    act(() => setPref('on'));
    expect(overlay(container)).toBeNull();
  });

  it('does not show the finished logo before the first frame', () => {
    const { container } = mount({ play: true });
    const logo = container.querySelector<HTMLElement>('[data-opening-logo]')!;
    expect(logo.style.visibility).toBe('hidden');
    frame(0);
    expect(logo.style.visibility).toBe('');
  });

  describe('when the GPU sea cannot draw', () => {
    const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 8 }) : () => {}) });
    beforeEach(() => {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
    });
    afterEach(() => vi.restoreAllMocks());
    const sea = (c: HTMLElement) => c.querySelector('[data-opening] canvas[data-opening-sea]');

    it('draws its own sea when the kit reports no WebGL2 or a software renderer', async () => {
      const unsupported: FieldLoader = () =>
        Promise.resolve({ fieldBackground: () => ({ supported: false, destroy }) } as never);
      const { container } = mount({ play: true, loadField: unsupported });
      await flushImport();
      frame(0);
      expect(sea(container)).not.toBeNull();
    });

    it('draws its own sea when the kit fails to load', async () => {
      const { container } = mount({ play: true, loadField: () => Promise.reject(new Error('offline')) });
      await flushImport();
      frame(0);
      expect(sea(container)).not.toBeNull();
      frame(T.end + 0.01);
      expect(overlay(container)).toBeNull();
    });

    it('draws its own sea when the kit loses its field after mounting', async () => {
      const handle = { supported: true, destroy };
      const flaky: FieldLoader = () => Promise.resolve({ fieldBackground: () => handle } as never);
      const { container } = mount({ play: true, loadField: flaky });
      await flushImport();
      frame(0);
      expect(sea(container)).toBeNull();
      handle.supported = false;
      frame(0.1);
      expect(sea(container)).not.toBeNull();
    });

    it('keeps the kit sea when it works', async () => {
      const { container } = mount({ play: true });
      await flushImport();
      frame(0);
      frame(1);
      expect(sea(container)).toBeNull();
    });
  });

  it('starts its clock on the first frame, not on mount', async () => {
    const { container } = mount({ play: true });
    await flushImport();
    frame(100);
    frame(100 + T.end - 0.1);
    expect(overlay(container)).not.toBeNull();
    frame(100 + T.end + 0.01);
    expect(overlay(container)).toBeNull();
  });
});
