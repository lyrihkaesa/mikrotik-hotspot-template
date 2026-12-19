import path from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { mikrotikHotspotPlugin } from './scripts/vite-plugin-mikrotik.js';

export default defineConfig({
  root: 'src',
  publicDir: false,
  plugins: [
    tailwindcss(),
    mikrotikHotspotPlugin({
      srcDir: 'src',
      distDir: 'dist',
    }),
  ],
  build: {
    outDir: path.resolve(process.cwd(), 'dist'),
    emptyOutDir: true,
    minify: true,
    cssMinify: true,
    rollupOptions: {
      input: path.resolve(process.cwd(), 'src/css/input.css'),
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((n) => n.endsWith('.css'))) {
            return 'css/output.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
  server: {
    port: 5173,
    open: '/login.html',
  },
  preview: {
    port: 4173,
    open: '/login.html',
  },
});
