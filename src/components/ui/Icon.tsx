import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconProps {
  icon: LucideIcon;
  size?: 16 | 20;
  /** Give a label only when the icon carries meaning on its own. */
  label?: string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ icon: Glyph, size = 16, label, className = '' }) =>
  label ? (
    <Glyph width={size} height={size} role="img" aria-label={label} className={`shrink-0 ${className}`} />
  ) : (
    <Glyph width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`} />
  );
