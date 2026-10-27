import type { Epoch } from '../types/content';

export const epochs: Epoch[] = [
  {
    id: 'epoch-02',
    tag: 'Epoch 02',
    title: 'Closed-loop verification',
    period: 'Now · 2026',
    current: true,
    description:
      'Moving coding agents from text completion to running real checks in real runtimes. The focus is on making RIFT stable, driving real browsers, and catching claims the code does not back up.',
    milestones: [
      'RIFT public releases, built on OpenCode',
      'Headless browser runs that capture console errors',
      'Checking agent summaries against the git diff',
      'Test, typecheck and lint results fed straight back to the agent',
    ],
  },
  {
    id: 'epoch-01',
    tag: 'Epoch 01',
    title: 'Founding',
    period: '2025',
    current: false,
    description:
      'Datum Collective forms as an engineering lab. We studied how AI code generation fails, compared test-driven repair approaches, and prototyped the first RIFT harness.',
    milestones: [
      'Engineering charter drafted',
      'First prototypes of self-correcting coding loops',
      'Architecture specification for RIFT',
      'Open-source release on GitHub',
    ],
  },
  {
    id: 'epoch-03',
    tag: 'Epoch 03',
    title: 'Repo-scale refactoring',
    period: 'Next',
    current: false,
    description:
      'Long-running refactors across whole repositories, hooks for formal verification, and several agents agreeing on a change before it lands.',
    milestones: [
      'Formal verification hooks and type-level invariants',
      'Agreement protocols for multi-agent changes in high-stakes codebases',
      'Repository-wide architecture changes, continuously checked',
    ],
  },
];
