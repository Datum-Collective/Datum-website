import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { setReducedMotion } from '../test/setup';
import { MotionProvider, useMotion } from './MotionContext';
import { useHoverEffects } from './HoverEffectsContext';

function Probe() {
  const { motionEnabled, preference, setPreference } = useMotion();
  return (
    <div>
      <span data-testid="state">{motionEnabled ? 'on' : 'off'}</span>
      <span data-testid="pref">{preference}</span>
      <button onClick={() => setPreference('off')}>off</button>
      <button onClick={() => setPreference('on')}>on</button>
      <button onClick={() => setPreference('system')}>system</button>
    </div>
  );
}

const renderProbe = () =>
  render(
    <MotionProvider>
      <Probe />
    </MotionProvider>,
  );
const state = () => screen.getByTestId('state').textContent;

test('defaults to system: enabled when reduce=false', () => {
  renderProbe();
  expect(state()).toBe('on');
  expect(screen.getByTestId('pref').textContent).toBe('system');
});

test('defaults to system: disabled when reduce=true', () => {
  setReducedMotion(true);
  renderProbe();
  expect(state()).toBe('off');
});

test('follows a live OS change while preference is system', () => {
  renderProbe();
  act(() => setReducedMotion(true));
  expect(state()).toBe('off');
  act(() => setReducedMotion(false));
  expect(state()).toBe('on');
});

test('explicit off persists to localStorage and ignores OS changes', async () => {
  renderProbe();
  await userEvent.click(screen.getByText('off'));
  expect(localStorage.getItem('datum_motion')).toBe('off');
  act(() => setReducedMotion(false));
  expect(state()).toBe('off');
});

test('returning to system clears the stored value', async () => {
  renderProbe();
  await userEvent.click(screen.getByText('off'));
  await userEvent.click(screen.getByText('system'));
  expect(localStorage.getItem('datum_motion')).toBeNull();
});

test('stored "on" wins over OS reduce on first render', () => {
  localStorage.setItem('datum_motion', 'on');
  setReducedMotion(true);
  renderProbe();
  expect(state()).toBe('on');
});

test('works when localStorage throws', async () => {
  const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  renderProbe();
  await userEvent.click(screen.getByText('off'));
  expect(state()).toBe('off');
  get.mockRestore();
  set.mockRestore();
});

test('writes data-motion on <html>', async () => {
  renderProbe();
  expect(document.documentElement.dataset.motion).toBe('on');
  await userEvent.click(screen.getByText('off'));
  expect(document.documentElement.dataset.motion).toBe('off');
});

test('useHoverEffects().toggleEffects flips motionEnabled', async () => {
  function Legacy() {
    const { effectsEnabled, toggleEffects } = useHoverEffects();
    return <button onClick={toggleEffects}>{effectsEnabled ? 'fx-on' : 'fx-off'}</button>;
  }
  render(
    <MotionProvider>
      <Legacy />
      <Probe />
    </MotionProvider>,
  );
  await userEvent.click(screen.getByText('fx-on'));
  expect(screen.getByText('fx-off')).toBeInTheDocument();
  expect(state()).toBe('off');
});
