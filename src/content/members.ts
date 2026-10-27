import type { Member } from '../types/content';

// Roles and bios as written on the original site by the team.
const member = (name: string, handle: string, role: string, bio: string): Member => ({
  name,
  handle,
  role,
  bio,
  avatarUrl: `https://github.com/${handle}.png`,
  profileUrl: `https://github.com/${handle}`,
});

export const members: Member[] = [
  member('Shivamsh', 'shiv207', 'Core systems and founder', 'Agent runtime harness, deterministic testing protocols, verification loop toolchains.'),
  member('Dan', 'danvraz', 'Core research and systems', 'Agent runtime, feedback loop orchestration, developer experience.'),
  member('Rishikesh Yadav', 'rishikeshyadavv', 'Core engineer and systems', 'Autonomous systems, frontend architecture, interactive tooling.'),
  member('Devjeet Singh', 'Dev-dub', 'Core engineer', 'System integrations, AST pipelines, test infrastructure.'),
  member('Arjun Nasalwai', 'kaiser-alsiphet', 'Core engineer', 'Infrastructure, tooling runtimes, compiler interfaces.'),
  member('Ridhviraj', 'ridhvi77', 'Core research', 'Agent evaluation, synthetic test harnesses, model grounding.'),
  member('Agralookinforsomwthing', 'Agralookinforsomwthing', 'Core engineer', 'Backend services, validation pipelines, distributed tooling.'),
  member('Pdeeppyy', 'Pdeeppyy', 'Engineer and contributor', 'OpenCode modules, runtime tooling, developer workflows.'),
];
