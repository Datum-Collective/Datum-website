import React from 'react';
import { ScrambleText } from '../ascii/ScrambleText';

interface SectionHeaderProps {
  /** Must match the parent Section's id so the section is labelled by this heading. */
  id: string;
  index: string;
  label: string;
  title: string;
  lead?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ id, index, label, title, lead }) => (
  <header className="mb-8 md:mb-12">
    <p className="type-label text-text-muted mb-3">{`${index} / ${label}`}</p>
    <h2 id={`${id}-title`} className="type-h2 text-text-primary">
      <ScrambleText>{title}</ScrambleText>
    </h2>
    {lead && <p className="type-lead measure text-text-secondary mt-4">{lead}</p>}
  </header>
);
