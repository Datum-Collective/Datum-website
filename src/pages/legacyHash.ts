// Anchors that no longer exist on Home, mapped to where that content lives now.
// #about, #members and #epochs are Home sections again, so they need no forwarding.
const LEGACY: Record<string, string> = {
  '#contact': '/contact',
  '#principles': '/#about', // from the retired /collective page (its 301 keeps the fragment)
};

/** Where an old shared link like `/#members` should go, or null for anchors that still exist on Home. */
export function legacyHashTarget(hash: string): string | null {
  return LEGACY[hash] ?? null;
}
