import { fireEvent, render, screen, within } from '@testing-library/react';
import { Github, Twitter } from 'lucide-react';
import { Card, CardLink } from './Card';
import { ProjectCard } from './ProjectCard';
import { MemberCard } from './MemberCard';
import { ChannelList } from './ChannelList';
import type { Member, Project } from '../../types/content';

const rift: Project = {
  number: '01',
  name: 'RIFT',
  description: 'Open-source coding agent that runs your tests, typecheck and lint after every change.',
  tags: ['TypeScript', 'MIT'],
  href: 'https://github.com/Datum-Collective/RIFT-coding-agent',
};

const longMember: Member = {
  name: 'Agralookinforsomwthing',
  handle: 'Agralookinforsomwthing',
  role: 'Core engineer',
  team: 'Development',
  projects: ['RIFT', 'MOSAIC'],
  avatarUrl: 'https://github.com/Agralookinforsomwthing.png',
  profileUrl: 'https://github.com/Agralookinforsomwthing',
};

test('ProjectCard is a single external link, in its h3, covering a card that holds the tags', () => {
  const { container } = render(<ProjectCard project={rift} />);
  expect(container.querySelectorAll('a')).toHaveLength(1);
  const link = screen.getByRole('link', { name: /^RIFT/ });
  expect(link).toHaveAttribute('href', rift.href);
  expect(link).toHaveAttribute('target', '_blank');
  expect(screen.getByRole('heading', { level: 3, name: /^RIFT/ })).toContainElement(link);
  expect(link.closest('.relative')).toContainElement(screen.getByText('MIT'));
});

test('MemberCard: long handle sits in a min-w-0 column with truncate', () => {
  render(<MemberCard member={longMember} />);
  const handle = screen.getByText('@Agralookinforsomwthing');
  expect(handle).toHaveClass('truncate');
  expect(handle.parentElement).toHaveClass('min-w-0');
  expect(screen.getByRole('heading', { level: 4 })).toHaveClass('truncate');
});

test('MemberCard: broken avatar falls back to a monogram', () => {
  const { container } = render(<MemberCard member={longMember} />);
  fireEvent.error(container.querySelector('img')!);
  expect(container.querySelector('img')).toBeNull();
  expect(screen.getByText('A')).toHaveAttribute('aria-hidden', 'true');
});

test('ChannelList renders one listitem per channel, each an external link', () => {
  render(
    <ChannelList
      channels={[
        { name: 'GitHub', handle: 'Datum-Collective', href: 'https://github.com/Datum-Collective', description: 'Source repositories.', icon: Github },
        { name: 'X', handle: '@DatumCollective', href: 'https://x.com/DatumCollective', description: 'Engineering updates.', icon: Twitter },
      ]}
    />,
  );
  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);
  for (const item of items) expect(within(item).getByRole('link')).toHaveAttribute('target', '_blank');
  expect(screen.getByRole('link', { name: /GitHub.*Datum-Collective.*opens in new tab/ })).toBeInTheDocument();
});

test('cards have no nested interactive elements', () => {
  const { container } = render(
    <>
      <ProjectCard project={rift} />
      <MemberCard member={longMember} />
      <Card>
        <CardLink href="#x">Plain</CardLink>
      </Card>
    </>,
  );
  expect(container.querySelector('a a, a button')).toBeNull();
});

test('MemberCard shows the role and the projects the person works on', () => {
  render(<MemberCard member={longMember} />);
  expect(screen.getByText('Core engineer')).toBeInTheDocument();
  const projects = screen.getByRole('list', { name: 'Projects' });
  expect(within(projects).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['RIFT', 'MOSAIC']);
});

test('MemberCard with no projects shows no project list', () => {
  render(<MemberCard member={{ ...longMember, projects: [] }} />);
  expect(screen.queryByRole('list', { name: 'Projects' })).toBeNull();
});

test('ChannelList rows show each channel description', () => {
  render(
    <ChannelList
      channels={[{ name: 'GitHub', handle: 'Datum-Collective', href: 'https://github.com/Datum-Collective', description: 'Source repositories.', icon: Github }]}
    />,
  );
  expect(screen.getByText('Source repositories.')).toBeInTheDocument();
});

test('card links are named by their own visible text (no aria-labelledby), and stretch over the card', () => {
  const { container } = render(
    <>
      <ProjectCard project={rift} />
      <MemberCard member={longMember} />
    </>,
  );
  for (const link of container.querySelectorAll('a')) {
    expect(link).not.toHaveAttribute('aria-labelledby');
    expect(link).toHaveClass('after:absolute', 'after:inset-0');
  }
  expect(screen.getByRole('link', { name: 'RIFT (opens in new tab)' }).closest('h3')).not.toBeNull();
  expect(screen.getByRole('link', { name: 'Agralookinforsomwthing (opens in new tab)' }).closest('h4')).not.toBeNull();
});

test('card focus ring is drawn on the link itself (no :has dependency)', () => {
  const { container } = render(<ProjectCard project={rift} />);
  const link = container.querySelector('a')!;
  expect(link).toHaveClass('focus-visible:after:outline-2', 'focus-visible:after:outline-accent');
  expect(container.innerHTML).not.toContain('has-[a:focus-visible]');
});
