import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { MotionProvider } from '../../context/MotionContext';
import { setReducedMotion } from '../../test/setup';
import { AsciiCursorField } from './AsciiCursorField';

let raf: ReturnType<typeof vi.fn>;
let fillText: ReturnType<typeof vi.fn>;
let addListener: ReturnType<typeof vi.spyOn>;

/** Make `(pointer: fine)` answer `fine`; the reduce query keeps the setup's controllable mock. */
function pointer(fine: boolean) {
  const original = window.matchMedia;
  vi.spyOn(window, 'matchMedia').mockImplementation((q: string) =>
    q.includes('pointer: fine') ? ({ matches: fine, media: q, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList) : original(q),
  );
}

beforeEach(() => {
  raf = vi.fn(() => 1);
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  fillText = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    clearRect() {},
    fillText,
    setTransform() {},
    font: '',
    fillStyle: '',
    globalAlpha: 1,
    textBaseline: 'top',
  } as unknown as CanvasRenderingContext2D);
  addListener = vi.spyOn(window, 'addEventListener');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renderField = () =>
  render(
    <MotionProvider>
      <AsciiCursorField />
    </MotionProvider>,
  );

const listened = (type: string) => addListener.mock.calls.some((call: unknown[]) => call[0] === type);

test('is a decorative fixed layer that never takes pointer events', () => {
  pointer(true);
  const { container } = renderField();
  const canvas = container.querySelector('canvas')!;
  expect(canvas).toHaveAttribute('aria-hidden', 'true');
  expect(canvas).toHaveClass('fixed', 'pointer-events-none');
});

test('follows the cursor on fine-pointer devices with motion on', () => {
  pointer(true);
  renderField();
  expect(listened('pointermove')).toBe(true);
  expect(raf).toHaveBeenCalled();
});

test('touch devices get the moving field but no cursor tracking', () => {
  pointer(false);
  renderField();
  expect(listened('pointermove')).toBe(false);
});

test('motion off draws one still frame and never animates or tracks', () => {
  pointer(true);
  setReducedMotion(true);
  renderField();
  expect(fillText).toHaveBeenCalled();
  expect(raf).not.toHaveBeenCalled();
  expect(listened('pointermove')).toBe(false);
});
