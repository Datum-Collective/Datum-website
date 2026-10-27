import React, { ReactNode } from 'react';

interface LabelProps {
  children: ReactNode;
  /** Amber eyebrow; otherwise muted. */
  accent?: boolean;
  /** Append the original site's blinking terminal cursor. */
  cursor?: boolean;
  as?: 'span' | 'p';
  className?: string;
}

export const Label: React.FC<LabelProps> = ({ children, accent = false, cursor = false, as: Tag = 'span', className = '' }) => (
  <Tag className={`type-label ${accent ? 'text-accent' : 'text-text-muted'} ${className}`}>
    {children}
    {cursor && (
      <span aria-hidden="true" className="cursor-blink ml-2">
        _
      </span>
    )}
  </Tag>
);
