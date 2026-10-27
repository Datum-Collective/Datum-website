import React, { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Container } from './Container';
import { DatumLogo } from '../DatumLogo';
import { ScrambleText } from '../ascii/ScrambleText';

export interface NavItem {
  id: string;
  label: string;
}

interface NavProps {
  items: NavItem[];
  brandHref?: string;
}

/** Tracks which section is in the reading band of the viewport. */
function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setCurrent((hit.target as HTMLElement).id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids.join('|')]);
  return current;
}

const linkClass = (active: boolean) =>
  `inline-flex items-center transition-colors duration-(--duration-fast) ${
    active ? 'text-text-primary shadow-[inset_0_-1px_0_var(--color-accent)]' : 'text-text-secondary hover:text-text-primary'
  }`;

export const Nav: React.FC<NavProps> = ({ items, brandHref = '/' }) => {
  const [open, setOpen] = useState(false);
  const current = useCurrentSection(items.map((i) => i.id));
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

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

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-6 type-small">
              {items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={current === item.id ? 'true' : undefined}
                    className={`min-h-11 lg:min-h-8 ${linkClass(current === item.id)}`}
                  >
                    <ScrambleText>{item.label}</ScrambleText>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center gap-2 type-small text-text-primary"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            Menu
          </button>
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
                <li key={item.id} className="border-b border-border last:border-b-0">
                  <a
                    href={`#${item.id}`}
                    aria-current={current === item.id ? 'true' : undefined}
                    onClick={() => close(false)}
                    className={`min-h-12 w-full type-body ${linkClass(current === item.id)}`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};
