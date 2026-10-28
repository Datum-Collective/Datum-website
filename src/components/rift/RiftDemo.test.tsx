import { act, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { MotionProvider } from '../../context/MotionContext';
import { observers, setReducedMotion } from '../../test/setup';
import { RiftDemo, STEP_MS } from './RiftDemo';
import { TRANSCRIPT } from './transcript';

const renderDemo = () =>
  render(
    <MotionProvider>
      <RiftDemo />
    </MotionProvider>,
  );

const visibleLines = (container: HTMLElement) => container.querySelectorAll('[data-line]:not([data-pending])').length;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('motion off shows every line immediately', () => {
  setReducedMotion(true);
  const { container } = renderDemo();
  expect(visibleLines(container)).toBe(TRANSCRIPT.length);
});

test('does not start before it is visible', () => {
  const { container } = renderDemo();
  act(() => vi.advanceTimersByTime(5000));
  expect(visibleLines(container)).toBe(0);
});

test('motion on reveals lines over time after intersecting, then offers Replay', () => {
  const { container } = renderDemo();
  const io = observers.find((o) => o.elements.size > 0)!;
  act(() => io.trigger([{ isIntersecting: true, intersectionRatio: 0.6 }]));
  act(() => vi.advanceTimersByTime(400 * 3));
  const midway = visibleLines(container);
  expect(midway).toBeGreaterThan(0);
  expect(midway).toBeLessThan(TRANSCRIPT.length);
  act(() => vi.advanceTimersByTime(400 * TRANSCRIPT.length));
  expect(visibleLines(container)).toBe(TRANSCRIPT.length);
  expect(screen.getByRole('button', { name: 'Replay' })).toBeInTheDocument();
});

test('every line is in the accessibility tree before it is revealed', () => {
  renderDemo();
  const region = screen.getByRole('region', { name: 'Example RIFT session' });
  // toHaveTextContent collapses whitespace in the element; collapse the expected column padding the same way.
  for (const line of TRANSCRIPT) expect(region).toHaveTextContent(line.text.trim().replace(/\s+/g, ' '));
});

test('the transcript only uses commands RIFT really has', () => {
  const text = TRANSCRIPT.map((l) => l.text).join('\n');
  expect(text).not.toMatch(/rift (plan|execute|review|fix)\b/);
  expect(text).toContain('$ rift');
  expect(text).toContain('VERIFICATION');
});

test('Replay keeps keyboard focus on the button while it replays', () => {
  const { container } = renderDemo();
  const io = observers.find((o) => o.elements.size > 0)!;
  act(() => io.trigger([{ isIntersecting: true, intersectionRatio: 0.6 }]));
  act(() => vi.advanceTimersByTime(400 * (TRANSCRIPT.length + 1)));
  const replay = screen.getByRole('button', { name: 'Replay' });
  replay.focus();
  act(() => replay.click());
  expect(screen.getByRole('button', { name: 'Replay' })).toBe(replay);
  expect(replay).toHaveFocus();
  expect(replay).toHaveAttribute('aria-disabled', 'true');
  expect(visibleLines(container)).toBe(0);
});

test('reveals a line every 150ms', () => {
  expect(STEP_MS).toBe(150);
});

test('lines rise and fade in smoothly: hidden lines sit lower and transparent, revealed lines settle', () => {
  const { container } = renderDemo();
  const io = observers.find((o) => o.elements.size > 0)!;
  act(() => io.trigger([{ isIntersecting: true, intersectionRatio: 0.6 }]));
  act(() => vi.advanceTimersByTime(STEP_MS * 2));
  const lines = [...container.querySelectorAll('[data-line]')];
  const shown = lines.filter((l) => !l.hasAttribute('data-pending'));
  const pending = lines.filter((l) => l.hasAttribute('data-pending'));
  expect(shown.length).toBeGreaterThan(0);
  for (const l of shown) expect(l).toHaveClass('opacity-100', 'translate-y-0');
  for (const l of pending) expect(l).toHaveClass('opacity-0', 'translate-y-1');
  for (const l of lines) expect(l).toHaveClass('transition-[opacity,translate]', 'ease-(--ease-out)');
});
