import { projects } from './projects';
import { members } from './members';
import { epochs } from './epochs';
import { channels } from './channels';
import { INSTALL_UNIX, INSTALL_WINDOWS, RIFT_RELEASES, RIFT_REPO } from './site';

test('one project: RIFT at /rift numbered /0.1', () => {
  expect(projects).toHaveLength(1);
  expect(projects[0]).toMatchObject({ name: 'RIFT', number: '/0.1', href: '/rift' });
});

test('eight members, each with the role and bio from the original site', () => {
  expect(members).toHaveLength(8);
  for (const m of members) {
    expect(m.role.length).toBeGreaterThan(3);
    expect(m.bio.length).toBeGreaterThan(10);
  }
  expect(members[0]).toMatchObject({ name: 'Shivamsh', role: 'Core systems and founder' });
});

test('member URLs match their handles', () => {
  for (const m of members) {
    expect(m.profileUrl).toBe(`https://github.com/${m.handle}`);
    expect(m.avatarUrl).toBe(`https://github.com/${m.handle}.png`);
  }
});

test('members carry no invented fields (bios, commits, badges)', () => {
  const allowed = ['name', 'handle', 'role', 'bio', 'avatarUrl', 'profileUrl'];
  for (const m of members) expect(Object.keys(m).sort()).toEqual([...allowed].sort());
});

test('exactly one current epoch, listed first', () => {
  expect(epochs[0].current).toBe(true);
  expect(epochs.filter((e) => e.current)).toHaveLength(1);
});

test('epochs pin no version numbers', () => {
  expect(JSON.stringify(epochs)).not.toMatch(/v\d+\.\d+/);
});

test('epochs keep the original wording', () => {
  expect(epochs[0].title).toBe('Closed-loop verification runtimes');
  expect(epochs[0].milestones).toContain('Headless browser runtime execution with error log capture');
  expect(epochs[1].title).toBe('Collective founding and agentic exploration');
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
