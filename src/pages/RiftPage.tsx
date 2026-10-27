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

const STEPS = [
  ['Plan', 'Reads the code and plans the work.'],
  ['Edit', 'Makes the change across your files.'],
  ['Verify', "Runs your project's own tests, typechecker and linter, and shows the real output."],
  ['Check the claims', "Compares what it says it did with the actual git diff, and flags anything the diff doesn't back up."],
];

const DIFFERENT = [
  ['It shows, not tells', "Tasks end with real check output, or a plain statement that it couldn't check."],
  ['Any model', 'Claude, GPT, Gemini, Llama, Mistral, DeepSeek, or local models, with no subscription tied to the tool.'],
  ['Open and auditable', 'MIT licensed and readable end to end. Sessions can be shared as a link with diffs and results.'],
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
          <Label accent as="p" className="mb-6">
            /0.1 Project
          </Label>
          <h1 className="type-display text-text-primary">RIFT</h1>
          <p className="type-lead measure mt-6 text-text-secondary">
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
        </Container>
      </div>

      <Section id="how-it-works">
        <SectionHeader id="how-it-works" index="01" label="How it works" title="Describe the change. RIFT proves it." />
        <ol className="mb-12 grid border-t border-border-strong md:grid-cols-4">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="border-b border-border-strong py-6 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0">
              <p className="type-label text-accent">{`0${i + 1}`}</p>
              <h3 className="type-h4 mt-2 text-text-primary">{title}</h3>
              <p className="type-small mt-2 text-text-secondary">{body}</p>
            </li>
          ))}
        </ol>
        <RiftDemo />
      </Section>

      <Section id="different">
        <SectionHeader id="different" index="02" label="Why RIFT" title="Built to be checked" />
        <div className="grid border-t border-border-strong md:grid-cols-3">
          {DIFFERENT.map(([title, body]) => (
            <div key={title} className="border-b border-border-strong py-6 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0">
              <h3 className="type-h4 text-text-primary">{title}</h3>
              <p className="type-body mt-2 text-text-secondary">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="install">
        <SectionHeader id="install" index="03" label="Install" title="One command. No dependencies." />
        <div className="space-y-6">
          <CodeBlock label="macOS, Linux, WSL, Git Bash" code={INSTALL_UNIX} />
          <CodeBlock label="Windows (PowerShell)" prompt=">" code={INSTALL_WINDOWS} />
          <CodeBlock label="Then, in your project" code="cd your-project && rift" />
        </div>
        <p className="type-small measure mt-6 text-text-muted">
          Downloads one self-contained binary. Update with <code className="type-code text-text-secondary">rift upgrade</code>,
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
            <Button href="/collective">Meet the people behind RIFT</Button>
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
