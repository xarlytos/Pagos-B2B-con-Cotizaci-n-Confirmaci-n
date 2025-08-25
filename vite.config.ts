import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  define: {
    global: 'globalThis',
    'process.env': {
      NODE_ENV: '"development"'
    }
  },
  // Configuración para Service Worker
  publicDir: 'public',
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        sw: path.resolve(__dirname, 'public/sw.js')
      },
      output: {
        entryFileNames: (assetInfo) => {
          return assetInfo.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js';
        }
      }
    }
  },
  // Asegurar que el Service Worker se sirva con el Content-Type correcto
  server: {
    headers: {
      'Service-Worker-Allowed': '/'
    }
  }
});