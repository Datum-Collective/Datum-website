import React, { ReactNode } from 'react';

interface LabelProps {
  children: ReactNode;
  /** Amber eyebrow; otherwise muted. */
  accent?: boolean;
  as?: 'span' | 'p';
  className?: string;
}

export const Label: React.FC<LabelProps> = ({ children, accent = false, as: Tag = 'span', className = '' }) => (
  <Tag className={`type-label ${accent ? 'text-accent' : 'text-text-muted'} ${className}`}>{children}</Tag>
);
