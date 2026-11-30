/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { PUBLIC_PAGES, absolutizeSocialUrls, buildRobots, buildSitemap } from './src/lib/seo';
import { fontPreloadTags } from './src/lib/fontPreload';

const PAGES = ['rift', 'contact'];

/** Serves /rift and /contact without a trailing slash and retires /collective, matching netlify.toml. */
const rewriteCleanUrls = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
  const [pathname, query] = (req.url ?? '/').split('?');
  if (/^\/collective\/?$/.test(pathname)) {
    res.statusCode = 301;
    res.setHeader('Location', '/');
    res.end();
    return;
  }
  if (PAGES.includes(pathname.replace(/^\//, ''))) req.url = `${pathname}/${query ? `?${query}` : ''}`;
  next();
};

/** Absolute social URLs, canonical links, robots.txt and sitemap.xml, using Netlify's URL env var at build time. */
const socialUrls = (): Plugin => ({
  name: 'datum-social-urls',
  apply: 'build',
  transformIndexHtml(html, ctx) {
    const rel = path.relative(__dirname, ctx.filename).split(path.sep).join('/');
    const pagePath = rel === 'index.html' ? '/' : `/${rel.replace(/\/?index\.html$/, '').replace(/\.html$/, '')}`;
    return absolutizeSocialUrls(html, process.env.URL, pagePath);
  },
  generateBundle() {
    // robots.txt always; sitemap.xml only when Netlify's URL is known, so no relative or undefined URLs ship.
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots(process.env.URL) });
    if (process.env.URL) {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(process.env.URL, PUBLIC_PAGES) });
    }
  },
});

/** Preloads the hashed above-the-fold fonts so headings and body text don't swap in late. */
const fontPreload = (): Plugin => ({
  name: 'datum-font-preload',
  apply: 'build',
  transformIndexHtml(html, ctx) {
    const tags = fontPreloadTags(Object.keys(ctx.bundle ?? {}));
    return tags ? html.replace('</head>', `  ${tags}
  </head>`) : html;
  },
});

/**
 * Local parity with Netlify routing: clean page URLs in dev and preview, and in preview an unknown URL gets
 * dist/404.html with a 404 status (Netlify serves 404.html the same way).
 */
const siteRouting = (): Plugin => ({
  name: 'datum-site-routing',
  configureServer(server) {
    server.middlewares.use(rewriteCleanUrls);
  },
  configurePreviewServer(server) {
    const outDir = path.resolve(server.config.root, server.config.build.outDir);
    server.middlewares.use(rewriteCleanUrls);
    server.middlewares.use((req, res, next) => {
      let pathname: string;
      try {
        pathname = decodeURIComponent((req.url ?? '/').split('?')[0]);
      } catch {
        pathname = '/__malformed__'; // falls through to the 404 page below
      }
      const file = path.join(outDir, pathname);
      if (existsSync(file) && !pathname.endsWith('/')) return next();
      if (pathname.endsWith('/') && existsSync(path.join(file, 'index.html'))) return next();
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(readFileSync(path.join(outDir, '404.html')));
    });
  },
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), siteRouting(), socialUrls(), fontPreload()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    // Separate HTML pages; unknown URLs are real 404s, not a fallback to the homepage.
    appType: 'mpa' as const,
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          rift: path.resolve(__dirname, 'rift/index.html'),
          contact: path.resolve(__dirname, 'contact/index.html'),
          notFound: path.resolve(__dirname, '404.html'),
          system: path.resolve(__dirname, 'system.html'),
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['src/test/setup.ts'],
      // The style guide reads tokens.css?raw; every other stylesheet stays unprocessed in tests.
      css: { include: [/tokens\.css/] },
    },
  };
});
