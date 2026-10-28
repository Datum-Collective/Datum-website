import React from 'react';
import { Container } from './Container';
import { MotionToggle } from './MotionToggle';
import { Link } from '../ui/Link';
import { DatumLogo } from '../DatumLogo';
import { channels } from '../../content/channels';
import { ORG_URL } from '../../content/site';

const SITE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'RIFT', href: '/rift' },
  { label: 'Collective', href: '/collective' },
  { label: 'Contact', href: '/contact' },
];

/** Same on every page. Holds the site's only Contact section (#contact), so the nav's Contact link works everywhere. */
export const Footer: React.FC = () => (
  <footer className="border-t border-border pt-16 pb-10">
    <Container>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <span className="inline-flex items-center gap-2.5 text-text-primary">
            <span aria-hidden="true">
              <DatumLogo size={18} />
            </span>
            <span className="type-label">Datum Collective</span>
          </span>
          <p className="type-small measure mt-4 text-text-secondary">
            An independent engineering collective. Open source, MIT licensed.
          </p>
        </div>

        <nav aria-label="Site" className="md:col-span-2">
          <p className="type-label mb-4 text-text-muted">Site</p>
          <ul className="space-y-1 type-small">
            {SITE_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} variant="plain" className="min-h-11 lg:min-h-8 text-text-secondary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section id="contact" aria-labelledby="contact-title" className="md:col-span-6">
          <h2 id="contact-title" className="type-label mb-4 text-text-muted">
            Contact
          </h2>
          {/* Compact on every page; the full list with descriptions lives on /contact. */}
          <ul className="flex flex-wrap gap-x-6 gap-y-1 type-small">
            {channels.map(({ name, href, icon: Glyph }) => (
              <li key={href}>
                <Link href={href} external variant="plain" className="min-h-11 lg:min-h-8 gap-2 text-text-secondary">
                  <Glyph aria-hidden="true" className="h-4 w-4" />
                  {name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="type-small mt-3">
            <Link href="/contact" variant="plain" className="min-h-11 lg:min-h-8 text-text-secondary">
              All channels and how to contribute
            </Link>
          </p>
        </section>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 type-small text-text-secondary">
        <MotionToggle />
        <Link href={ORG_URL} external variant="plain" className="min-h-11 lg:min-h-8">
          Code on GitHub
        </Link>
      </div>
    </Container>
  </footer>
);
