import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages under /rabbit-rogue/.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 65536,
    chunkSizeWarningLimit: 2000,
  },
});
