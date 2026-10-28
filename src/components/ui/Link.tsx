import React, { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface LinkProps {
  href: string;
  children: ReactNode;
  /** Opens in a new tab, shows ↗ and tells screen readers so. */
  external?: boolean;
  /** inline: underlined, for links inside prose. plain: no underline, for nav and lists. */
  variant?: 'inline' | 'plain';
  className?: string;
}

export const Link: React.FC<LinkProps> = ({ href, children, external = false, variant = 'inline', className = '' }) => {
  const look =
    variant === 'inline'
      ? 'underline decoration-border-control underline-offset-4 hover:text-accent hover:decoration-accent'
      : 'hover:text-accent'; // rests in its own colour; gold only on hover, like inline links

  return (
    <a
      href={href}
      className={`inline-flex items-center gap-1 transition-colors duration-(--duration-fast) ease-(--ease-out) ${look} ${className}`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
      {external && (
        <>
          <ArrowUpRight className="h-[1em] w-[1em] shrink-0" aria-hidden="true" />
          {' '}
          <span className="sr-only">(opens in new tab)</span>
        </>
      )}
    </a>
  );
};
