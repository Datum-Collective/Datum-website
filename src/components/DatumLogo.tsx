import React, { forwardRef, useId } from 'react';
import { LOGO_GLYPHS } from './logoGlyphs';

interface LogoProps {
  className?: string;
  size?: number | string;
}

/** The Datum mark: an upward chevron of amber binary characters (0, 1, ., *), drawn from LOGO_GLYPHS. */
export const DatumLogo = forwardRef<SVGSVGElement, LogoProps>(({ className = '', size = 24 }, ref) => {
  const filterId = `logo-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      className={`shrink-0 select-none ${className}`}
    >
      <defs>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        <g
          style={{
            fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace",
            fontSize: '5.2px',
            fontWeight: 700,
            textAnchor: 'middle',
            dominantBaseline: 'central',
          }}
        >
          {LOGO_GLYPHS.map((g, i) => (
            <text key={i} x={g.x} y={g.y} fill={g.fill}>
              {g.ch}
            </text>
          ))}
        </g>
      </g>
    </svg>
  );
});
DatumLogo.displayName = 'DatumLogo';
