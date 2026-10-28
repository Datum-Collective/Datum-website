import React, { ReactNode } from 'react';

/**
 * Only for things you can open. The card is a plain container; its title holds a `CardLink` whose
 * click area stretches over the whole card (the accessible "block link" pattern). The link's name is
 * its own visible text, so voice control and screen readers agree with what is on screen.
 */
export const Card: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div
    className={`group relative border border-border-strong bg-surface-1 transition-colors duration-(--duration-fast) ease-(--ease-out) hover:border-border-control hover:bg-surface-2 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent ${className}`}
  >
    {children}
  </div>
);

interface CardLinkProps {
  href: string;
  external?: boolean;
  children: ReactNode;
  className?: string;
}

/** The single link inside a card; `after:` stretches it over the card. Focus is drawn on the card itself. */
export const CardLink: React.FC<CardLinkProps> = ({ href, external = false, children, className = '' }) => (
  <a
    href={href}
    {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    className={`after:absolute after:inset-0 after:content-[''] focus-visible:outline-none ${className}`}
  >
    {children}
    {external && (
      <>
        {' '}
        <span className="sr-only">(opens in new tab)</span>
      </>
    )}
  </a>
);
