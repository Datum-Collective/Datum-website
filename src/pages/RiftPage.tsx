import React, { useState } from 'react';
import { PageShell } from '../components/layout/PageShell';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { SectionHeader } from '../components/layout/SectionHeader';
import { Label } from '../components/ui/Label';
import { Tag } from '../components/ui/Tag';
import { Button } from '../components/ui/Button';
import { Link } from '../components/ui/Link';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ReleaseList } from '../components/ui/ReleaseList';
import { RiftDemo } from '../components/rift/RiftDemo';
import { useLatestVersion } from '../lib/releases';
import { INSTALL_UNIX, INSTALL_WINDOWS, OPENCODE_URL, RIFT_REPO } from '../content/site';

// The four outcome cards from the original site, with their ASCII diagrams.
const STEPS = [
  {
    title: 'Builds real changes',
    body: 'Across your entire codebase with full AST and dependency awareness.',
    art: '[ === CODE === ]\n     ▼     ▲\n[ === DIFF === ]',
  },
  {
    title: 'Tests and validates',
    body: 'Executes test binaries and validates output instead of trusting self-predictions.',
    art: '( ( ( O ) ) )\n  VALIDATE',
  },
  {
    title: 'Fixes issues and improves',
    body: 'Feeds compiler, lint, and test errors straight back into self-healing correction loops.',
    art: '[!] ISSUE DETECTED\n  ↳ REPAIR & RETRY',
  },
  {
    title: 'Production-ready output',
    body: 'Verified changes you can merge and ship to production with high confidence.',
    art: '[ PRODUCTION BUILD ]\n     STATUS: OK',
  },
];

// The original three capability cards, plus two from the RIFT README.
const DIFFERENT = [
  ['[01 // Execution]', 'Runs actual tests', 'Executes project test, typecheck, and lint binaries, displaying raw stdout instead of simulated claims.'],
  ['[02 // Cross-check]', 'Git diff validation', 'Validates internal summaries directly against git diff, rejecting hallucinated or unsupported claims.'],
  ['[03 // Browser drive]', 'Live console intercept', 'Drives a headless browser instance to trap runtime console exceptions that screenshots cannot detect.'],
  ['[04 // Models]', 'Any model', 'Claude, GPT, Gemini, Llama, Mistral, DeepSeek, or local models, with no subscription tied to the tool.'],
  ['[05 // Open source]', 'Open and auditable', 'MIT licensed and readable end to end. Sessions can be shared as a link with diffs and results.'],
];

/** Primary end-of-page action: copies the macOS/Linux install command, with the same feedback as CodeBlock. */
const CopyInstall: React.FC = () => {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(INSTALL_UNIX);
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return (
    <div>
      <Button variant="primary" onClick={copy}>
        Copy install command
      </Button>
      <p role="status" aria-live="polite" className={`type-small mt-2 ${state === 'failed' ? 'text-danger' : 'text-success'}`}>
        {state === 'copied' ? 'Copied' : state === 'failed' ? "Couldn't copy. Select the text instead." : ''}
      </p>
    </div>
  );
};

