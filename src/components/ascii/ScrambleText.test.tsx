import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { MotionProvider } from '../../context/MotionContext';
import { setReducedMotion } from '../../test/setup';
import { ScrambleText } from './ScrambleText';
import { Button } from '../ui/Button';

const TEXT = 'Install RIFT';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'Date'] });
});
afterEach(() => vi.useRealTimers());

const visible = (container: HTMLElement) => container.querySelector('[aria-hidden="true"]')!.textContent;

const renderInButton = () =>
  render(
    <MotionProvider>
      <button>
        <ScrambleText>{TEXT}</ScrambleText>
      </button>
    </MotionProvider>,
  );

test('accessible name is the real text', () => {
  renderInButton();
  expect(screen.getByRole('button', { name: TEXT })).toBeInTheDocument();
});

test('scrambled glyphs are aria-hidden and change on hover', () => {
  const { container } = renderInButton();
  fireEvent.pointerEnter(screen.getByRole('button'));
  act(() => vi.advanceTimersByTime(50));
  expect(visible(container)).not.toBe(TEXT);
  expect(visible(container)).toHaveLength(TEXT.length);
});

test('also scrambles on keyboard focus', () => {
  const { container } = renderInButton();
  fireEvent.focus(screen.getByRole('button'));
  act(() => vi.advanceTimersByTime(50));
  expect(visible(container)).not.toBe(TEXT);
});

test('returns to the exact original text after the duration', () => {
  const { container } = renderInButton();
  fireEvent.pointerEnter(screen.getByRole('button'));
  act(() => vi.advanceTimersByTime(600));
  expect(visible(container)).toBe(TEXT);
});

test('does nothing when motion is off', () => {
  setReducedMotion(true);
  const { container } = renderInButton();
  fireEvent.pointerEnter(screen.getByRole('button'));
  act(() => vi.advanceTimersByTime(50));
  expect(visible(container)).toBe(TEXT);
});

test('Button scramble keeps accessible name "Install RIFT"', () => {
  render(
    <MotionProvider>
      <Button scramble variant="primary">
        {TEXT}
      </Button>
    </MotionProvider>,
  );
  const button = screen.getByRole('button', { name: TEXT });
  expect(button.querySelector('[aria-hidden="true"]')).not.toBeNull();
});

test('real text is carried by visually hidden text, not aria-label on a generic span', () => {
  const { container } = renderInButton();
  expect(container.querySelector('span[aria-label]')).toBeNull();
  expect(container.querySelector('.sr-only')).toHaveTextContent(TEXT);
});
