import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { AsciiField } from '../components/ascii/AsciiField';
import { Label } from '../components/ui/Label';
import { ProjectIndex } from '../components/ui/ProjectIndex';
import { MemberCard } from '../components/ui/MemberCard';
import { Disclosure } from '../components/ui/Disclosure';
import { NextStep } from '../components/ui/NextStep';
import { projects } from '../content/projects';
import { members } from '../content/members';
import { epochs } from '../content/epochs';
import { principles } from '../content/principles';
import { ORG_URL } from '../content/site';
import { useLatestVersion } from '../lib/releases';

/** Home explains Datum: who we are, what we make, who makes it, where it's going. */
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
          secondary={{ label: 'Meet the people', href: '#members' }}
        />
      </Container>
    </div>

    <Section id="about">
      <SectionHeader id="about" index="01" label="About" title="What Datum is" />
      <p className="type-lead measure mb-12 text-text-secondary">
        Datum Collective is an independent engineering cooperative focused on autonomous systems, verification
        runtimes, and developer tooling. We build open-source tools that validate their work against reality,
        prioritizing deterministic testing, AST integrity, and verifiable output over generative rhetoric.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        {principles.map(({ tag, title, body, footer }) => (
          <article key={title} className="flex flex-col border border-border-strong bg-surface-1 p-6">
            <p className="type-label text-text-muted">{tag}</p>
            <h3 className="type-h4 mt-2 text-text-primary">{title}</h3>
            <p className="type-small mt-3 flex-1 text-text-secondary">{body}</p>
            <p className="type-label mt-6 border-t border-border pt-3 text-accent">{footer}</p>
          </article>
        ))}
      </div>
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
      <SectionHeader id="projects" index="02" label="Products" title="What we build" />
      <ProjectIndex projects={indexed} />
    </Section>

    <Section id="members">
      <SectionHeader id="members" index="03" label="Members" title="The people" />
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {members.map((m) => (
          <li key={m.handle}>
            <MemberCard member={m} />
          </li>
        ))}
      </ul>
    </Section>

    <Section id="epochs">
      <SectionHeader id="epochs" index="04" label="Epochs" title="Where we've been, where we're going" />
      <div className="border-t border-border-strong">
        {epochs.map((e) => (
          <Disclosure
            key={e.id}
            id={e.id}
            defaultOpen={e.current}
            summary={
              <span className="block">
                <span className={`type-label block ${e.current ? 'text-accent' : 'text-text-muted'}`}>{`${e.tag} · ${e.period}`}</span>
                <span className="type-h3 mt-1 block">{e.title}</span>
              </span>
            }
          >
            <p className="type-body measure text-text-secondary">{e.description}</p>
            <ul className="mt-4 space-y-2">
              {e.milestones.map((m) => (
                <li key={m} className="type-small flex gap-3 text-text-secondary">
                  <span aria-hidden="true" className="text-text-muted">
                    &gt;
                  </span>
                  {m}
                </li>
              ))}
            </ul>
          </Disclosure>
        ))}
      </div>
    </Section>

    <div className="border-t border-border">
      <Container className="py-16 md:py-24">
        <p className="type-h2 measure text-text-primary">There's so much left to build.</p>
        <NextStep
          className="mt-10"
          primary={{ label: 'Contribute on GitHub', href: ORG_URL, external: true }}
          secondary={{ label: 'Get in touch', href: '/contact' }}
        />
      </Container>
    </div>
  </PageShell>
  );
};
