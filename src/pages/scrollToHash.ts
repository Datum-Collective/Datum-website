/**
 * Pages render in the browser, so on load the element a URL hash points to doesn't exist yet and the browser's
 * own jump does nothing. Call this once the page has rendered. Returns whether a target was found.
 */
export function scrollToHash(hash: string): boolean {
  if (!hash || hash === '#') return false;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return false;
  }
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView();
  return true;
}
