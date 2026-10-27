import { fireEvent, render, screen, within } from '@testing-library/react';
import { Github, Twitter } from 'lucide-react';
import { Card } from './Card';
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
  bio: 'Backend services, validation pipelines, distributed tooling.',
  avatarUrl: 'https://github.com/Agralookinforsomwthing.png',
  profileUrl: 'https://github.com/Agralookinforsomwthing',
};

test('ProjectCard is a single external link named by its project name', () => {
  render(<ProjectCard project={rift} />);
  const link = screen.getByRole('link', { name: /^RIFT/ });
  expect(link).toHaveAttribute('href', rift.href);
  expect(link).toHaveAttribute('target', '_blank');
  expect(within(link).getByRole('heading', { level: 3, name: 'RIFT' })).toBeInTheDocument();
  expect(within(link).getByText('MIT')).toBeInTheDocument();
});

test('MemberCard: long handle sits in a min-w-0 column with truncate', () => {
  render(<MemberCard member={longMember} />);
  const handle = screen.getByText('@Agralookinforsomwthing');
  expect(handle).toHaveClass('truncate');
  expect(handle.parentElement).toHaveClass('min-w-0');
  expect(screen.getByRole('heading', { level: 3 })).toHaveClass('truncate');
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
      <Card href="#x">Plain</Card>
    </>,
  );
  expect(container.querySelector('a a, a button')).toBeNull();
});

test('MemberCard shows the role and bio', () => {
  render(<MemberCard member={longMember} />);
  expect(screen.getByText('Core engineer')).toBeInTheDocument();
  expect(screen.getByText('Backend services, validation pipelines, distributed tooling.')).toBeInTheDocument();
});

test('ChannelList rows show each channel description', () => {
  render(
    <ChannelList
      channels={[{ name: 'GitHub', handle: 'Datum-Collective', href: 'https://github.com/Datum-Collective', description: 'Source repositories.', icon: Github }]}
    />,
  );
  expect(screen.getByText('Source repositories.')).toBeInTheDocument();
});
