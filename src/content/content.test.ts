import { projects } from './projects';
import { members, TEAMS } from './members';
import { epochs } from './epochs';
import { channels } from './channels';
import { INSTALL_UNIX, INSTALL_WINDOWS, RIFT_RELEASES, RIFT_REPO } from './site';

test('one project: RIFT at /rift numbered /0.1', () => {
  expect(projects).toHaveLength(1);
  expect(projects[0]).toMatchObject({ name: 'RIFT', number: '/0.1', href: '/rift' });
});

test('nine members in the four teams the founders set, each with a role', () => {
  expect(members).toHaveLength(9);
  for (const m of members) {
    expect(m.role.length).toBeGreaterThan(3);
    expect(TEAMS).toContain(m.team);
  }
  expect(members.filter((m) => m.team === 'Founders').map((m) => m.name)).toEqual(['Shivamsh', 'Dan']);
  expect(members.find((m) => m.handle === 'Pranav-Mesta')).toMatchObject({ role: 'Lead designer', team: 'Design and communications' });
});

test('project associations match the audit', () => {
  const on = (p: string) => members.filter((m) => m.projects.includes(p)).map((m) => m.name.split(' ')[0]);
  expect(on('RIFT')).toEqual(['Shivamsh', 'Dan', 'Rishikesh', 'Agrajeet']);
  expect(on('MOSAIC')).toEqual(['Dan', 'Devjeet']);
  expect(on('Cardamom')).toEqual(['Dan', 'Arjun', 'Ridhviraj']);
});

test('member URLs match their handles', () => {
  for (const m of members) {
    expect(m.profileUrl).toBe(`https://github.com/${m.handle}`);
    expect(m.avatarUrl).toBe(`https://github.com/${m.handle}.png`);
  }
});

test('members carry no invented fields (commits, badges)', () => {
  const allowed = ['name', 'handle', 'role', 'team', 'projects', 'avatarUrl', 'profileUrl'];
  for (const m of members) expect(Object.keys(m).sort()).toEqual([...allowed].sort());
});

test('exactly one current epoch, listed first', () => {
  expect(epochs[0].current).toBe(true);
  expect(epochs.filter((e) => e.current)).toHaveLength(1);
});

test('epochs pin no version numbers', () => {
  expect(JSON.stringify(epochs)).not.toMatch(/v\d+\.\d+/);
});

test('epochs carry the founders wording: MARVIN, MOSAIC, Cardamom and Emergence', () => {
  const text = JSON.stringify(epochs);
  for (const name of ['MARVIN', 'MOSAIC', 'Cardamom', 'Emergence', 'XERJ Corpus Hub']) expect(text).toContain(name);
  expect(text).not.toContain('developer-first');
  expect(epochs.map((e) => e.title)).toEqual([
    'Expanding across software, robotics and research',
    'Collective founding and first experiments',
    'Deeper systems, more capable machines',
  ]);
});

test('channels carry their original descriptions', () => {
  expect(channels[0].description).toBe('Source repositories, issues, RFCs, and collaborative development.');
  for (const c of channels) expect(c.description.length).toBeGreaterThan(10);
});

test('four external contact channels', () => {
  expect(channels.map((c) => c.name)).toEqual(['GitHub', 'X', 'LinkedIn', 'Instagram']);
  for (const c of channels) expect(c.href).toMatch(/^https:\/\//);
});

test('install commands match the RIFT README exactly', () => {
  expect(INSTALL_UNIX).toBe(
    'curl -fsSL https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install | bash',
  );
  expect(INSTALL_WINDOWS).toBe(
    'irm https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install.ps1 | iex',
  );
  expect(RIFT_RELEASES).toBe(`${RIFT_REPO}/releases`);
});

test('the current epoch period reads "Now"', () => {
  expect(epochs[0].period).toBe('Now');
});
