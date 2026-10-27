import React from 'react';
import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import tokensCss from '../styles/tokens.css?raw';
import { contrastRatio, readTokens } from '../lib/contrast';
import { SkipLink } from '../components/layout/SkipLink';
import { Nav } from '../components/layout/Nav';
import { Footer } from '../components/layout/Footer';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { Button } from '../components/ui/Button';
import { Link } from '../components/ui/Link';
import { Label } from '../components/ui/Label';
import { Tag } from '../components/ui/Tag';
import { StatusDot } from '../components/ui/StatusDot';
import { CodeBlock } from '../components/ui/CodeBlock';
import { Disclosure } from '../components/ui/Disclosure';
import { TerminalWindow } from '../components/ui/TerminalWindow';
import { ProjectCard } from '../components/ui/ProjectCard';
import { MemberCard } from '../components/ui/MemberCard';
import { ChannelList } from '../components/ui/ChannelList';
import { AsciiField } from '../components/ascii/AsciiField';
import type { Channel, Member, Project } from '../types/content';

const tokens = readTokens(tokensCss);
const colorTokens = Object.entries(tokens)
  .filter(([name]) => name.startsWith('--color-'))
  .map(([name, value]) => ({ name: name.replace('--color-', ''), value }));

const TYPE_STYLES: { name: string; spec: string; sample: string }[] = [
  { name: 'display', spec: 'Plex Sans 500 · 36–56px', sample: 'Tools for a more capable tomorrow.' },
  { name: 'h2', spec: 'Plex Sans 500 · 28–36px', sample: 'About the collective' },
  { name: 'h3', spec: 'Plex Sans 500 · 20px', sample: 'RIFT' },
  { name: 'h4', spec: 'Plex Sans 500 · 17px', sample: 'Shivamsh' },
  { name: 'lead', spec: 'Plex Mono 400 · 16px', sample: 'An independent engineering collective building open-source verification tools.' },
  { name: 'body', spec: 'Plex Mono 400 · 15px', sample: 'RIFT runs your tests, typecheck and lint after every change, then checks its own summary against the git diff.' },
  { name: 'small', spec: 'Plex Mono 400 · 13px', sample: 'Agent runtime, feedback loop orchestration, developer experience.' },
  { name: 'label', spec: 'Plex Mono 500 · 12px · caps', sample: '01 / About' },
  { name: 'code', spec: 'Plex Mono 400 · 14px', sample: 'rift review --suite full' },
];

const SPACING = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128];

const INSTALL =
  'curl -fsSL https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install | bash';

const rift: Project = {
  number: '01',
  name: 'RIFT',
  description: 'Open-source coding agent that runs your tests, typecheck and lint after every change.',
  tags: ['TypeScript', 'MIT'],
  href: 'https://github.com/Datum-Collective/RIFT-coding-agent',
};

const members: Member[] = [
  {
    name: 'Shivamsh',
    handle: 'shiv207',
    role: 'Core systems',
    avatarUrl: 'https://github.com/shiv207.png',
    profileUrl: 'https://github.com/shiv207',
  },
  {
    name: 'Agralookinforsomwthing',
    handle: 'Agralookinforsomwthing',
    role: 'Core engineer',
    avatarUrl: 'https://github.com/Agralookinforsomwthing.png',
    profileUrl: 'https://github.com/Agralookinforsomwthing',
  },
];

const channels: Channel[] = [
  { name: 'GitHub', handle: 'Datum-Collective', href: 'https://github.com/Datum-Collective', icon: Github },
  { name: 'X', handle: '@DatumCollective', href: 'https://x.com/DatumCollective', icon: Twitter },
  { name: 'LinkedIn', handle: 'Datum Collective', href: 'https://www.linkedin.com/company/datum-collective/', icon: Linkedin },
  { name: 'Instagram', handle: '@datum.blog', href: 'https://www.instagram.com/datum.blog/', icon: Instagram },
];

const NAV = [
  { label: 'Color', href: '#color', sectionId: 'color' },
  { label: 'Type', href: '#type', sectionId: 'type' },
  { label: 'Components', href: '#buttons', sectionId: 'buttons' },
  { label: 'ASCII', href: '#ascii', sectionId: 'ascii' },
];

const SECTIONS: { id: string; label: string; title: string }[] = [
  { id: 'color', label: 'Color', title: 'Color' },
  { id: 'type', label: 'Type', title: 'Type' },
  { id: 'spacing', label: 'Spacing', title: 'Spacing' },
  { id: 'buttons', label: 'Buttons', title: 'Buttons' },
  { id: 'links', label: 'Links', title: 'Links' },
  { id: 'tags', label: 'Tags', title: 'Tags and status' },
  { id: 'terminal', label: 'Terminal', title: 'Terminal window' },
  { id: 'code', label: 'Code', title: 'Code block' },
  { id: 'disclosure', label: 'Disclosure', title: 'Disclosure' },
  { id: 'cards', label: 'Cards', title: 'Cards' },
  { id: 'channels', label: 'Channels', title: 'Channels' },
  { id: 'ascii', label: 'ASCII', title: 'ASCII field' },
];

const header = (id: string) => {
  const index = SECTIONS.findIndex((s) => s.id === id);
  const s = SECTIONS[index];
  return <SectionHeader id={s.id} index={String(index + 1).padStart(2, '0')} label={s.label} title={s.title} />;
};

