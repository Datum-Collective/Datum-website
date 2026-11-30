/**
 * The opening's sea drawn on a plain 2D canvas, for browsers where asciify's GPU field cannot run (no WebGL2, a software
 * renderer, the kit blocked or offline). Same look: a drifting ground of characters, quiet round the logo, rippling under the cursor.
 */

const CHARSET = ' .:+*#';
const CELL_W = 10; // CSS px per column
const CELL_H = 16; // CSS px per row
const FONT_PX = 13;
const LEVELS = 8; // alpha steps; one fillStyle change per step keeps the draw cheap
const RING_LIFE = 1.6; // seconds a cursor ring travels
const RING_GAP = 0.35; // least seconds between rings
const RING_SPEED = 420; // CSS px per second
const FLOOR = 0.24; // below this the ground is empty

export interface Sea {
  destroy(): void;
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export function fallbackSea(host: HTMLElement, clear: HTMLElement | null): Sea {
  const canvas = document.createElement('canvas');
  canvas.dataset.openingSea = '';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';
  host.style.isolation = 'isolate';
  host.appendChild(canvas);

  const pen = canvas.getContext('2d');
  const css = getComputedStyle(host);
  const ink = css.getPropertyValue('--color-text-muted').trim() || '#8a8a85';
  const mono = css.getPropertyValue('--font-mono').trim() || 'ui-monospace, monospace';

  let w = 0;
  let h = 0;
  let cols = 0;
  let rows = 0;
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = host.clientWidth || window.innerWidth;
    h = host.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cols = Math.ceil(w / CELL_W);
    rows = Math.ceil(h / CELL_H);
    if (pen) {
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.font = `400 ${FONT_PX}px ${mono}`;
      pen.textBaseline = 'middle';
      pen.textAlign = 'center';
    }
  };
  resize();

  const rings: { x: number; y: number; at: number }[] = [];
  let lastRing = -Infinity;
  const onMove = (e: PointerEvent) => {
    const now = performance.now() / 1000;
    if (now - lastRing < RING_GAP) return;
    lastRing = now;
    const r = host.getBoundingClientRect();
    rings.push({ x: e.clientX - r.left, y: e.clientY - r.top, at: now });
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', resize);

  // Cells sorted into alpha steps each frame, then drawn one step at a time.
  const buckets: number[][] = Array.from({ length: LEVELS }, () => []);
  let raf = 0;
  const t0 = performance.now() / 1000;

  const draw = () => {
    raf = requestAnimationFrame(draw);
    if (!pen) return;
    const now = performance.now() / 1000;
    const t = now - t0;
    while (rings.length && now - rings[0].at > RING_LIFE) rings.shift();

    const box = clear?.getBoundingClientRect();
    const host0 = host.getBoundingClientRect();
    const cx = box ? box.left + box.width / 2 - host0.left : w / 2;
    const cy = box ? box.top + box.height / 2 - host0.top : h / 2;
    const rx = box ? box.width * 0.62 : 0;
    const ry = box ? box.height * 0.62 : 0;

    for (const b of buckets) b.length = 0;
    for (let j = 0; j < rows; j++) {
      const y = (j + 0.5) * CELL_H;
      for (let i = 0; i < cols; i++) {
        const x = (i + 0.5) * CELL_W;
        // Drifting ground: three slow, crossing waves.
        let v =
          0.5 +
          0.22 * Math.sin(x * 0.011 + t * 0.45 + Math.sin(y * 0.007 - t * 0.2) * 2) +
          0.18 * Math.sin(y * 0.019 - t * 0.6 + x * 0.004) +
          0.12 * Math.sin((x + y) * 0.023 + t * 0.9);
        for (const ring of rings) {
          const age = now - ring.at;
          const d = Math.hypot(x - ring.x, y - ring.y) - age * RING_SPEED;
          v += 0.35 * Math.exp(-(d * d) / 900) * (1 - age / RING_LIFE);
        }
        if (rx && ry) {
          const e = Math.hypot((x - cx) / rx, (y - cy) / ry);
          v *= smooth(0.85, 1.35, e);
        }
        if (v <= FLOOR) continue;
        const k = Math.min(1, (v - FLOOR) / (0.95 - FLOOR));
        buckets[Math.min(LEVELS - 1, Math.floor(k * LEVELS))].push(i, j, Math.min(CHARSET.length - 1, 1 + Math.floor(k * (CHARSET.length - 1))));
      }
    }

    pen.clearRect(0, 0, w, h);
    pen.fillStyle = ink;
    for (let l = 0; l < LEVELS; l++) {
      const b = buckets[l];
      if (!b.length) continue;
      pen.globalAlpha = 0.3 + (0.7 * l) / (LEVELS - 1);
      for (let k = 0; k < b.length; k += 3) {
        pen.fillText(CHARSET[b[k + 2]], (b[k] + 0.5) * CELL_W, (b[k + 1] + 0.5) * CELL_H);
      }
    }
    pen.globalAlpha = 1;
  };
  raf = requestAnimationFrame(draw);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      canvas.remove();
    },
  };
}
