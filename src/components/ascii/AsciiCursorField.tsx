import React, { useEffect, useRef } from 'react';
import { useMotion } from '../../context/MotionContext';

// Calm glyphs for the background wave; dense ones appear only around the cursor.
const CALM = ' .·:-=+';
const DENSE = '*#%@▓█';
const CELL_W = 10;
const CELL_H = 16;
const FRAME_MS = 1000 / 30;
const MAX_DPR = 1.5;
const RADIUS = 130;
const BASE_ALPHA = 0.05; // faint enough that text contrast is unaffected
const WAVE_ALPHA = 0.09;
const HALO_ALPHA = 0.38;

/**
 * The original site's living character grid, brought back as a fixed layer behind every page.
 * A slow wave drifts with the scroll; on mouse/trackpad devices glyphs brighten and densify around the cursor.
 * Motion off: one still frame, no tracking. Pauses in hidden tabs.
 */
export const AsciiCursorField: React.FC = () => {
  const { motionEnabled } = useMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const tracksPointer = motionEnabled && !!window.matchMedia?.('(pointer: fine)').matches;
    const color =
      getComputedStyle(document.documentElement).getPropertyValue('--color-text-primary').trim() || '#e8e6df';
    const font = `11px ${getComputedStyle(canvas).fontFamily || 'monospace'}`;
    let cols = 0;
    let rows = 0;
    let t = 0;
    let last = 0;
    let frame: number | null = null;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(window.innerWidth / CELL_W) + 1;
      rows = Math.ceil(window.innerHeight / CELL_H) + 1;
    };

    const draw = () => {
      ctx.clearRect(0, 0, cols * CELL_W, rows * CELL_H);
      ctx.font = font;
      ctx.textBaseline = 'top';
      ctx.fillStyle = color;
      const scrollRows = window.scrollY / CELL_H;
      const active = mouse.x > -1000;
      for (let r = 0; r < rows; r++) {
        const y = r * CELL_H;
        const ny = (r + scrollRows) * 0.075;
        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W;
          const nx = c * 0.055;
          const wave =
            (Math.sin(nx + t * 0.6) * Math.cos(ny - t * 0.4) +
              Math.sin((nx + ny) * 0.8 + t * 0.9) +
              Math.cos(Math.hypot(nx, ny) - t * 0.5)) /
            3;
          const w = Math.abs(wave);
          let glyph = CALM[Math.min(CALM.length - 1, Math.floor(w * CALM.length))];
          let alpha = BASE_ALPHA + w * WAVE_ALPHA;
          if (active) {
            const d = Math.hypot(x - mouse.x, y - mouse.y);
            if (d < RADIUS) {
              const k = 1 - d / RADIUS;
              glyph = DENSE[Math.min(DENSE.length - 1, Math.floor((k * 0.7 + w * 0.3) * DENSE.length))];
              alpha += k * HALO_ALPHA;
            }
          }
          if (glyph === ' ') continue;
          ctx.globalAlpha = alpha;
          ctx.fillText(glyph, x, y);
        }
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (document.visibilityState === 'hidden' || now - last < FRAME_MS) return;
      last = now;
      t += 0.04;
      mouse.x += (mouse.tx - mouse.x) * 0.2;
      mouse.y += (mouse.ty - mouse.y) * 0.2;
      draw();
    };

    const onMove = (e: PointerEvent) => {
      if (mouse.x < -1000) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    const onLeave = () => {
      mouse.tx = mouse.ty = mouse.x = mouse.y = -9999;
    };
    const onResize = () => {
      resize();
      if (!motionEnabled) draw();
    };

    resize();
    draw();
    window.addEventListener('resize', onResize, { passive: true });
    if (motionEnabled) frame = requestAnimationFrame(loop);
    if (tracksPointer) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [motionEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen font-mono"
    />
  );
};
