import React, { useId } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Card } from './Card';
import { Label } from './Label';
import { Tag } from './Tag';
import type { Project } from '../../types/content';

export const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const id = useId();
  return (
    <Card
      href={project.href}
      external
      labelledBy={`${id}-name ${id}-new-tab`}
      describedBy={`${id}-desc`}
      className="flex h-full flex-col gap-4 p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <Label accent>{project.number}</Label>
        <ArrowUpRight
          aria-hidden="true"
          className="h-5 w-5 text-text-muted transition-colors duration-(--duration-fast) group-hover:text-accent"
        />
      </div>
      <h3 id={`${id}-name`} className="type-h3 text-text-primary">
        {project.name}
      </h3>
      <p id={`${id}-desc`} className="type-body text-text-secondary">
        {project.description}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-2">
        {project.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>
      <span id={`${id}-new-tab`} className="sr-only">
        (opens in new tab)
      </span>
    </Card>
  );
};
