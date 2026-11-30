import React, { useEffect, useRef, useState } from 'react';
import { useMotion } from '../../context/MotionContext';
import { DatumLogo } from '../DatumLogo';
import { fallbackSea, type Sea } from './fallbackSea';
import { LOGO_GLYPHS } from '../logoGlyphs';
import { shouldPlayOpening } from './shouldPlay';
import { T, appearAt, glintAt, glyphAt, nameAt, partAt, rowOf, settleTimes } from './timeline';

type Kit = typeof import('asciify-engine/kit');
export type FieldLoader = () => Promise<Pick<Kit, 'fieldBackground'>>;

// Destructured at the import so the bundler ships only fieldBackground's part of the kit.
const loadAsciify: FieldLoader = () => import('asciify-engine/kit').then(({ fieldBackground }) => ({ fieldBackground }));

const SETTLE = settleTimes(LOGO_GLYPHS);
const ROWS = LOGO_GLYPHS.map(rowOf);
const SPIN_FILL = '#fff5c0'; // the logo's lightest cream, dimmed while the reels spin
const ACCENT = 'var(--color-accent)';
const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);

/** Whether this page load is an arrival or a reload, read once from the browser's navigation record. */
function arrivedFresh(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  return shouldPlayOpening({ navType: nav?.type, referrer: document.referrer, origin: location.origin, motionEnabled: true });
}

interface OpeningProps {
  /** Override the arrival check. */
  play?: boolean;
  /** Where the character sea comes from; loaded only when the opening plays. */
  loadField?: FieldLoader;
}

/**
 * The site's opening: a sea of characters, the logo rolling into place like slot-machine reels, the name, then the sea
 * parting onto the page. Plays on arrival and reload, never with motion off. Any press, key, wheel or touch skips to the parting.
 */
