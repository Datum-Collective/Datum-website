import React, { KeyboardEvent, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Container } from './Container';
import { DatumLogo } from '../DatumLogo';
import { ScrambleText } from '../ascii/ScrambleText';
import { Button } from '../ui/Button';
import { MotionToggle } from './MotionToggle';

/** Every nav item is a page. The underline means one thing only: you are on this page. */
export interface NavItem {
  label: string;
  href: string;
}

interface NavProps {
  items: NavItem[];
  /** href of the page being viewed; that item gets aria-current="page" and the underline. */
  current?: string;
  brandHref?: string;
  githubHref?: string;
}

const linkClass = (active: boolean) =>
  `inline-flex items-center border-b transition-colors duration-(--duration-fast) ${
    active ? 'border-accent text-text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'
  }`;

export const Nav: React.FC<NavProps> = ({ items, current, brandHref = '/', githubHref }) => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const ariaCurrent = (item: NavItem): 'page' | undefined => (item.href === current ? 'page' : undefined);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  // Escape closes; Tab is kept within the menu button + open panel.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.key !== 'Tab') return;
    const links = Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
    const last = links[links.length - 1];
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      buttonRef.current?.focus();
    } else if (e.shiftKey && document.activeElement === buttonRef.current) {
      e.preventDefault();
      last?.focus();
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur-sm">
      <div onKeyDown={onKeyDown}>
        <Container className="flex h-14 items-center justify-between gap-6">
          <a href={brandHref} className="inline-flex min-h-11 items-center gap-2.5 text-text-primary">
            <span aria-hidden="true">
              <DatumLogo size={20} />
            </span>
            <span className="type-label text-text-primary">Datum Collective</span>
          </a>

          <div className="hidden items-center gap-6 md:flex">
            <nav aria-label="Primary">
              <ul className="flex items-center gap-6 type-small">
                {items.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={ariaCurrent(item)}
                      className={`min-h-11 lg:min-h-8 ${linkClass(!!ariaCurrent(item))}`}
                    >
                      <ScrambleText>{item.label}</ScrambleText>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <MotionToggle />
            {githubHref && (
              <Button href={githubHref} external size="sm">
                GitHub
              </Button>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <MotionToggle compact />
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 type-small text-text-primary"
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              Menu
            </button>
          </div>
        </Container>

        <div
          id="mobile-menu"
          ref={panelRef}
          className="md:hidden border-t border-border bg-bg"
          style={{ display: open ? 'block' : 'none' }}
        >
          <nav aria-label="Primary mobile">
            <ul className="mx-auto max-w-[1200px] px-4 sm:px-6 py-2">
              {items.map((item) => (
                <li key={item.href} className="border-b border-border">
                  <a
                    href={item.href}
                    aria-current={ariaCurrent(item)}
                    onClick={() => close(false)}
                    className={`min-h-12 w-full type-body ${linkClass(!!ariaCurrent(item))}`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              {githubHref && (
                <li className="py-3">
                  <Button href={githubHref} external size="sm" className="w-full">
                    GitHub
                  </Button>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};
