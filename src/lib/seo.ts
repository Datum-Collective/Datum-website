/** Pages listed in the sitemap. The style guide and 404 are deliberately absent. */
export const PUBLIC_PAGES = ['/', '/rift', '/collective', '/contact'];

const trimOrigin = (siteUrl: string) => siteUrl.replace(/\/$/, '');

/**
 * Open Graph and Twitter cards need absolute image URLs. At build time, prefix the root-relative
 * `/og/...` paths with the site's origin and add og:url and a canonical link. Without a known origin
 * the HTML is left as is.
 */
export function absolutizeSocialUrls(html: string, siteUrl: string | undefined, pagePath: string): string {
  if (!siteUrl) return html;
  const origin = trimOrigin(siteUrl);
  let out = html.replace(/content="\/og\//g, `content="${origin}/og/`);
  if (!out.includes('property="og:url"')) {
    out = out.replace('<meta property="og:image"', `<meta property="og:url" content="${origin}${pagePath}" />\n    <meta property="og:image"`);
  }
  // Canonicals only for real public pages; the 404 and the style guide must not claim a URL.
  if (PUBLIC_PAGES.includes(pagePath) && !out.includes('rel="canonical"')) {
    out = out.replace('</head>', `  <link rel="canonical" href="${origin}${pagePath}" />\n  </head>`);
  }
  return out;
}

export function buildSitemap(siteUrl: string, pages: string[]): string {
  const origin = trimOrigin(siteUrl);
  const urls = pages.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Only points at a sitemap when the origin is known, so local builds never advertise a broken URL. */
export function buildRobots(siteUrl: string | undefined): string {
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /system.html'];
  if (siteUrl) lines.push('', `Sitemap: ${trimOrigin(siteUrl)}/sitemap.xml`);
  return `${lines.join('\n')}\n`;
}
