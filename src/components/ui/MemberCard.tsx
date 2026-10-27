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
      describedBy={`${id}-role ${id}-bio`}
      className="flex h-full flex-col gap-4 p-4"
    >
      <div className="flex items-center gap-4">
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
            className="h-12 w-12 shrink-0 border border-border-strong bg-surface-2 object-cover grayscale transition-[filter] duration-(--duration-base) group-hover:grayscale-0"
          />
        )}
        <div className="min-w-0">
          <h3 id={`${id}-name`} className="type-h4 truncate text-text-primary">
            {member.name}
          </h3>
          <p className="type-small truncate text-text-muted">{`@${member.handle}`}</p>
        </div>
      </div>
      <div className="border-t border-border pt-3">
        <p id={`${id}-role`} className="type-label text-accent">
          {member.role}
        </p>
        <p id={`${id}-bio`} className="type-small mt-2 text-text-secondary">
          {member.bio}
        </p>
      </div>
      <span id={`${id}-new-tab`} className="sr-only">
        (opens in new tab)
      </span>
    </Card>
  );
};
