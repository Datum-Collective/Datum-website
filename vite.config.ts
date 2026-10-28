/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { absolutizeSocialUrls } from './src/lib/og';

const PAGES = ['rift', 'collective', 'contact'];

/** Serves /rift and /collective without a trailing slash, matching the Netlify rewrites in netlify.toml. */
const rewriteCleanUrls = (req: IncomingMessage, _res: ServerResponse, next: () => void) => {
  const [pathname, query] = (req.url ?? '/').split('?');
  if (PAGES.includes(pathname.replace(/^\//, ''))) req.url = `${pathname}/${query ? `?${query}` : ''}`;
  next();
};

/** Absolute og:image/twitter:image URLs and og:url, using Netlify's URL env var at build time. */
const socialUrls = (): Plugin => ({
  name: 'datum-social-urls',
  apply: 'build',
  transformIndexHtml(html, ctx) {
    const rel = path.relative(__dirname, ctx.filename).split(path.sep).join('/');
    const pagePath = rel === 'index.html' ? '/' : `/${rel.replace(/\/?index\.html$/, '').replace(/\.html$/, '')}`;
    return absolutizeSocialUrls(html, process.env.URL, pagePath);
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
      const pathname = decodeURIComponent((req.url ?? '/').split('?')[0]);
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
    plugins: [react(), tailwindcss(), siteRouting(), socialUrls()],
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
          collective: path.resolve(__dirname, 'collective/index.html'),
          contact: path.resolve(__dirname, 'contact/index.html'),
          notFound: path.resolve(__dirname, '404.html'),
          system: path.resolve(__dirname, 'system.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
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
