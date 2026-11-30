import type { Member, Team } from '../types/content';

// Roles, teams and project associations as set by the founders (Nov 2026 audit).
const member = (name: string, handle: string, role: string, team: Team, projects: string[] = []): Member => ({
  name,
  handle,
  role,
  team,
  projects,
  avatarUrl: `https://github.com/${handle}.png`,
  profileUrl: `https://github.com/${handle}`,
});

/** Display order of the teams on Home. */
export const TEAMS: Team[] = ['Founders', 'Development', 'Research', 'Design and communications'];

export const members: Member[] = [
  member('Shivamsh', 'shiv207', 'Co-founder · Development lead', 'Founders', ['RIFT']),
  member('Dan', 'danvraz', 'Co-founder · Research lead', 'Founders', ['RIFT', 'MOSAIC', 'Cardamom']),
  member('Rishikesh Yadav', 'rishikeshyadavv', 'Software developer', 'Development', ['RIFT']),
  member('Agrajeet', 'Agralookinforsomwthing', 'Principal engineer', 'Development', ['RIFT']),
  member('Devjeet Singh', 'Dev-dub', 'Core research', 'Research', ['MOSAIC']),
  member('Arjun Nasalwai', 'kaiser-alsiphet', 'Core research', 'Research', ['Cardamom']),
  member('Ridhviraj', 'ridhvi77', 'Core research', 'Research', ['Cardamom']),
  member('Pranav Mesta', 'Pranav-Mesta', 'Lead designer', 'Design and communications'),
  member('Deepak', 'Pdeeppyy', 'Content and socials', 'Design and communications'),
];
