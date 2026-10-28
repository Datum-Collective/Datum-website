// The two faces visible above the fold on every page: headings (Sans 500) and body text (Mono 400).
const ABOVE_THE_FOLD = [/ibm-plex-sans-latin-500-normal-[^/]*\.woff2$/, /ibm-plex-mono-latin-400-normal-[^/]*\.woff2$/];

/** Preload tags for this build's hashed above-the-fold font files, in a stable order. */
export function fontPreloadTags(fileNames: string[]): string {
  return ABOVE_THE_FOLD.map((pattern) => fileNames.find((f) => pattern.test(f)))
    .filter((f): f is string => !!f)
    .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${f}" />`)
    .join('\n    ');
}
