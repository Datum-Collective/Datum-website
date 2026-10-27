import React, { useEffect, useRef, useState } from 'react';
import { useMotion } from '../../context/MotionContext';

// ASCII only, so the scrambled string keeps the exact width of the real one in a monospace face.
const GLYPHS = '!<>-_\\/[]{}=+*^?#01';

interface ScrambleTextProps {
  children: string;
  className?: string;
}

/**
 * Briefly scrambles its text when the nearest link/button (or itself) is hovered or focused.
 * Screen readers always get the real text from a visually hidden copy; the glyphs are aria-hidden.
 */
export const ScrambleText: React.FC<ScrambleTextProps> = ({ children: text, className = '' }) => {
  const { motionEnabled } = useMotion();
  const [display, setDisplay] = useState(text);
  const rootRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !motionEnabled) return;
    const trigger: HTMLElement = root.closest('a, button') ?? root;
    const duration = Math.min(480, Math.max(250, text.length * 20));

    const stop = () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };

    const start = () => {
      stop();
      const startedAt = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const revealed = Math.floor(progress * text.length);
        let next = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          next += i < revealed || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setDisplay(next);
        frameRef.current = progress < 1 ? requestAnimationFrame(step) : null;
      };
      frameRef.current = requestAnimationFrame(step);
    };

    trigger.addEventListener('pointerenter', start);
    trigger.addEventListener('focus', start);
    return () => {
      trigger.removeEventListener('pointerenter', start);
      trigger.removeEventListener('focus', start);
      stop();
      setDisplay(text);
    };
  }, [text, motionEnabled]);

  return (
    <span ref={rootRef} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
};
