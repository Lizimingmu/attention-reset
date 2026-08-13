import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  resolve: {
    preserveSymlinks: true
  },
  build: {
    target: 'esnext',
    minify: false,
    cssMinify: false
  }
});
