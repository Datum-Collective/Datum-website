import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Card, CardLink } from './Card';
import { Label } from './Label';
import { Tag } from './Tag';
import type { Project } from '../../types/content';

export const ProjectCard: React.FC<{ project: Project }> = ({ project }) => (
  <Card className="flex h-full flex-col gap-4 p-6">
    <div className="flex items-start justify-between gap-4">
      <Label accent>{project.number}</Label>
      <ArrowUpRight
        aria-hidden="true"
        className="h-5 w-5 text-text-muted transition-colors duration-(--duration-fast) group-hover:text-accent"
      />
    </div>
    <h3 className="type-h3 text-text-primary">
      <CardLink href={project.href} external>
        {project.name}
      </CardLink>
    </h3>
    <p className="type-body text-text-secondary">{project.description}</p>
    <div className="mt-auto flex flex-wrap gap-2 pt-2">
      {project.tags.map((tag) => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </div>
  </Card>
);
