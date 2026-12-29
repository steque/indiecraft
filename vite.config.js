import { defineConfig } from 'vite';
import { baseFromEnv } from './scripts/base.mjs';

export default defineConfig({
  base: baseFromEnv(process.env.BASE_PATH, '/indiecraft/'),
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5173,
    strictPort: false,
  },
  preview: {
    port: 4180,
    strictPort: true,
  },
});
