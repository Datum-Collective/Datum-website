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
/** Time between revealed lines. Shorter than the 400ms fade, so lines overlap into a smooth cascade. */
export const STEP_MS = 150;

/**
 * Plays an example session once, the first time it is half in view. With motion off it shows the finished session.
 * Unrevealed lines are transparent, not removed, so screen readers always get the whole transcript.
 */
export const RiftDemo: React.FC = () => {
  const { motionEnabled } = useMotion();
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  useEffect(() => {
    if (!motionEnabled || hasPlayed) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasPlayed(true);
          setShown(0);
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [motionEnabled, hasPlayed]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setShown((n) => Math.min(n + 1, TRANSCRIPT.length)), STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (shown >= TRANSCRIPT.length) setPlaying(false);
  }, [shown]);

  const visible = motionEnabled ? shown : TRANSCRIPT.length;

  return (
    <section ref={ref} aria-label="Example RIFT session">
      <TerminalWindow title="~/your-project">
        <div className="whitespace-pre">
          {TRANSCRIPT.map((line, i) => (
            <p
              key={i}
              data-line
              data-pending={i >= visible ? '' : undefined}
              className={`${TONES[line.tone]} transition-[opacity,translate] duration-(--duration-slow) ease-(--ease-out) ${
                i >= visible ? 'translate-y-1 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              {line.text}
            </p>
          ))}
        </div>
      </TerminalWindow>
      {/* Stays mounted once shown, so a keyboard user's focus survives a replay; busy while playing. */}
      {motionEnabled && hasPlayed && (
        <div className="mt-4">
          <Button
            variant="ghost"
            size="sm"
            aria-disabled={playing}
            onClick={() => {
              if (playing) return;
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