export const SystemPage: React.FC = () => (
  <>
    <SkipLink />
    <Nav items={NAV} brandHref="/" />
    <main id="main">
      <div className="border-b border-border">
        <Container className="py-16 md:py-24">
          <Label accent as="p" className="mb-4">
            // Phase 1
          </Label>
          <h1 className="type-display text-text-primary">Datum design system</h1>
          <p className="type-lead measure mt-6 text-text-secondary">
            Every token and component the site is built from, in all of its states. Edit a value in{' '}
            <code className="type-code text-text-primary">src/styles/tokens.css</code> and this page updates.
          </p>
        </Container>
      </div>

      <Section id="color">
        {header('color')}
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {colorTokens.map(({ name, value }) => (
            <li key={name} className="border border-border-strong">
              <div className="h-20 border-b border-border-strong" style={{ background: value }} />
              <div className="p-4">
                <p className="type-h4 text-text-primary">{name}</p>
                <p className="type-small text-text-secondary">{value}</p>
                <p className="type-small text-text-muted">
                  <span className="sr-only">Contrast on page background: </span>
                  {`${contrastRatio(value, tokens['--color-bg']).toFixed(2)}:1`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="type">
        {header('type')}
        <ul className="divide-y divide-border-strong border-y border-border-strong">
          {TYPE_STYLES.map(({ name, spec, sample }) => (
            <li key={name} className="grid gap-2 py-6 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-3">
                <p className="type-small text-text-primary">{`type-${name}`}</p>
                <p className="type-small text-text-muted">{spec}</p>
              </div>
              <p className={`type-${name} text-text-primary md:col-span-9 break-words`}>{sample}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="spacing">
        {header('spacing')}
        <ul className="space-y-3">
          {SPACING.map((px) => (
            <li key={px} className="flex items-center gap-4">
              <span className="type-small w-16 shrink-0 text-text-muted">{`${px}px`}</span>
              <span className="h-3 bg-accent" style={{ width: px }} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="buttons">
        {header('buttons')}
        <div className="space-y-6">
          {(['md', 'sm'] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-4">
              <span className="type-small w-16 text-text-muted">{size}</span>
              <Button variant="primary" size={size} scramble>
                Install RIFT
              </Button>
              <Button variant="secondary" size={size} href="https://github.com/Datum-Collective" external>
                GitHub
              </Button>
              <Button variant="ghost" size={size}>
                Read the RFCs
              </Button>
            </div>
          ))}
        </div>
      </Section>

      <Section id="links">
        {header('links')}
        <p className="type-body measure text-text-secondary">
          RIFT is a fork of{' '}
          <Link href="https://github.com/sst/opencode" external>
            OpenCode
          </Link>
          , released under the MIT license. Read more in the <Link href="#cards">project index</Link>.
        </p>
      </Section>

      <Section id="tags">
        {header('tags')}
        <div className="flex flex-wrap items-center gap-3">
          <Tag>v0.4.0</Tag>
          <Tag>MIT</Tag>
          <Tag>TypeScript</Tag>
          <StatusDot status="success">42 passed</StatusDot>
          <StatusDot status="danger">1 failed</StatusDot>
          <Label>Metadata label</Label>
          <Label accent>Accent label</Label>
        </div>
      </Section>

      <Section id="terminal">
        {header('terminal')}
        <TerminalWindow
          title="~/workspace/rift"
          tabs={[
            {
              id: 'log',
              label: 'Live log',
              content: (
                <div className="space-y-1">
                  <p className="text-text-primary">&gt; rift review --suite full</p>
                  <p className="text-text-secondary">→ Running npm run lint</p>
                  <p className="text-success">✓ 42 passed</p>
                  <p className="text-danger">✗ 1 failed: handles backpressure under load</p>
                  <p className="text-text-secondary">→ Fixing, re-running…</p>
                </div>
              ),
            },
            {
              id: 'diff',
              label: 'Git diff',
              content: (
                <div className="space-y-1 whitespace-pre">
                  <p className="text-text-muted">@@ -82,7 +82,9 @@</p>
                  <p className="text-danger">-    if (this.queue.length &gt; 100) return 429;</p>
                  <p className="text-success">+    if (this.queue.isSaturated()) {'{'}</p>
                  <p className="text-success">+      await this.backoffAndDrain();</p>
                  <p className="text-success">+    {'}'}</p>
                </div>
              ),
            },
            {
              id: 'config',
              label: 'rift.toml',
              content: (
                <div className="space-y-1">
                  <p className="text-text-muted"># rift.toml</p>
                  <p>[agent]</p>
                  <p>
                    strict_mode = <span className="text-accent">true</span>
                  </p>
                </div>
              ),
            },
          ]}
        />
      </Section>

      <Section id="code">
        {header('code')}
        <CodeBlock code={INSTALL} label="Install" />
      </Section>

      <Section id="disclosure">
        {header('disclosure')}
        <div className="border-t border-border-strong">
          <Disclosure id="d-epoch-02" defaultOpen summary={<span className="type-h3">Epoch 02 · Closed-loop verification</span>}>
            <p className="type-body measure text-text-secondary">
              Moving coding agents from text completion to running real tests in real runtimes.
            </p>
          </Disclosure>
          <Disclosure id="d-epoch-01" summary={<span className="type-h3">Epoch 01 · Founding</span>}>
            <p className="type-body measure text-text-secondary">The collective forms and prototypes the RIFT harness.</p>
          </Disclosure>
        </div>
      </Section>

      <Section id="cards">
        {header('cards')}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-6 lg:col-span-4">
            <ProjectCard project={rift} />
          </div>
          <div className="grid gap-6 md:col-span-6 lg:col-span-4">
            {members.map((m) => (
              <MemberCard key={m.handle} member={m} />
            ))}
          </div>
        </div>
      </Section>

      <Section id="channels">
        {header('channels')}
        <ChannelList channels={channels} />
      </Section>

      <Section id="ascii">
        {header('ascii')}
        <div className="relative h-80 overflow-hidden border border-border-strong">
          <AsciiField />
        </div>
      </Section>
    </main>
    <Footer />
  </>
);
