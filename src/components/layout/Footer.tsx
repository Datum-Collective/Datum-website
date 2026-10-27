import React, { ReactNode } from 'react';
import { Container } from './Container';
import { MotionToggle } from './MotionToggle';
import { Link } from '../ui/Link';
import { DatumLogo } from '../DatumLogo';

export const Footer: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <footer className="border-t border-border py-10">
    <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 type-small text-text-muted">
        <span className="inline-flex items-center gap-2.5 text-text-primary">
          <span aria-hidden="true">
            <DatumLogo size={18} />
          </span>
          <span className="type-label">Datum Collective</span>
        </span>
        <span>MIT license</span>
        {children}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 type-small text-text-secondary">
        <Link href="https://github.com/Datum-Collective" external variant="plain" className="min-h-11 lg:min-h-8">
          GitHub
        </Link>
        <MotionToggle />
      </div>
    </Container>
  </footer>
);
