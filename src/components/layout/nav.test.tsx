import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionProvider } from '../../context/MotionContext';
import { observers } from '../../test/setup';
import { Nav } from './Nav';
import { SkipLink } from './SkipLink';
import { MotionToggle } from './MotionToggle';
import { Footer } from './Footer';

const items = [
  { label: 'About', href: '#about', sectionId: 'about' },
  { label: 'Projects', href: '#projects', sectionId: 'projects' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
];

const renderNav = () =>
  render(
    <MotionProvider>
      <Nav items={items} />
      {items.map((i) => (
        <section key={i.sectionId} id={i.sectionId} />
      ))}
    </MotionProvider>,
  );

const siteItems = [
  { label: 'Projects', href: '/#projects', sectionId: 'projects' },
  { label: 'RIFT', href: '/rift' },
  { label: 'Collective', href: '/collective' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
];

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
  await user.click(within(mobileMenu()).getByRole('link', { name: 'Projects' }));
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
});

test('intersecting section marks its link aria-current', () => {
  renderNav();
  const io = observers.find((o) => o.elements.has(document.getElementById('projects')!))!;
  act(() => io.trigger([{ target: document.getElementById('projects')!, isIntersecting: true }]));
  // Desktop link plus the (closed, hence hidden) mobile-menu link both carry the state.
  const current = screen
    .getAllByRole('link', { name: 'Projects', hidden: true })
    .map((l) => l.getAttribute('aria-current'));
  expect(current).toEqual(['true', 'true']);
  expect(screen.getAllByRole('link', { name: 'About' })[0]).not.toHaveAttribute('aria-current');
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

test('Footer carries the licence line, the org link and the motion switch', () => {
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
  expect(within(footer).getByRole('switch')).toBeInTheDocument();
});

test('desktop nav links keep a 44px hit area below 1024px', () => {
  renderNav();
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  for (const link of within(desktop).getAllByRole('link')) expect(link).toHaveClass('min-h-11', 'lg:min-h-8');
});

test('the current page item has aria-current="page" and no other item does', () => {
  render(
    <MotionProvider>
      <Nav items={siteItems} current="/rift" />
    </MotionProvider>,
  );
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  expect(within(desktop).getByRole('link', { name: 'RIFT' })).toHaveAttribute('aria-current', 'page');
  for (const name of ['Projects', 'Collective', 'Contact'])
    expect(within(desktop).getByRole('link', { name })).not.toHaveAttribute('aria-current');
});

test('page links keep their href; only section items are observed', () => {
  render(
    <MotionProvider>
      <Nav items={siteItems} />
      <section id="projects" />
    </MotionProvider>,
  );
  const desktop = screen.getByRole('navigation', { name: 'Primary' });
  expect(within(desktop).getByRole('link', { name: 'Collective' })).toHaveAttribute('href', '/collective');
  const observed = observers.flatMap((o) => [...o.elements].map((e) => e.id));
  expect(observed).toEqual(['projects']);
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
  expect(links).toHaveLength(4);
  for (const l of links) expect(l).toHaveAttribute('target', '_blank');
});

test('footer site links are internal', () => {
  render(
    <MotionProvider>
      <Footer />
    </MotionProvider>,
  );
  const site = screen.getByRole('navigation', { name: 'Site' });
  expect(within(site).getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/', '/rift', '/collective']);
  for (const l of within(site).getAllByRole('link')) expect(l).not.toHaveAttribute('target');
});
