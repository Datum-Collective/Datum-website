import React, { ReactNode } from 'react';

interface CardProps {
  href: string;
  external?: boolean;
  children: ReactNode;
  className?: string;
  /** Ids of the elements that name the link (keeps the announced name short). */
  labelledBy?: string;
  describedBy?: string;
}

/** Only for things you can open. Grouped text uses columns or rules instead. The whole card is one link. */
export const Card: React.FC<CardProps> = ({ href, external = false, children, className = '', labelledBy, describedBy }) => (
  <a
    href={href}
    aria-labelledby={labelledBy}
    aria-describedby={describedBy}
    {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    className={`group block border border-border-strong bg-surface-1 transition-colors duration-(--duration-fast) ease-(--ease-out) hover:border-border-control hover:bg-surface-2 ${className}`}
  >
    {children}
  </a>
);
