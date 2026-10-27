import { render, screen } from '@testing-library/react';
import { MotionProvider } from '../../context/MotionContext';
import { Section } from './Section';
import { SectionHeader } from './SectionHeader';
import { Container } from './Container';

test('Section is labelled by its SectionHeader title', () => {
  render(
    <Section id="about">
      <SectionHeader id="about" index="01" label="About" title="About the collective" />
    </Section>,
  );
  expect(screen.getByRole('region', { name: 'About the collective' })).toHaveAttribute('id', 'about');
  expect(screen.getByRole('heading', { level: 2, name: 'About the collective' })).toBeInTheDocument();
});

test('SectionHeader renders "01 / About" label text', () => {
  render(<SectionHeader id="about" index="01" label="About" title="About the collective" />);
  expect(screen.getByText('01 / About')).toHaveClass('type-label');
});

test('lead is rendered when provided and omitted otherwise', () => {
  const { rerender, container } = render(
    <SectionHeader id="x" index="02" label="Projects" title="Projects" lead="What we build." />,
  );
  expect(screen.getByText('What we build.')).toHaveClass('type-lead');
  rerender(<SectionHeader id="x" index="02" label="Projects" title="Projects" />);
  expect(container.querySelector('.type-lead')).toBeNull();
});

test('Container renders the requested element with the site width', () => {
  render(<Container as="footer">x</Container>);
  expect(screen.getByRole('contentinfo')).toHaveClass('max-w-[1200px]', 'mx-auto', 'px-4');
});

test('section titles scramble on hover but keep their accessible name', () => {
  render(
    <MotionProvider>
      <SectionHeader id="x" index="01" label="About" title="About the collective" />
    </MotionProvider>,
  );
  const h2 = screen.getByRole('heading', { level: 2, name: 'About the collective' });
  expect(h2.querySelector('[aria-hidden="true"]')).not.toBeNull();
});
