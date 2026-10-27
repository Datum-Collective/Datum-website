import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Label } from '../components/ui/Label';

// Block-letter 404 in the same glyph family as the ASCII field.
const ART = [
  '##   ##   ######   ##   ##',
  '##   ##  ##    ##  ##   ##',
  '#######  ##    ##  #######',
  '     ##  ##    ##       ##',
  '     ##   ######        ##',
].join('\n');

const DESTINATIONS = [
  { label: 'Home', href: '/' },
  { label: 'RIFT', href: '/rift' },
  { label: 'Collective', href: '/collective' },
];

export const NotFoundPage: React.FC = () => (
  <PageShell>
    <Container className="py-16 md:py-24">
      <pre aria-hidden="true" className="type-code mb-10 overflow-hidden text-[0.75rem] leading-tight text-accent sm:text-sm">
        {ART}
      </pre>
      <Label accent as="p" className="mb-6">
        Error 404
      </Label>
      <h1 className="type-display text-text-primary">This page doesn't exist</h1>
      <p className="type-lead measure mt-6 text-text-secondary">The link may be old or mistyped.</p>
      <ul aria-label="Where to go instead" className="mt-12 max-w-xl border-t border-border-strong">
        {DESTINATIONS.map((d) => (
          <li key={d.href} className="border-b border-border-strong">
            <a
              href={d.href}
              className="group flex min-h-14 items-center justify-between py-3 type-h4 text-text-primary transition-colors duration-(--duration-fast) hover:bg-surface-1"
            >
              {d.label}
              <ArrowRight aria-hidden="true" className="h-5 w-5 text-text-muted group-hover:text-accent" />
            </a>
          </li>
        ))}
      </ul>
    </Container>
  </PageShell>
);
