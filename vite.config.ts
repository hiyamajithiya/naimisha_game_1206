import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build --mode single` writes one self-contained HTML file (scripts, styles and fonts inlined) to dist-single/,
// so the game can be sent as a file and opened on a phone without a server.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    ...(mode === 'single'
      ? [
          viteSingleFile(),
          // a lone file has no manifest or icon files beside it
          { name: 'drop-pwa-links', transformIndexHtml: (html: string) => html.replace(/\s*<link rel="(manifest|apple-touch-icon)"[^>]*>/g, '') },
        ]
      : []),
  ],
  ...(mode === 'single' ? { publicDir: false as const, build: { outDir: 'dist-single' } } : {}),
}));
