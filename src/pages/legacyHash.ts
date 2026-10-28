// Anchors from the original one-page site, mapped to where that content lives now.
const LEGACY: Record<string, string> = {
  '#about': '/collective#principles',
  '#members': '/collective#members',
  '#epochs': '/collective#epochs',
  '#contact': '/contact',
};

/** Where an old shared link like `/#members` should go, or null for anchors that still exist on Home. */
export function legacyHashTarget(hash: string): string | null {
  return LEGACY[hash] ?? null;
}
