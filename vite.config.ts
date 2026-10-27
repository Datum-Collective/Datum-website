/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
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
