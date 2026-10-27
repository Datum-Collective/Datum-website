import type { LucideIcon } from 'lucide-react';

export interface Project {
  number: string;
  name: string;
  description: string;
  tags: string[];
  href: string;
}

export interface Member {
  name: string;
  handle: string;
  role: string;
  bio: string;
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
  current: boolean;
  description: string;
  milestones: string[];
}
