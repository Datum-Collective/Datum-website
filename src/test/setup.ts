import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// --- matchMedia: controllable prefers-reduced-motion ---
type Listener = (e: MediaQueryListEvent) => void;
let reduceMotion = false;
const mediaListeners = new Set<{ query: string; fn: Listener }>();

const evaluate = (query: string) =>
  query.includes('prefers-reduced-motion: reduce') ? reduceMotion : false;

window.matchMedia = (query: string): MediaQueryList => {
  const mql = {
    media: query,
    get matches() {
      return evaluate(query);
    },
    onchange: null,
    addEventListener: (_type: string, fn: Listener) => mediaListeners.add({ query, fn }),
    removeEventListener: (_type: string, fn: Listener) => {
      mediaListeners.forEach((l) => l.fn === fn && mediaListeners.delete(l));
    },
    addListener: (fn: Listener) => mediaListeners.add({ query, fn }),
    removeListener: (fn: Listener) => {
      mediaListeners.forEach((l) => l.fn === fn && mediaListeners.delete(l));
    },
    dispatchEvent: () => true,
  };
  return mql as unknown as MediaQueryList;
};

export function setReducedMotion(reduce: boolean) {
  reduceMotion = reduce;
  mediaListeners.forEach(({ query, fn }) =>
    fn({ matches: evaluate(query), media: query } as MediaQueryListEvent),
  );
}

// --- IntersectionObserver: recorded instances with manual trigger ---
export class MockIO {
  elements = new Set<Element>();
  constructor(
    public callback: IntersectionObserverCallback,
    public options?: IntersectionObserverInit,
  ) {
    observers.push(this);
  }
  observe = (el: Element) => void this.elements.add(el);
  unobserve = (el: Element) => void this.elements.delete(el);
  disconnect = () => void this.elements.clear();
  takeRecords = () => [];
  trigger(entries: Partial<IntersectionObserverEntry>[]) {
    this.callback(entries as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
  }
}
export const observers: MockIO[] = [];
(window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = MockIO;

// --- Canvas: stub 2D context (jsdom has no canvas) ---
HTMLCanvasElement.prototype.getContext = function () {
  return {
    clearRect: () => {},
    fillText: () => {},
    scale: () => {},
    setTransform: () => {},
    font: '',
    fillStyle: '',
    textBaseline: 'top',
  } as unknown as CanvasRenderingContext2D;
} as unknown as typeof HTMLCanvasElement.prototype.getContext;

afterEach(() => {
  cleanup();
  try {
    localStorage.clear();
  } catch {
    // storage may be stubbed to throw in a test
  }
  delete document.documentElement.dataset.motion;
  observers.length = 0;
  setReducedMotion(false);
});
