import { render, screen, within } from '@testing-library/react';
import { MotionProvider } from '../context/MotionContext';
import { PageShell } from './layout/PageShell';
import { ProjectIndex } from './ui/ProjectIndex';
import { PeopleRow } from './ui/PeopleRow';
import { NextStep } from './ui/NextStep';
import type { Member, Project } from '../types/content';

const project = (n: string, name: string): Project => ({
  number: n,
  name,
  description: `${name} does a thing.`,
  tags: ['MIT'],
  href: `/${name.toLowerCase()}`,
});
const person = (handle: string): Member => ({
  name: handle,
  handle,
  role: 'Member',
  bio: 'Builds things.',
  avatarUrl: `https://github.com/${handle}.png`,
  profileUrl: `https://github.com/${handle}`,
});

test('PageShell renders skip link, nav, main#main and the footer contact section', () => {
  render(
    <MotionProvider>
      <PageShell current="/rift">
        <h1>Body</h1>
      </PageShell>
    </MotionProvider>,
  );
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Body' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Contact' })).toBeInTheDocument();
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  expect(within(desktop).getByRole('link', { name: 'RIFT' })).toHaveAttribute('aria-current', 'page');
});

test('ProjectIndex row is one internal link named by the project', () => {
  render(<ProjectIndex projects={[project('/0.1', 'RIFT')]} />);
  const link = screen.getByRole('link', { name: 'RIFT' });
  expect(link).toHaveAttribute('href', '/rift');
  expect(link).not.toHaveAttribute('target');
  const row = link.closest('li')!;
  expect(within(row).getAllByRole('link')).toHaveLength(1);
  expect(within(row).getByText('/0.1')).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 3, name: 'RIFT' })).toContainElement(link);
});

test('ProjectIndex renders one row per project', () => {
  render(<ProjectIndex projects={[project('/0.1', 'RIFT'), project('/0.2', 'Next')]} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});

test('PeopleRow caption counts the members passed in', () => {
  render(<PeopleRow members={[person('a'), person('b'), person('c')]} />);
  expect(screen.getByText('3 engineers, building in the open.')).toBeInTheDocument();
  expect(within(screen.getByRole('list', { name: 'Members' })).getAllByRole('img')).toHaveLength(3);
});

test('NextStep renders exactly one primary action', () => {
  const { container } = render(
    <NextStep
      primary={{ label: 'Explore RIFT', href: '/rift' }}
      secondary={{ label: 'GitHub', href: 'https://github.com/Datum-Collective', external: true }}
    />,
  );
  expect(container.querySelectorAll('.bg-primary-fill')).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'Explore RIFT' })).toHaveAttribute('href', '/rift');
  expect(screen.getByRole('link', { name: 'GitHub (opens in new tab)' })).toHaveAttribute('target', '_blank');
});

test('PageShell puts the cursor ASCII field behind the page content', () => {
  const { container } = render(
    <MotionProvider>
      <PageShell>
        <p>Body</p>
      </PageShell>
    </MotionProvider>,
  );
  expect(container.querySelector('canvas.fixed[aria-hidden="true"]')).not.toBeNull();
  expect(screen.getByRole('main')).toHaveClass('relative', 'z-10');
  expect(screen.getByRole('contentinfo').parentElement).toHaveClass('relative', 'z-10');
});

test('project index rows are named by the visible project name and stretch over the row', () => {
  render(<ProjectIndex projects={[project('/0.1', 'RIFT')]} />);
  const link = screen.getByRole('link', { name: 'RIFT' });
  expect(link).not.toHaveAttribute('aria-labelledby');
  expect(link.textContent).toBe('RIFT');
  expect(link).toHaveClass('after:absolute', 'after:inset-0');
});
