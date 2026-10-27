import React, { KeyboardEvent, ReactNode, useId, useRef, useState } from 'react';

export interface TerminalTab {
  id: string;
  label: string;
  content: ReactNode;
}

interface TerminalWindowProps {
  title: string;
  tabs?: TerminalTab[];
  children?: ReactNode;
  /** Controlled selected tab; omit to let the window manage it. */
  activeTab?: string;
  onTabChange?: (id: string) => void;
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ title, tabs, children, activeTab, onTabChange }) => {
  const uid = useId();
  const [internal, setInternal] = useState(tabs?.[0]?.id);
  const selected = activeTab ?? internal;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    if (!tabs) return;
    const tab = tabs[(index + tabs.length) % tabs.length];
    setInternal(tab.id);
    onTabChange?.(tab.id);
    tabRefs.current[tabs.indexOf(tab)]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: (tabs?.length ?? 1) - 1,
    };
    if (e.key in moves) {
      e.preventDefault();
      select(moves[e.key]);
    }
  };

  const current = tabs?.find((t) => t.id === selected);

  return (
    <div className="border border-border-strong bg-bg">
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-border-strong px-4 min-h-11">
        <span className="type-small text-text-muted truncate">{title}</span>
        {tabs && (
          <div role="tablist" aria-label={title} className="flex">
            {tabs.map((tab, i) => {
              const isSelected = tab.id === selected;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={`${uid}-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={`type-small min-h-11 px-3 transition-colors duration-(--duration-fast) ${
                    isSelected
                      ? 'text-text-primary shadow-[inset_0_-1px_0_var(--color-accent)]'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {tabs ? (
        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${selected}`}
          tabIndex={0}
          className="type-code bg-surface-1 p-4 md:p-6 overflow-x-auto"
        >
          {current?.content}
        </div>
      ) : (
        <div className="type-code bg-surface-1 p-4 md:p-6 overflow-x-auto">{children}</div>
      )}
    </div>
  );
};
