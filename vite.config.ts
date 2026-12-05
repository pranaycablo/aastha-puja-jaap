import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true
  },
  esbuild: {
    drop: ['console', 'debugger'],
    legalComments: 'none',
    keepNames: false,
    minifyWhitespace: true,
    minifyIdentifiers: true,
    minifySyntax: true
  },
  build: {
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[hash].js',
        chunkFileNames: 'assets/[hash].js',
        assetFileNames: 'assets/[hash][extname]',
        manualChunks: {
          'v-r': ['react', 'react-dom'],
          'v-p': ['jspdf', 'html2canvas'],
          'v-i': ['lucide-react']
        }
      }
    }
  }
});
