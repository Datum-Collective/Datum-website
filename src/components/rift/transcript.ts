export type Tone = 'primary' | 'secondary' | 'muted' | 'success' | 'danger' | 'accent';

export interface TranscriptLine {
  text: string;
  tone: Tone;
}

/**
 * An example RIFT session. Commands and block formats follow the RIFT README
 * ("Install RIFT", "It verifies its own work", "It checks its own summary against the diff",
 * "The task is the interface, not the chat log"): you run `rift` in a project and describe the change.
 */
export const TRANSCRIPT: TranscriptLine[] = [
  { text: '$ cd your-project', tone: 'secondary' },
  { text: '$ rift', tone: 'primary' },
  { text: 'TASK ──────────────────────────────────', tone: 'muted' },
  { text: '  Add retry logic to the API client', tone: 'primary' },
  { text: 'PLAN ──────────────────────────────────', tone: 'muted' },
  { text: '  ✓ 1. Add the retry helper        src/retry.ts', tone: 'secondary' },
  { text: '  ✓ 2. Wire it into the client     src/client.ts', tone: 'secondary' },
  { text: '  ✓ 3. Cover it with tests         test/retry.test.ts', tone: 'secondary' },
  { text: 'EXECUTION ─────────────────────────────', tone: 'muted' },
  { text: '  ✓ Editing 4 files                          8.4s', tone: 'secondary' },
  { text: 'VERIFICATION ──────────────────────────', tone: 'muted' },
  { text: '  ✓ bun run typecheck                        1.2s', tone: 'success' },
  { text: '  ✗ bun test                               failed', tone: 'danger' },
  { text: '  ● Fixing the failing test, re-running…', tone: 'accent' },
  { text: '  ✓ bun test                                 3.1s', tone: 'success' },
  { text: '  ✓ bun run lint                             0.8s', tone: 'success' },
  { text: '  ✓ Summary matches the diff', tone: 'success' },
];
