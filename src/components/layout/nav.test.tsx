import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionProvider } from '../../context/MotionContext';
import { observers } from '../../test/setup';
import { Nav } from './Nav';
import { SkipLink } from './SkipLink';
import { MotionToggle } from './MotionToggle';
import { Footer } from './Footer';

const siteItems = [
  { label: 'Home', href: '/' },
  { label: 'RIFT', href: '/rift' },
  { label: 'Collective', href: '/collective' },
  { label: 'Contact', href: '/contact' },
];
const items = siteItems;

const renderNav = () =>
  render(
    <MotionProvider>
      <Nav items={items} />
    </MotionProvider>,
  );

const menuButton = () => screen.getByRole('button', { name: 'Menu' });
const mobileMenu = () => document.getElementById('mobile-menu')!;

test('menu button toggles aria-expanded and the panel', async () => {
  renderNav();
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  expect(mobileMenu()).not.toBeVisible();
  await userEvent.click(menuButton());
  expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
  expect(mobileMenu()).toBeVisible();
});

test('Escape closes the menu and focuses the menu button', async () => {
  const user = userEvent.setup();
  renderNav();
  await user.click(menuButton());
  await user.keyboard('{Escape}');
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  expect(menuButton()).toHaveFocus();
});

test('Tab from the last menu link wraps to the menu button, and Shift+Tab wraps back', async () => {
  const user = userEvent.setup();
  renderNav();
  await user.click(menuButton());
  const links = within(mobileMenu()).getAllByRole('link');
  links[links.length - 1].focus();
  await user.tab();
  expect(menuButton()).toHaveFocus();
  await user.tab({ shift: true });
  expect(links[links.length - 1]).toHaveFocus();
});

test('choosing a link closes the menu', async () => {
  const user = userEvent.setup();
  renderNav();
  await user.click(menuButton());
  await user.click(within(mobileMenu()).getByRole('link', { name: 'RIFT' }));
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
});

test('the nav never tracks scrolling: no observers, and sections in view mark nothing', () => {
  render(
    <MotionProvider>
      <Nav items={siteItems} current="/" />
      <section id="projects" />
      <section id="contact" />
    </MotionProvider>,
  );
  expect(observers).toHaveLength(0);
  const marked = screen.getAllByRole('link', { hidden: true }).filter((l) => l.hasAttribute('aria-current'));
  // Desktop and mobile copies of Home only.
  expect(marked.map((l) => [l.textContent, l.getAttribute('aria-current')])).toEqual([
    ['HomeHome', 'page'],
    ['Home', 'page'],
  ]);
});

test('MotionToggle reflects and flips state', async () => {
  render(
    <MotionProvider>
      <MotionToggle />
    </MotionProvider>,
  );
  const toggle = screen.getByRole('switch', { name: /motion/i });
  expect(toggle).toHaveAttribute('aria-checked', 'true');
  expect(toggle).toHaveTextContent('Motion: on');
  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-checked', 'false');
  expect(toggle).toHaveTextContent('Motion: off');
  expect(document.documentElement.dataset.motion).toBe('off');
});

test('SkipLink points at #main', () => {
  render(<SkipLink />);
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
});

test('Footer carries the licence line and org link, and no motion switch', () => {
  render(
    <MotionProvider>
      <Footer />
    </MotionProvider>,
  );
  const footer = screen.getByRole('contentinfo');
  expect(within(footer).getByText(/Open source, MIT licensed./)).toBeInTheDocument();
  expect(within(footer).getByRole('link', { name: 'Code on GitHub (opens in new tab)' })).toHaveAttribute(
    'href',
    'https://github.com/Datum-Collective',
  );
  expect(within(footer).queryByRole('switch')).toBeNull();
});

test('desktop nav links keep a 44px hit area below 1024px', () => {
  renderNav();
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  for (const link of within(desktop).getAllByRole('link')) expect(link).toHaveClass('min-h-11', 'lg:min-h-8');
});

