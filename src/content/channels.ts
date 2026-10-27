import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import type { Channel } from '../types/content';

export const channels: Channel[] = [
  { name: 'GitHub', handle: 'Datum-Collective', href: 'https://github.com/Datum-Collective', description: 'Source repositories, issues, RFCs, and collaborative development.', icon: Github },
  { name: 'X', handle: '@DatumCollective', href: 'https://x.com/DatumCollective', description: 'Engineering updates, release drops, and discussions.', icon: Twitter },
  { name: 'LinkedIn', handle: 'Datum Collective', href: 'https://www.linkedin.com/company/datum-collective/', description: 'Institutional announcements and collective milestones.', icon: Linkedin },
  { name: 'Instagram', handle: '@datum.blog', href: 'https://www.instagram.com/datum.blog/', description: 'Visual journal, architectural blueprints, and lab culture.', icon: Instagram },
];
