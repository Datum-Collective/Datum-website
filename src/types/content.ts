import type { LucideIcon } from 'lucide-react';

export interface Project {
  number: string;
  name: string;
  description: string;
  tags: string[];
  href: string;
}

export type Team = 'Founders' | 'Development' | 'Research' | 'Design and communications';

export interface Member {
  name: string;
  handle: string;
  role: string;
  team: Team;
  /** Projects this person works on, e.g. RIFT, MOSAIC, Cardamom. */
  projects: string[];
  avatarUrl: string;
  profileUrl: string;
}

export interface Channel {
  name: string;
  handle: string;
  href: string;
  description: string;
  icon: LucideIcon;
}

export interface Epoch {
  id: string;
  tag: string;
  title: string;
  period: string;
  status: string;
  current: boolean;
  /** Paragraphs. */
  description: string[];
  /** Milestone lists, each under its own heading. */
  milestones: { heading: string; items: string[] }[];
  /** Closing line after the lists. */
  note?: string;
}
