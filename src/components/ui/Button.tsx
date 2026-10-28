import React, { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ScrambleText } from '../ascii/ScrambleText';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'sm';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  /** Scramble a plain-text label on hover/focus. */
  scramble?: boolean;
}

type AsButton = BaseProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { href?: undefined };
type AsLink = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { href: string; external?: boolean };

export type ButtonProps = AsButton | AsLink;

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary-fill text-on-primary hover:bg-text-primary',
  secondary: 'border border-border-control text-text-primary hover:border-accent hover:text-accent',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface-1',
};

const SIZES: Record<Size, string> = {
  md: 'min-h-11 px-5 text-sm',
  sm: 'min-h-11 lg:min-h-8 px-3 text-[0.8125rem]',
};

/** One primary per section; secondary is the default. Renders an <a> when given href. */
export const Button: React.FC<ButtonProps> = (props) => {
  const { variant = 'secondary', size = 'md', className = '', scramble = false } = props;
  const children =
    scramble && typeof props.children === 'string' ? <ScrambleText>{props.children}</ScrambleText> : props.children;
  const classes = `inline-flex items-center justify-center gap-2 font-mono font-medium whitespace-nowrap transition-colors duration-(--duration-fast) ease-(--ease-out) ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (props.href !== undefined) {
    const { variant: _v, size: _s, className: _c, children: _ch, scramble: _sc, external, ...anchor } = props as AsLink;
    return (
      <a
        {...anchor}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {children}
        {external && (
          <>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            {' '}
            <span className="sr-only">(opens in new tab)</span>
          </>
        )}
      </a>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, scramble: _sc, type = 'button', ...button } = props as AsButton;
  return (
    <button {...button} type={type} className={classes}>
      {children}
    </button>
  );
};
