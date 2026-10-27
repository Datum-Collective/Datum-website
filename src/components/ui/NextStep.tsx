import React from 'react';
import { Button } from './Button';

interface Action {
  label: string;
  href: string;
  external?: boolean;
}

/** Ends a page or section with one primary and one secondary action, so no page is a dead end. */
export const NextStep: React.FC<{ primary: Action; secondary: Action; className?: string }> = ({
  primary,
  secondary,
  className = '',
}) => (
  <div className={`flex flex-wrap items-center gap-4 ${className}`}>
    <Button variant="primary" href={primary.href} external={primary.external} scramble={!primary.external}>
      {primary.label}
    </Button>
    <Button variant="secondary" href={secondary.href} external={secondary.external}>
      {secondary.label}
    </Button>
  </div>
);
