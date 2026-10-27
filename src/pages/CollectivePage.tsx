import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { Label } from '../components/ui/Label';
import { Link } from '../components/ui/Link';
import { MemberCard } from '../components/ui/MemberCard';
import { Disclosure } from '../components/ui/Disclosure';
import { NextStep } from '../components/ui/NextStep';
import { members } from '../content/members';
import { epochs } from '../content/epochs';
import { ORG_URL } from '../content/site';

const PRINCIPLES = [
  ['Verification over prediction', 'A tool is only as good as the checks that prove it works.'],
  ['Open by default', 'Code, decisions, and mistakes are public. Everything ships under permissive licences.'],
  ['No vanity metrics', "We report what's real, or nothing."],
];

export const CollectivePage: React.FC = () => (
  <PageShell current="/collective">
    <div className="border-b border-border">
      <Container className="py-16 md:py-24">
        <Label accent as="p" className="mb-6">
          // The collective
        </Label>
        <h1 className="type-display text-text-primary">Collective</h1>
        <p className="type-lead measure mt-6 text-text-secondary">
          Datum is an independent engineering collective. We build open-source tools, decide in the open, and hold our
          own work to the same standard we ask of our software: show the evidence.
        </p>
      </Container>
    </div>

    <Section id="principles">
      <SectionHeader id="principles" index="01" label="Principles" title="How we decide what's good" />
      <div className="grid border-t border-border-strong md:grid-cols-3">
        {PRINCIPLES.map(([title, body]) => (
          <div key={title} className="border-b border-border-strong py-6 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0">
            <h3 className="type-h4 text-text-primary">{title}</h3>
            <p className="type-body mt-2 text-text-secondary">{body}</p>
          </div>
        ))}
      </div>
    </Section>

    <Section id="how-we-work">
      <SectionHeader id="how-we-work" index="02" label="How we work" title="Specs first, then code" />
      <p className="type-body measure text-text-secondary">
        We coordinate through written proposals (RFCs) and peer review, not job titles. Anyone can open a proposal; work
        starts once it's been reviewed.
      </p>
      <p className="type-body mt-6">
        <Link href={ORG_URL} external>
          Read our proposals on GitHub
        </Link>
      </p>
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
