export const ORG_URL = 'https://github.com/Datum-Collective';
export const RIFT_REPO = 'https://github.com/Datum-Collective/RIFT-coding-agent';
export const RIFT_RELEASES = `${RIFT_REPO}/releases`;
export const OPENCODE_URL = 'https://github.com/anomalyco/opencode';

// Copied verbatim from the RIFT README ("Install RIFT").
export const INSTALL_UNIX =
  'curl -fsSL https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install | bash';
export const INSTALL_WINDOWS =
  'irm https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install.ps1 | iex';

/** Primary navigation, identical on every page (spec: wayfinding rules 1–2). */
export const SITE_NAV = [
  { label: 'Projects', href: '/#projects', sectionId: 'projects' },
  { label: 'RIFT', href: '/rift' },
  { label: 'Collective', href: '/collective' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
];
