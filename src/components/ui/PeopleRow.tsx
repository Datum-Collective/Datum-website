import React from 'react';
import type { Member } from '../../types/content';

/** A one-row glimpse of the people; the full roster lives on /collective. */
export const PeopleRow: React.FC<{ members: Member[] }> = ({ members }) => (
  <div>
    <ul aria-label="Members" className="flex flex-wrap gap-2">
      {members.map((m) => (
        <li key={m.handle}>
          <img
            src={m.avatarUrl}
            alt={m.name}
            width={40}
            height={40}
            loading="lazy"
            className="h-10 w-10 border border-border-strong bg-surface-2 object-cover grayscale"
          />
        </li>
      ))}
    </ul>
    <p className="type-body mt-4 text-text-secondary">{`${members.length} engineers, building in the open.`}</p>
  </div>
);
