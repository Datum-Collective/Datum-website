import type { Project } from '../types/content';

/** The project index. Adding a project here adds it to the homepage; no layout work needed. */
export const projects: Project[] = [
  {
    number: '/0.1',
    name: 'RIFT',
    description: 'An open-source coding agent for your terminal that runs your tests instead of telling you they passed.',
    tags: ['MIT'],
    href: '/rift',
  },
];
