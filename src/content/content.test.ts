import { projects } from './projects';
import { members } from './members';
import { epochs } from './epochs';
import { channels } from './channels';
import { INSTALL_UNIX, INSTALL_WINDOWS, RIFT_RELEASES, RIFT_REPO } from './site';

test('one project: RIFT at /rift numbered /0.1', () => {
  expect(projects).toHaveLength(1);
  expect(projects[0]).toMatchObject({ name: 'RIFT', number: '/0.1', href: '/rift' });
});

test('eight members, all with the unconfirmed role "Member"', () => {
  expect(members).toHaveLength(8);
  for (const m of members) expect(m.role).toBe('Member');
});

test('member URLs match their handles', () => {
  for (const m of members) {
    expect(m.profileUrl).toBe(`https://github.com/${m.handle}`);
    expect(m.avatarUrl).toBe(`https://github.com/${m.handle}.png`);
  }
});

test('members carry no invented fields (bios, commits, badges)', () => {
  const allowed = ['name', 'handle', 'role', 'avatarUrl', 'profileUrl'];
  for (const m of members) expect(Object.keys(m).sort()).toEqual([...allowed].sort());
});

test('exactly one current epoch, listed first', () => {
  expect(epochs[0].current).toBe(true);
  expect(epochs.filter((e) => e.current)).toHaveLength(1);
});

test('epochs pin no version numbers', () => {
  expect(JSON.stringify(epochs)).not.toMatch(/v\d+\.\d+/);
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
