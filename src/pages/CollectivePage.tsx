import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { Label } from '../components/ui/Label';
import { AsciiField } from '../components/ascii/AsciiField';
import { Button } from '../components/ui/Button';
import { MemberCard } from '../components/ui/MemberCard';
import { Disclosure } from '../components/ui/Disclosure';
import { NextStep } from '../components/ui/NextStep';
import { members } from '../content/members';
import { epochs } from '../content/epochs';
import { ORG_URL, RIFT_REPO } from '../content/site';

// The original About cards: Purpose, Philosophy, Structure.
const PRINCIPLES = [
  {
    tag: '[01 // Purpose]',
    title: 'Verification over prediction',
    body: 'Modern software engineering cannot rely on probabilistic text completion. Datum Collective develops tools that ground AI synthesis in compiler checks, regression test suites, and interactive runtime sandboxes. Code is only as good as the tests that verify it.',
    footer: 'Focus: deterministic runtimes',
  },
  {
    tag: '[02 // Philosophy]',
    title: 'Uncompromising craft',
    body: 'We maintain an engineering lab ethos: zero vanity metrics, zero hollow marketing, and complete transparent access to our codebases. Every tool is published under permissive open-source licenses and evaluated on raw execution reliability.',
    footer: 'Principle: radical transparency',
  },
  {
    tag: '[03 // Structure]',
    title: 'Distributed guild',
    body: 'Datum operates as an autonomous engineering collective. We coordinate around shared technical specifications, RFCs, and high-impact open source tools rather than conventional corporate hierarchies.',
    footer: 'Governance: RFC and peer review',
  },
];

export const CollectivePage: React.FC = () => (
  <PageShell current="/collective">
    <div data-intro className="relative overflow-hidden border-b border-border bg-bg">
      <AsciiField fade="hero" />
      <Container className="relative py-16 md:py-24">
        <Label accent cursor as="p" className="mb-6">
          // Engineering collective and systems lab
        </Label>
        <h1 className="type-display text-text-primary">Collective</h1>
        <p className="type-lead measure mt-6 text-text-secondary">
          Datum Collective is an independent engineering cooperative focused on autonomous systems, verification
          runtimes, and developer tooling. We build open-source tools that validate their work against reality,
          prioritizing deterministic testing, AST integrity, and verifiable output over generative rhetoric.
        </p>
      </Container>
    </div>

    <Section id="principles">
      <SectionHeader id="principles" index="01" label="About" title="Purpose, philosophy, structure" />
      <div className="grid gap-6 md:grid-cols-3">
        {PRINCIPLES.map(({ tag, title, body, footer }) => (
          <article key={title} className="flex flex-col border border-border-strong bg-surface-1 p-6">
            <p className="type-label text-text-muted">{tag}</p>
            <h3 className="type-h4 mt-2 text-text-primary">{title}</h3>
            <p className="type-small mt-3 flex-1 text-text-secondary">{body}</p>
            <p className="type-label mt-6 border-t border-border pt-3 text-accent">{footer}</p>
          </article>
        ))}
      </div>
    </Section>

    <Section id="contribute">
      <SectionHeader id="contribute" index="02" label="Contribute" title="Contributing to Datum projects" />
      <p className="type-body measure text-text-secondary">
        We welcome pull requests, RFCs, and bug reports directly via GitHub issues across our repositories. All
        production code follows strict automated verification criteria.
      </p>
      <div className="mt-8">
        <Button href={`${RIFT_REPO}/pulls`} external>
          Open a pull request
        </Button>
      </div>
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
        <NextStep
          primary={{ label: 'Contribute on GitHub', href: ORG_URL, external: true }}
          secondary={{ label: 'See what we build', href: '/#projects' }}
        />
      </Container>
    </div>
  </PageShell>
);
