import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Link previews need a full address for the picture. Vercel and Netlify both say where the site will live. */
function previewImage(): Plugin {
  const { VERCEL_PROJECT_PRODUCTION_URL: vercel, URL: netlify } = process.env;
  const site = vercel ? `https://${vercel}` : netlify;
  return {
    name: 'preview-image',
    apply: 'build',
    transformIndexHtml: (html) => (site ? html.replace('./og.png', `${site}/og.png`) : html),
  };
}

export default defineConfig({
  // Relative asset paths, so the build also works from a sub-folder.
  base: './',
  plugins: [react(), previewImage()],
  build: {
    rolldownOptions: {
      output: {
        // React changes less often than the lesson, so browsers can keep it when the lesson is updated.
        // Everything else the first page needs stays in one file.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 1 },
            { name: 'start', tags: ['$initial'] },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
    // The first test loads the whole lesson, which takes a while on a busy computer.
    testTimeout: 20_000,
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
