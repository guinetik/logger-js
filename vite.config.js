import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'GuinetikLogger',
      fileName: 'index',
      formats: ['es']
    },
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        preserveModules: false,
        exports: 'named'
      }
    },
    // Don't copy public folder contents to dist
    copyPublicDir: false
  },
  // Rename the public directory so Vite doesn't auto-process it
  publicDir: false
});
