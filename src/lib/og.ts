/**
 * Open Graph and Twitter cards need absolute image URLs. At build time, prefix the root-relative
 * `/og/...` paths with the site's origin and add og:url. Without a known origin the HTML is left as is.
 */
export function absolutizeSocialUrls(html: string, siteUrl: string | undefined, pagePath: string): string {
  if (!siteUrl) return html;
  const origin = siteUrl.replace(/\/$/, '');
  const out = html.replace(/content="\/og\//g, `content="${origin}/og/`);
  const ogUrl = `<meta property="og:url" content="${origin}${pagePath}" />`;
  return out.includes('property="og:url"') ? out : out.replace('<meta property="og:image"', `${ogUrl}\n    <meta property="og:image"`);
}
