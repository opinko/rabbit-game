import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages under /blood-harvest/.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 65536,
    rolldownOptions: { output: { codeSplitting: false } },
    chunkSizeWarningLimit: 6000,
  },
});
