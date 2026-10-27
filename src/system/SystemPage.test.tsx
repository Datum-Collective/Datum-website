import { render, screen, within } from '@testing-library/react';
import { MotionProvider } from '../context/MotionContext';
import { SystemPage } from './SystemPage';

const SECTIONS = [
  'Color',
  'Type',
  'Spacing',
  'Buttons',
  'Links',
  'Tags and status',
  'Terminal window',
  'Code block',
  'Disclosure',
  'Cards',
  'Channels',
  'ASCII field',
];

const renderPage = () =>
  render(
    <MotionProvider>
      <SystemPage />
    </MotionProvider>,
  );

test('renders every section with a labelled heading', () => {
  renderPage();
  for (const name of SECTIONS) expect(screen.getByRole('region', { name })).toBeInTheDocument();
});

test('has exactly one h1 and a main landmark for the skip link', () => {
  renderPage();
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1, name: 'Datum design system' })).toBeInTheDocument();
  expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
});

test('colour swatches show values read from tokens.css with measured contrast', () => {
  renderPage();
  const muted = screen.getByText('text-muted').closest('li')!;
  expect(within(muted).getByText('#8a8a85')).toBeInTheDocument();
  expect(within(muted).getByText('5.77:1')).toBeInTheDocument();
});
