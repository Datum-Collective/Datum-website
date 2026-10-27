import { act, render } from '@testing-library/react';
import { vi } from 'vitest';
import { MotionProvider } from '../../context/MotionContext';
import { observers, setReducedMotion } from '../../test/setup';
import { AsciiField } from './AsciiField';

let raf: ReturnType<typeof vi.fn>;
let caf: ReturnType<typeof vi.fn>;
let fillText: ReturnType<typeof vi.fn>;

beforeEach(() => {
  raf = vi.fn(() => 1);
  caf = vi.fn();
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', caf);
  fillText = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    clearRect: () => {},
    fillText,
    setTransform: () => {},
    scale: () => {},
    font: '',
    fillStyle: '',
    textBaseline: 'top',
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 200,
    height: 96,
  } as DOMRect);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renderField = () =>
  render(
    <MotionProvider>
      <AsciiField />
    </MotionProvider>,
  );

test('motion off: draws once and never requests a frame', () => {
  setReducedMotion(true);
  renderField();
  expect(fillText).toHaveBeenCalled();
  expect(raf).not.toHaveBeenCalled();
});

test('motion on: requests frames', () => {
  renderField();
  expect(raf).toHaveBeenCalled();
});

test('stops requesting frames when the observer reports not intersecting', () => {
  const { container } = renderField();
  const canvas = container.querySelector('canvas')!;
  const tick = raf.mock.calls.at(-1)![0] as FrameRequestCallback;
  const io = observers.find((o) => o.elements.has(canvas))!;
  act(() => io.trigger([{ target: canvas, isIntersecting: false }]));
  expect(caf).toHaveBeenCalled();
  raf.mockClear();
  // A frame callback already in flight must not reschedule while out of view.
  tick(1000);
  expect(raf).not.toHaveBeenCalled();
});

test('cancels the frame on unmount', () => {
  const { unmount } = renderField();
  unmount();
  expect(caf).toHaveBeenCalled();
});

test('canvas is aria-hidden', () => {
  const { container } = renderField();
  expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
});

test('hero fade keeps the field out from behind text; default fades only the bottom', () => {
  const { container, rerender } = renderField();
  expect(container.querySelector('canvas')).not.toHaveClass('ascii-fade-hero');
  rerender(
    <MotionProvider>
      <AsciiField fade="hero" />
    </MotionProvider>,
  );
  const canvas = container.querySelector('canvas')!;
  expect(canvas).toHaveClass('ascii-fade-hero');
  expect(canvas.style.maskImage).toBe('');
});

test('home hero uses the hero fade', async () => {
  const { readFileSync } = await import('node:fs');
  const { resolve } = await import('node:path');
  expect(readFileSync(resolve(__dirname, '../../pages/HomePage.tsx'), 'utf8')).toContain('<AsciiField fade="hero" />');
  expect(readFileSync(resolve(__dirname, '../../styles/base.css'), 'utf8')).toMatch(/\.ascii-fade-hero\s*\{/);
});
