import React, { useEffect, useRef, useState } from 'react';
import { useMotion } from '../../context/MotionContext';
import { TerminalWindow } from '../ui/TerminalWindow';
import { Button } from '../ui/Button';
import { TRANSCRIPT, Tone } from './transcript';

const TONES: Record<Tone, string> = {
  primary: 'text-text-primary',
  secondary: 'text-text-secondary',
  muted: 'text-text-muted',
  success: 'text-success',
  danger: 'text-danger',
  accent: 'text-accent',
};
const STEP_MS = 400; // --duration-slow

/**
 * Plays an example session once, the first time it is half in view. With motion off it shows the finished session.
 * Unrevealed lines are transparent, not removed, so screen readers always get the whole transcript.
 */
export const RiftDemo: React.FC = () => {
  const { motionEnabled } = useMotion();
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!motionEnabled) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!started.current && entries.some((e) => e.isIntersecting)) {
          started.current = true;
          setShown(0);
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [motionEnabled]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setShown((n) => {
        if (n + 1 >= TRANSCRIPT.length) setPlaying(false);
        return Math.min(n + 1, TRANSCRIPT.length);
      });
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const visible = motionEnabled ? shown : TRANSCRIPT.length;
  const done = visible >= TRANSCRIPT.length;

  return (
    <section ref={ref} aria-label="Example RIFT session">
      <TerminalWindow title="~/your-project">
        <div className="whitespace-pre">
          {TRANSCRIPT.map((line, i) => (
            <p
              key={i}
              data-line
              data-pending={i >= visible ? '' : undefined}
              className={`${TONES[line.tone]} transition-opacity duration-(--duration-base) ${i >= visible ? 'opacity-0' : 'opacity-100'}`}
            >
              {line.text}
            </p>
          ))}
        </div>
      </TerminalWindow>
      {motionEnabled && done && started.current && (
        <div className="mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setShown(0);
              setPlaying(true);
            }}
          >
            Replay
          </Button>
        </div>
      )}
    </section>
  );
};
