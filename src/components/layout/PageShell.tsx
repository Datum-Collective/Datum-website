import React, { ReactNode } from 'react';
import { SkipLink } from './SkipLink';
import { Nav } from './Nav';
import { Footer } from './Footer';
import { AsciiCursorField } from '../ascii/AsciiCursorField';
import { SITE_NAV, ORG_URL } from '../../content/site';

/** The frame every page shares. `current` is the href of the page being viewed ("/rift", "/collective"). */
export const PageShell: React.FC<{ current?: string; children: ReactNode }> = ({ current, children }) => (
  <>
    <AsciiCursorField />
    <SkipLink />
    <Nav items={SITE_NAV} current={current} githubHref={ORG_URL} />
    <main id="main" className="relative z-10">
      {children}
    </main>
    <div className="relative z-10">
      <Footer />
    </div>
  </>
);
