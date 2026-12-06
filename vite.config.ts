import { defineConfig } from 'vite';

// The client is one entry (src/client/main.ts) that loads each tool on demand.
// HTML pages are written afterwards by scripts/build-pages.ts, which reads the
// manifest to find the hashed entry files.
export default defineConfig({
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: true,
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: 'src/client/main.ts',
    },
  },
  worker: { format: 'es' },
  preview: { port: 4174 },
});
