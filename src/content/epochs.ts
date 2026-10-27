import type { Epoch } from '../types/content';

// Original wording from the first site, in sentence case.
export const epochs: Epoch[] = [
  {
    id: 'epoch-02',
    tag: 'Epoch 02',
    title: 'Closed-loop verification runtimes',
    period: 'Current · 2026',
    current: true,
    description:
      'Transitioning AI software agents from naive text autocomplete to deterministic runtime execution and self-testing environments. Core focus on RIFT engine stabilization, browser telemetry integration, and zero-hallucination verification loops.',
    milestones: [
      'RIFT release baseline with OpenCode integration',
      'Headless browser runtime execution with error log capture',
      'Automated git diff verification layer against agent summaries',
      'Direct test runner feedback hooks with AST integrity validation',
    ],
  },
  {
    id: 'epoch-01',
    tag: 'Epoch 01',
    title: 'Collective founding and agentic exploration',
    period: '2025',
    current: false,
    description:
      'Formation of Datum Collective as a developer-first engineering lab. Investigated failure modes in LLM code generation, benchmarked test-driven repair architectures, and prototyped the initial RIFT runtime harness.',
    milestones: [
      'Datum Collective engineering charter drafted',
      'Initial prototypes of self-healing coding feedback loops',
      'Architecture specification for RIFT coding agent',
      'Open-source repository release on GitHub',
    ],
  },
  {
    id: 'epoch-03',
    tag: 'Epoch 03',
    title: 'Autonomous repo-level refactoring',
    period: 'Future horizon',
    current: false,
    description:
      'Long-horizon multi-crate refactoring pipelines, formal proof verification hooks, and multi-agent coordination with strict mechanical consensus.',
    milestones: [
      'Formal verification hooks and type-theoretic invariants',
      'Multi-agent consensus protocols for high-stakes codebases',
      'Continuous repo-wide architectural synthesis',
    ],
  },
];
