import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Channel } from '../../types/content';

/** Contact channels as ruled rows, not cards. */
export const ChannelList: React.FC<{ channels: Channel[] }> = ({ channels }) => (
  <ul className="border-t border-border-strong">
    {channels.map(({ name, handle, href, description, icon: Glyph }) => (
      <li key={href} className="border-b border-border-strong">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="group flex min-h-14 items-start gap-4 py-3 transition-colors duration-(--duration-fast) hover:bg-surface-1"
        >
          <Glyph aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-text-muted group-hover:text-accent" />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-3">
              <span className="type-h4 text-text-primary">{name}</span>{' '}
              <span className="type-small truncate text-text-muted">{handle}</span>
            </span>{' '}
            <span className="type-small mt-1 block text-text-secondary">{description}</span>
          </span>{' '}
          <span className="sr-only">(opens in new tab)</span>
          <ArrowUpRight aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-text-muted group-hover:text-accent" />
        </a>
      </li>
    ))}
  </ul>
);
