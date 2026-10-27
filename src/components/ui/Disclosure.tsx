import React, { ReactNode, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface DisclosureProps {
  id: string;
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

export const Disclosure: React.FC<DisclosureProps> = ({ id, summary, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <div className="border-b border-border-strong">
      <button
        id={buttonId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left text-text-primary transition-colors duration-(--duration-fast) hover:text-accent"
      >
        <span className="min-w-0">{summary}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-5 w-5 shrink-0 text-text-muted transition-transform duration-(--duration-base) ease-(--ease-out) ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {/* Grid-row animation lets the panel open to its natural height; visibility keeps closed content out of the a11y tree and tab order. */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="grid transition-[grid-template-rows,visibility] duration-(--duration-base) ease-(--ease-out)"
        style={{ gridTemplateRows: open ? '1fr' : '0fr', visibility: open ? 'visible' : 'hidden' }}
      >
        <div className="overflow-hidden">
          <div className="pb-6">{children}</div>
        </div>
      </div>
    </div>
  );
};
