import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Tag } from './Tag';
import { CardLink } from './Card';
import type { Project } from '../../types/content';

/** One row of the index: the project name is the link, stretched over the whole row. */
const ProjectRow: React.FC<{ project: Project }> = ({ project }) => (
  <li className="group relative grid min-h-24 grid-cols-[auto_1fr_auto] items-start gap-x-6 gap-y-3 border-b border-border-strong py-6 transition-colors duration-(--duration-fast) hover:bg-surface-1 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent md:grid-cols-[6rem_12rem_1fr_auto] md:items-center">
    <span className="type-label pt-1 text-accent md:pt-0">{project.number}</span>
    <h3 className="type-h3 text-text-primary">
      <CardLink href={project.href}>{project.name}</CardLink>
    </h3>
    <ArrowRight
      aria-hidden="true"
      className="h-5 w-5 text-text-muted transition-colors duration-(--duration-fast) group-hover:text-accent md:order-last"
    />
    <div className="col-span-3 md:col-span-1">
      <p className="type-body measure text-text-secondary">{project.description}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {project.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
    </div>
  </li>
);

/** Palantir-style numbered index; each row opens the project's own page. */
export const ProjectIndex: React.FC<{ projects: Project[] }> = ({ projects }) => (
  <ul className="border-t border-border-strong">
    {projects.map((p) => (
      <ProjectRow key={p.href} project={p} />
    ))}
  </ul>
);