export const Opening: React.FC<OpeningProps> = ({ play, loadField = loadAsciify }) => {
  const { motionEnabled } = useMotion();
  const [wanted] = useState(() => play ?? arrivedFresh());
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const active = wanted && motionEnabled && !done;

  // Motion off ends the opening for good, so switching it back on never starts one mid-visit.
  useEffect(() => {
    if (!motionEnabled) setDone(true);
  }, [motionEnabled]);

  useEffect(() => {
    const root = rootRef.current;
    const texts = logoRef.current ? [...logoRef.current.querySelectorAll('text')] : [];
    if (!active || !root || texts.length !== LOGO_GLYPHS.length) return;

    let cancelled = false;
    let field: { readonly supported: boolean; destroy(): void } | null = null;
    let sea: Sea | null = null;
    // asciify draws only on a real GPU; anywhere else (no WebGL2, software rendering, blocked, offline) the sea is ours.
    const ownSea = () => {
      if (cancelled || sea) return;
      sea = fallbackSea(root, boxRef.current);
    };
    let raf = 0;
    let start: number | null = null; // seconds; set on the first frame
    let lastNow = 0;
    let t = 0;
    let skipped = false;

    const finish = () => {
      if (!cancelled) setDone(true);
    };

    const skip = () => {
      if (skipped || t >= T.part) return;
      skipped = true;
      if (start !== null) {
        start = lastNow - T.part;
        t = T.part;
      }
    };
    const covered = () => t < T.part;
    const onInput = () => skip();
    const onWheel = (e: Event) => {
      if (covered()) e.preventDefault();
      skip();
    };
    const onKey = (e: KeyboardEvent) => {
      if (covered() && SCROLL_KEYS.has(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
      skip();
    };
    const listeners: [string, EventListener, AddEventListenerOptions][] = [
      ['pointerdown', onInput, { capture: true, passive: true }],
      ['touchstart', onInput, { capture: true, passive: true }],
      ['touchmove', onWheel, { capture: true, passive: false }],
      ['wheel', onWheel, { capture: true, passive: false }],
      ['keydown', onKey as EventListener, { capture: true }],
    ];
    listeners.forEach(([type, fn, opts]) => window.addEventListener(type, fn, opts));

    loadField()
      .then((kit) => {
        if (cancelled || !boxRef.current) return;
        field = kit.fieldBackground(root, {
          preset: 'hero',
          clear: boxRef.current,
          palette: 'var(--color-text-muted)',
          lazy: false,
          reducedMotion: false,
        });
        if (!field.supported) ownSea();
      })
      .catch(ownSea);

    const shown = texts.map(() => '');
    const draw = () => {
      for (let i = 0; i < texts.length; i++) {
        const g = LOGO_GLYPHS[i];
        const { ch, state } = glyphAt(t, g, SETTLE[i], i);
        const lit = state === 'flash' || (state === 'settled' && glintAt(t, ROWS[i]));
        const fill = lit ? ACCENT : state === 'settled' ? '' : SPIN_FILL;
        const opacity = state === 'hidden' ? '0' : state === 'spinning' ? (0.35 * appearAt(t)).toFixed(3) : '';
        const key = `${ch}|${fill}|${opacity}`;
        if (shown[i] === key) continue;
        shown[i] = key;
        const node = texts[i];
        if (node.textContent !== ch) node.textContent = ch;
        node.style.fill = fill;
        node.style.opacity = opacity;
      }
      const letters = nameRef.current?.children;
      if (letters) {
        nameAt(t).forEach(({ ch, state }, i) => {
          const node = letters[i] as HTMLElement | undefined;
          if (!node) return;
          if (node.textContent !== ch) node.textContent = ch;
          node.style.color = state === 'flash' ? ACCENT : state === 'spinning' ? SPIN_FILL : '';
          node.style.opacity = state === 'hidden' ? '0' : state === 'spinning' ? (0.35 * appearAt(t)).toFixed(3) : '';
        });
      }
      const p = partAt(t);
      if (p > 0) {
        const reach = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 80;
        const r = p * reach;
        const mask = `radial-gradient(circle at 50% 46%, transparent ${Math.max(0, r - 80)}px, #000 ${r}px)`;
        root.style.maskImage = mask;
        root.style.setProperty('-webkit-mask-image', mask);
        if (markRef.current) markRef.current.style.opacity = String(1 - p);
      }
      root.style.pointerEvents = t >= T.part ? 'none' : '';
      // The logo stays hidden until its glyphs carry this frame's state, so the finished mark never flashes first.
      if (logoWrapRef.current) logoWrapRef.current.style.visibility = '';
    };

    const tick = (ms: number) => {
      if (cancelled) return;
      try {
        const now = ms / 1000;
        if (start === null) start = skipped ? now - T.part : now;
        lastNow = now;
        t = now - start;
        if (t >= T.end) return finish();
        if (field && !field.supported) ownSea();
        draw();
        raf = requestAnimationFrame(tick);
      } catch {
        finish();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      listeners.forEach(([type, fn, opts]) => window.removeEventListener(type, fn, opts));
      try {
        field?.destroy();
      } catch {
        // The field is gone with the overlay either way.
      }
      sea?.destroy();
    };
  }, [active, loadField]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      data-opening=""
      aria-hidden="true"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-bg"
    >
      <div ref={boxRef} className="flex -translate-y-[4vh] flex-col items-center px-8 py-6">
        <div ref={markRef} className="flex flex-col items-center">
          <div
            ref={logoWrapRef}
            data-opening-logo=""
            style={{ width: 'min(72vw, 46vh, 420px)', height: 'min(72vw, 46vh, 420px)', visibility: 'hidden' }}
          >
            <DatumLogo ref={logoRef} size="100%" />
          </div>
          <div
            ref={nameRef}
            data-opening-name=""
            className="mt-[2vmin] h-[1.5em] font-mono font-medium text-text-primary"
            style={{ fontSize: 'clamp(14px, 2.4vmin, 22px)', letterSpacing: '0.5em', paddingLeft: '0.5em' }}
          >
            {[...'DATUM'].map((letter, i) => (
              <span key={i} style={{ opacity: 0 }}>
                {letter}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
