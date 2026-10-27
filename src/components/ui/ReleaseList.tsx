import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatReleaseDate, useReleases } from '../../lib/releases';
import { RIFT_RELEASES } from '../../content/site';
import { Tag } from './Tag';

const rowClass =
  'group flex min-h-14 w-full items-center gap-4 py-3 transition-colors duration-(--duration-fast) hover:bg-surface-1';

function ExternalRow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li className="border-b border-border-strong">
      <a href={href} target="_blank" rel="noreferrer" className={rowClass}>
        {children}{' '}
        <span className="sr-only">(opens in new tab)</span>
        <ArrowUpRight aria-hidden="true" className="ml-auto h-5 w-5 shrink-0 text-text-muted group-hover:text-accent" />
      </a>
    </li>
  );
}

/** Latest RIFT releases from GitHub. Never shows a version it couldn't fetch. */
export const ReleaseList: React.FC<{ limit: number }> = ({ limit }) => {
  const state = useReleases(limit);
  // Same reserved height in every state (rows + the "See all" row), so anchors below never shift.
  const reserve = { minHeight: `${(limit + 1) * 3.5}rem` };

  if (state.status === 'loading') {
    return (
      <div style={reserve} className="border-t border-border-strong">
        <span className="sr-only">Loading releases</span>
        {Array.from({ length: limit }, (_, i) => (
          <div key={i} data-skeleton aria-hidden="true" className="h-14 border-b border-border-strong bg-surface-1" />
        ))}
      </div>
    );
  }

  if (state.status === 'error' || state.releases.length === 0) {
    return (
      <ul style={reserve} className="border-t border-border-strong">
        <ExternalRow href={RIFT_RELEASES}>
          <span className="type-body text-text-secondary">Release notes live on GitHub</span>
        </ExternalRow>
      </ul>
    );
  }

  return (
    <ul style={reserve} className="border-t border-border-strong">
      {state.releases.map((r) => (
        <ExternalRow key={r.tag} href={r.url}>
          <Tag className="shrink-0">{r.tag}</Tag>{' '}
          <span className="type-body min-w-0 flex-1 truncate text-text-primary">{r.name}</span>{' '}
          <span className="type-small shrink-0 text-text-muted">{formatReleaseDate(r.publishedAt)}</span>
        </ExternalRow>
      ))}
      <ExternalRow href={RIFT_RELEASES}>
        <span className="type-small text-text-secondary">See all releases</span>
      </ExternalRow>
    </ul>
  );
};
