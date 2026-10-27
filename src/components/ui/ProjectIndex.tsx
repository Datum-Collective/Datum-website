import React, { useId } from 'react';
import { ArrowRight } from 'lucide-react';
import { Tag } from './Tag';
import type { Project } from '../../types/content';

const ProjectRow: React.FC<{ project: Project }> = ({ project }) => {
  const id = useId();
  return (
    <li className="border-b border-border-strong">
      <a
        href={project.href}
        aria-labelledby={`${id}-name`}
        className="group grid min-h-24 grid-cols-[auto_1fr_auto] items-start gap-x-6 gap-y-3 py-6 transition-colors duration-(--duration-fast) hover:bg-surface-1 md:grid-cols-[6rem_12rem_1fr_auto] md:items-center"
      >
        <span className="type-label pt-1 text-accent md:pt-0">{project.number}</span>
        <h3 id={`${id}-name`} className="type-h3 text-text-primary">
          {project.name}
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
      </a>
    </li>
  );
};

/** Palantir-style numbered index; each row opens the project's own page. */
export const ProjectIndex: React.FC<{ projects: Project[] }> = ({ projects }) => (
  <ul className="border-t border-border-strong">
    {projects.map((p) => (
      <ProjectRow key={p.href} project={p} />
    ))}
  </ul>
);
