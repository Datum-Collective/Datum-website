import React, { useState } from 'react';
import { Card, CardLink } from './Card';
import { Tag } from './Tag';
import type { Member } from '../../types/content';

export const MemberCard: React.FC<{ member: Member }> = ({ member }) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <Card className="flex h-full flex-col gap-4 p-4">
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
          <h4 className="type-h4 truncate text-text-primary">
            <CardLink href={member.profileUrl} external>
              {member.name}
            </CardLink>
          </h4>
          <p className="type-small truncate text-text-muted">{`@${member.handle}`}</p>
        </div>
      </div>
      <div className="border-t border-border pt-3">
        <p className="type-label text-accent">{member.role}</p>
        {member.projects.length > 0 && (
          <ul aria-label="Projects" className="mt-3 flex flex-wrap gap-2">
            {member.projects.map((p) => (
              <li key={p}>
                <Tag>{p}</Tag>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
