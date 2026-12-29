import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const cryptoShim = fileURLToPath(
  new URL('./src/modules/paipan/core/shims/crypto.ts', import.meta.url),
);

export default defineConfig({
  base: '/liuyao-hub/',
  plugins: [react()],
  resolve: {
    alias: {
      crypto: cryptoShim,
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    minify: 'esbuild',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('node_modules/lunar-javascript')) return 'vendor-lunar';
          if (id.includes('node_modules/react')) return 'vendor-react';
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
