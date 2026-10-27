import React, { ReactNode } from 'react';
import { Container } from './Container';

interface SectionProps {
  /** Anchor id; the section is labelled by the SectionHeader rendered with the same id. */
  id: string;
  children: ReactNode;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ id, children, className = '' }) => (
  <section id={id} aria-labelledby={`${id}-title`} className={`py-16 md:py-24 ${className}`}>
    <Container>{children}</Container>
  </section>
);