test.each(['/', '/rift', '/collective', '/contact'])('on %s exactly that page item is underlined', (page) => {
  render(
    <MotionProvider>
      <Nav items={siteItems} current={page} />
    </MotionProvider>,
  );
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  for (const link of within(desktop).getAllByRole('link')) {
    const isCurrent = link.getAttribute('href') === page;
    expect(link.getAttribute('aria-current')).toBe(isCurrent ? 'page' : null);
    expect(link).toHaveClass(isCurrent ? 'border-accent' : 'border-transparent');
  }
});

test('GitHub button is external, in the desktop bar and the mobile menu', () => {
  render(
    <MotionProvider>
      <Nav items={siteItems} githubHref="https://github.com/Datum-Collective" />
    </MotionProvider>,
  );
  const links = screen.getAllByRole('link', { name: 'GitHub (opens in new tab)', hidden: true });
  expect(links).toHaveLength(2);
  for (const l of links) expect(l).toHaveAttribute('target', '_blank');
  expect(within(mobileMenu()).getByRole('link', { name: 'GitHub (opens in new tab)', hidden: true })).toBeInTheDocument();
});

test('footer has a Contact region with four external channel links', () => {
  render(
    <MotionProvider>
      <Footer />
    </MotionProvider>,
  );
  const contact = screen.getByRole('region', { name: 'Contact' });
  expect(contact).toHaveAttribute('id', 'contact');
  const links = within(contact).getAllByRole('link');
  const external = links.filter((l) => l.getAttribute('target') === '_blank');
  expect(external).toHaveLength(4);
  expect(within(contact).getByRole('link', { name: 'All channels and how to contribute' })).toHaveAttribute(
    'href',
    '/contact',
  );
});

test('footer site links are internal', () => {
  render(
    <MotionProvider>
      <Footer />
    </MotionProvider>,
  );
  const site = screen.getByRole('navigation', { name: 'Site' });
  expect(within(site).getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/', '/rift', '/collective', '/contact']);
  for (const l of within(site).getAllByRole('link')) expect(l).not.toHaveAttribute('target');
});

test('the motion switch sits in the header: labelled on desktop, compact beside Menu on phones', async () => {
  render(
    <MotionProvider>
      <Nav items={siteItems} current="/" />
    </MotionProvider>,
  );
  const header = screen.getByRole('banner');
  const switches = within(header).getAllByRole('switch');
  expect(switches).toHaveLength(2);
  const [desktop, compact] = switches;
  expect(desktop).toHaveTextContent('Motion: on');
  expect(desktop.closest('.md\\:flex')).not.toBeNull();
  expect(compact).toHaveAccessibleName('Motion');
  expect(compact.closest('.md\\:hidden')).not.toBeNull();
  await userEvent.click(compact);
  expect(document.documentElement.dataset.motion).toBe('off');
  for (const s of within(header).getAllByRole('switch')) expect(s).toHaveAttribute('aria-checked', 'false');
});

test('footer links rest white and turn gold only on hover', () => {
  render(
    <MotionProvider>
      <Footer />
    </MotionProvider>,
  );
  const links = within(screen.getByRole('contentinfo')).getAllByRole('link');
  expect(links.length).toBeGreaterThanOrEqual(10);
  for (const l of links) {
    expect(l).toHaveClass('text-text-primary', 'hover:text-accent');
    expect(l).not.toHaveClass('text-accent', 'text-text-secondary');
  }
});

test('the motion switch keeps the same footprint for on and off', async () => {
  render(
    <MotionProvider>
      <MotionToggle />
    </MotionProvider>,
  );
  const toggle = screen.getByRole('switch');
  const slot = () => toggle.querySelector('[data-state-word]') as HTMLElement;
  expect(slot()).toHaveClass('inline-block', 'w-[3ch]');
  expect(slot()).toHaveTextContent('on');
  await userEvent.click(toggle);
  expect(slot()).toHaveClass('inline-block', 'w-[3ch]');
  expect(slot()).toHaveTextContent('off');
  expect(toggle).toHaveTextContent('Motion: off');
});
