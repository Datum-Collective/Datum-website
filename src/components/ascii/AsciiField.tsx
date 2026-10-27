import React, { useEffect, useRef } from 'react';
import { useMotion } from '../../context/MotionContext';

const RAMP = ' .:;=+*#%@';
const CELL_W = 10;
const CELL_H = 16;
const FRAME_MS = 1000 / 30;
const MAX_DPR = 1.5;

/**
 * The site's one generative moment: a slow character wave field.
 * Fills its positioned parent, fades out at the bottom, pauses off-screen / in background tabs,
 * and draws a single still frame when motion is off.
 */
export const AsciiField: React.FC<{ className?: string; fade?: 'bottom' | 'hero' }> = ({ className = '', fade = 'bottom' }) => {
  const { motionEnabled } = useMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let cols = 0;
    let rows = 0;
    let t = 0;
    let last = 0;
    let frame: number | null = null;
    let inView = true;
    const color =
      getComputedStyle(document.documentElement).getPropertyValue('--color-text-primary').trim() || '#e8e6df';

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CELL_W);
      rows = Math.ceil(height / CELL_H);
    };

    const draw = () => {
      ctx.clearRect(0, 0, cols * CELL_W, rows * CELL_H);
      ctx.font = `12px ${getComputedStyle(canvas).fontFamily || 'monospace'}`;
      ctx.textBaseline = 'top';
      ctx.fillStyle = color;
      const cx = cols / 2;
      const cy = rows / 2;
      for (let y = 0; y < rows; y++) {
        const dy = y - cy;
        for (let x = 0; x < cols; x++) {
          const dx = x - cx;
          const v = (Math.sin(Math.hypot(dx, dy) * 0.35 - t * 2.2) + Math.cos(Math.atan2(dy, dx) * 4 + t)) / 2;
          const a = Math.abs(v);
          ctx.globalAlpha = 0.1 + a * 0.35;
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(a * RAMP.length))], x * CELL_W, y * CELL_H);
        }
      }
    };

    const canRun = () => motionEnabled && inView && document.visibilityState !== 'hidden';

    const loop = (now: number) => {
      frame = null;
      if (!canRun()) return;
      if (now - last >= FRAME_MS) {
        last = now;
        t += 0.045;
        draw();
      }
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const start = () => {
      if (frame === null && canRun()) frame = requestAnimationFrame(loop);
    };

    resize();
    draw();
    start();

    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.visibilityState === 'hidden' ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = () => {
      resize();
      draw();
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(canvas);
    else window.addEventListener('resize', onResize, { passive: true });

    return () => {
      stop();
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [motionEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full font-mono ${fade === 'hero' ? 'ascii-fade-hero' : ''} ${className}`}
      style={
        fade === 'bottom'
          ? {
              maskImage: 'linear-gradient(to bottom, black 60%, transparent)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent)',
            }
          : undefined
      }
    />
  );
};
