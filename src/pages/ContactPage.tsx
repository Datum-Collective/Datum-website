import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { AsciiField } from '../components/ascii/AsciiField';
import { Label } from '../components/ui/Label';
import { ChannelList } from '../components/ui/ChannelList';
import { NextStep } from '../components/ui/NextStep';
import { channels } from '../content/channels';
import { RIFT_REPO } from '../content/site';

export const ContactPage: React.FC = () => (
  <PageShell current="/contact">
    <div data-intro className="relative overflow-hidden border-b border-border bg-bg">
      <AsciiField fade="hero" />
      <Container className="relative py-16 md:py-24">
        <Label accent cursor as="p" className="mb-6">
          // Communications and channels
        </Label>
        <h1 className="type-display text-text-primary">Contact</h1>
        <p className="type-lead measure mt-6 text-text-secondary">
          Follow releases, reach the collective, or contribute to the work. Real channels only.
        </p>
      </Container>
    </div>

    <Section id="channels">
      <SectionHeader id="channels" index="01" label="Channels" title="Where to find us" />
      <ChannelList channels={channels} />
    </Section>

    <Section id="contribute">
      <SectionHeader id="contribute" index="02" label="Contribute" title="Contributing to Datum projects" />
      <p className="type-body measure text-text-secondary">
        We welcome pull requests, RFCs, and bug reports directly via GitHub issues across our repositories. All
        production code follows strict automated verification criteria.
      </p>
      <NextStep
        className="mt-10"
        primary={{ label: 'Open a pull request', href: `${RIFT_REPO}/pulls`, external: true }}
        secondary={{ label: 'Meet the collective', href: '/collective' }}
      />
    </Section>
  </PageShell>
);
