import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { AsciiField } from '../components/ascii/AsciiField';
import { Label } from '../components/ui/Label';
import { ReleaseList } from '../components/ui/ReleaseList';
import { ProjectIndex } from '../components/ui/ProjectIndex';
import { PeopleRow } from '../components/ui/PeopleRow';
import { NextStep } from '../components/ui/NextStep';
import { projects } from '../content/projects';
import { members } from '../content/members';
import { ORG_URL } from '../content/site';
import { useLatestVersion } from '../lib/releases';

export const HomePage: React.FC = () => {
  const version = useLatestVersion();
  // RIFT's tags gain the live release version when GitHub answers; nothing is shown otherwise.
  const indexed = projects.map((p) => (p.href === '/rift' && version ? { ...p, tags: [...p.tags, version] } : p));
  return (
  <PageShell current="/">
    <div data-hero className="relative flex min-h-[70vh] items-end overflow-hidden border-b border-border bg-bg">
      <AsciiField fade="hero" />
      <Container className="relative py-16 md:py-24">
        <Label accent cursor as="p" className="mb-6">
          // Engineering collective
        </Label>
        <h1 className="type-display max-w-[18ch] text-text-primary">Tools for a more capable tomorrow.</h1>
        <p className="type-lead measure mt-6 text-text-secondary">
          An independent engineering collective building open-source tools that verify their own work.
        </p>
        <NextStep
          className="mt-10"
          primary={{ label: 'Explore RIFT', href: '/rift' }}
          secondary={{ label: 'Meet the collective', href: '/collective' }}
        />
      </Container>
    </div>

    <Section id="latest">
      <SectionHeader id="latest" index="01" label="Latest" title="What we're shipping" />
      <ReleaseList limit={3} />
    </Section>

    <div data-mission className="relative overflow-hidden border-y border-border bg-bg">
      <AsciiField fade="hero" />
      <Container className="relative py-16 md:py-24">
        <p className="type-h2 measure text-text-primary">
          Software should prove its work. We build the tools that make it.
        </p>
      </Container>
    </div>

    <Section id="projects">
      <SectionHeader id="projects" index="02" label="Projects" title="What we build" />
      <ProjectIndex projects={indexed} />
    </Section>

    <Section id="people">
      <SectionHeader id="people" index="03" label="People" title="There's so much left to build" />
      <PeopleRow members={members} />
      <NextStep
        className="mt-10"
        primary={{ label: 'Contribute on GitHub', href: ORG_URL, external: true }}
        secondary={{ label: 'Meet the collective', href: '/collective' }}
      />
    </Section>
  </PageShell>
  );
};
