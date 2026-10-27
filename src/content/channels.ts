import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import type { Channel } from '../types/content';

export const channels: Channel[] = [
  { name: 'GitHub', handle: 'Datum-Collective', href: 'https://github.com/Datum-Collective', icon: Github },
  { name: 'X', handle: '@DatumCollective', href: 'https://x.com/DatumCollective', icon: Twitter },
  { name: 'LinkedIn', handle: 'Datum Collective', href: 'https://www.linkedin.com/company/datum-collective/', icon: Linkedin },
  { name: 'Instagram', handle: '@datum.blog', href: 'https://www.instagram.com/datum.blog/', icon: Instagram },
];
