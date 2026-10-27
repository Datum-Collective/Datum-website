import type { Member } from '../types/content';

// Roles stay "Member" until each person confirms their own (see the phase 2 spec, open items).
const member = (name: string, handle: string): Member => ({
  name,
  handle,
  role: 'Member',
  avatarUrl: `https://github.com/${handle}.png`,
  profileUrl: `https://github.com/${handle}`,
});

export const members: Member[] = [
  member('Shivamsh', 'shiv207'),
  member('Dan', 'danvraz'),
  member('Rishikesh Yadav', 'rishikeshyadavv'),
  member('Devjeet Singh', 'Dev-dub'),
  member('Arjun Nasalwai', 'kaiser-alsiphet'),
  member('Ridhviraj', 'ridhvi77'),
  member('Agralookinforsomwthing', 'Agralookinforsomwthing'),
  member('Pdeeppyy', 'Pdeeppyy'),
];