export const RiftPage: React.FC = () => {
  const version = useLatestVersion();
  return (
    <PageShell current="/rift">
      <div data-intro className="border-b border-border">
        <Container className="py-16 md:py-24">
          {/* The original poster strip. */}
          <div className="type-label mb-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border pb-4 text-text-muted">
            <span>
              <span className="text-text-primary">Datum Collective</span> // Tools for a more capable tomorrow
            </span>
            <span className="flex gap-3">
              <span aria-hidden="true">+</span>
              <span>Open source by engineers, for engineers</span>
              <span aria-hidden="true">+</span>
            </span>
          </div>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Label accent cursor as="p" className="mb-6">
                /0.1 Datum product
              </Label>
              <h1 className="type-display text-text-primary">RIFT</h1>
              <p className="type-h3 mt-4 text-text-primary">
                A coding agent that verifies its work. <span className="text-accent">&gt;_</span>
              </p>
              <p className="type-lead measure mt-4 text-text-secondary">
                An open-source AI coding agent for your terminal that runs your tests instead of telling you they passed.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Tag>MIT</Tag>
                <Tag>macOS · Linux · Windows</Tag>
                <Tag>Built on OpenCode</Tag>
                {version && <Tag>{version}</Tag>}
              </div>
              <div className="mt-10 flex flex-wrap gap-4">
                <Button variant="primary" href="#install" scramble>
                  Install
                </Button>
                <Button href={RIFT_REPO} external>
                  View on GitHub
                </Button>
              </div>
            </div>
            {/* The original pixel banner, in its asset frame. */}
            <figure className="border border-border-strong bg-surface-1 p-3 lg:col-span-6">
              <figcaption className="type-label mb-3 flex justify-between gap-4 text-text-muted">
                <span>RIFT_CORE_BANNER :: ASSET_V1</span>
                <span className="hidden sm:inline">PROJECT ID: 01-RIFT</span>
              </figcaption>
              <img
                src="/rift-banner.svg"
                alt="RIFT pixel banner"
                width={576}
                height={192}
                className="h-auto w-full border border-border"
              />
            </figure>
          </div>
        </Container>
      </div>

      <Section id="how-it-works">
        <SectionHeader id="how-it-works" index="01" label="How it works" title="Describe the change. RIFT proves it." />
        <ol className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ title, body, art }, i) => (
            <li key={title} className="flex flex-col border border-border-strong bg-surface-1 p-4">
              <div className="flex items-center justify-between">
                <span className="type-label text-text-primary">{`0${i + 1}`}</span>
                <span aria-hidden="true" className="type-label text-text-muted">
                  +
                </span>
              </div>
              <pre aria-hidden="true" className="type-small my-4 flex h-20 items-center justify-center border border-border bg-bg text-text-muted">
                {art}
              </pre>
              <h3 className="type-h4 text-text-primary">{title}</h3>
              <p className="type-small mt-2 text-text-secondary">{body}</p>
              <span aria-hidden="true" className="type-small mt-4 text-text-muted">
                &gt;_
              </span>
            </li>
          ))}
        </ol>
        <RiftDemo />
      </Section>

      <Section id="different">
        <SectionHeader id="different" index="02" label="Why RIFT" title="Built to be checked" />
        <ul className="border-t border-border-strong">
          {DIFFERENT.map(([tag, title, body]) => (
            <li key={title} className="grid gap-2 border-b border-border-strong py-6 md:grid-cols-12 md:gap-6">
              <p className="type-label text-accent md:col-span-3">{tag}</p>
              <h3 className="type-h4 text-text-primary md:col-span-3">{title}</h3>
              <p className="type-body text-text-secondary md:col-span-6">{body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="install">
        <SectionHeader id="install" index="03" label="Install" title="One command. No dependencies." />
        <div className="space-y-6">
          <CodeBlock label="macOS, Linux, WSL, Git Bash" code={INSTALL_UNIX} />
          <CodeBlock label="Windows (PowerShell)" prompt=">" code={INSTALL_WINDOWS} />
          <CodeBlock label="Then, in your project" code="cd your-project && rift" />
        </div>
        <p className="type-small measure mt-6 text-text-muted">
          Requires curl and bash on macOS, Linux, WSL and Git Bash, or PowerShell on Windows. Downloads one
          self-contained binary. Update with <code className="type-code text-text-secondary">rift upgrade</code>,
          remove with <code className="type-code text-text-secondary">rift uninstall</code>.
        </p>
      </Section>

      <Section id="releases">
        <SectionHeader id="releases" index="04" label="Releases" title="Recent releases" />
        <ReleaseList limit={5} />
      </Section>

      <div className="border-t border-border">
        <Container className="py-16 md:py-24">
          <div className="flex flex-wrap items-start gap-4">
            <CopyInstall />
            <Button href="/#members">Meet the people behind RIFT</Button>
          </div>
          <p className="type-small mt-8 text-text-muted">
            RIFT is a fork of{' '}
            <Link href={OPENCODE_URL} external>
              OpenCode
            </Link>
            . Most of its code is theirs.
          </p>
        </Container>
      </div>
    </PageShell>
  );
};
