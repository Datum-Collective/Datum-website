import { render, screen } from '@testing-library/react';
import { Star } from 'lucide-react';
import { Button } from './Button';
import { Link } from './Link';
import { Label } from './Label';
import { Tag } from './Tag';
import { StatusDot } from './StatusDot';
import { Icon } from './Icon';

test('Button with href renders a link', () => {
  render(<Button href="#projects">Explore</Button>);
  expect(screen.getByRole('link', { name: 'Explore' })).toHaveAttribute('href', '#projects');
});

test('Button without href renders type="button" and defaults to secondary', () => {
  render(<Button>Copy</Button>);
  const button = screen.getByRole('button', { name: 'Copy' });
  expect(button).toHaveAttribute('type', 'button');
  expect(button).toHaveClass('border-border-control');
});

test('primary variant uses the primary fill', () => {
  render(<Button variant="primary">Install</Button>);
  expect(screen.getByRole('button')).toHaveClass('bg-primary-fill', 'text-on-primary');
});

test('every button size keeps a 44px mobile hit area', () => {
  render(
    <>
      <Button size="md">A</Button>
      <Button size="sm">B</Button>
    </>,
  );
  for (const b of screen.getAllByRole('button')) expect(b).toHaveClass('min-h-11');
});

test('external Button opens in a new tab and says so', () => {
  render(
    <Button href="https://github.com/Datum-Collective" external>
      GitHub
    </Button>,
  );
  const link = screen.getByRole('link', { name: 'GitHub (opens in new tab)' });
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noreferrer');
});

test('external Link has rel noreferrer, target _blank, and an accessible name ending "(opens in new tab)"', () => {
  render(
    <Link href="https://x.com/DatumCollective" external>
      X
    </Link>,
  );
  const link = screen.getByRole('link', { name: 'X (opens in new tab)' });
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noreferrer');
});

test('internal Link stays in the same tab', () => {
  render(<Link href="#about">About</Link>);
  expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('target');
});

test('Label and Tag render their text with system styles', () => {
  render(
    <>
      <Label accent>Engineering collective</Label>
      <Tag>MIT</Tag>
    </>,
  );
  expect(screen.getByText('Engineering collective')).toHaveClass('type-label', 'text-accent');
  expect(screen.getByText('MIT')).toHaveClass('type-small');
});

test('StatusDot exposes its text, not just colour', () => {
  const { container } = render(<StatusDot status="success">Tests passing</StatusDot>);
  expect(screen.getByText('Tests passing')).toBeVisible();
  expect(container.querySelector('[aria-hidden="true"]')).toHaveClass('bg-success');
});

test('Icon without label is aria-hidden; with label it is an image', () => {
  const { rerender, container } = render(<Icon icon={Star} />);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  rerender(<Icon icon={Star} label="Stars" />);
  expect(screen.getByRole('img', { name: 'Stars' })).toBeInTheDocument();
});

test('Label with cursor appends a decorative blinking cursor', () => {
  const { container } = render(<Label cursor>Engineering collective</Label>);
  const caret = container.querySelector('.cursor-blink');
  expect(caret).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText('Engineering collective')).toBeInTheDocument();
});

test('secondary buttons highlight amber on hover (border and text)', () => {
  render(<Button href="/collective">Meet the collective</Button>);
  expect(screen.getByRole('link', { name: 'Meet the collective' })).toHaveClass(
    'border-border-control',
    'text-text-primary',
    'hover:border-accent',
    'hover:text-accent',
  );
});
