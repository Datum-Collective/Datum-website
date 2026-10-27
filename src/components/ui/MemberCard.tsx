import React, { useId, useState } from 'react';
import { Card } from './Card';
import type { Member } from '../../types/content';

export const MemberCard: React.FC<{ member: Member }> = ({ member }) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const id = useId();

  return (
    <Card
      href={member.profileUrl}
      external
      labelledBy={`${id}-name ${id}-new-tab`}
      describedBy={`${id}-meta`}
      className="flex items-center gap-4 p-4"
    >
      {avatarFailed ? (
        <span
          aria-hidden="true"
          className="type-h4 flex h-12 w-12 shrink-0 items-center justify-center border border-border-strong bg-surface-2 text-text-secondary"
        >
          {member.name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <img
          src={member.avatarUrl}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          onError={() => setAvatarFailed(true)}
          className="h-12 w-12 shrink-0 border border-border-strong bg-surface-2 object-cover grayscale"
        />
      )}
      <div className="min-w-0">
        <h3 id={`${id}-name`} className="type-h4 truncate text-text-primary">{member.name}</h3>
        <p className="type-small truncate text-text-muted">{`@${member.handle}`}</p>
        <p id={`${id}-meta`} className="type-small text-text-secondary">
          {member.role}
        </p>
      </div>
      <span id={`${id}-new-tab`} className="sr-only">(opens in new tab)</span>
    </Card>
  );
};
