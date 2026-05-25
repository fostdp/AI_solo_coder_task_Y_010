import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'frontend',
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'frontend/index.html'),
        modular: resolve(__dirname, 'frontend/index_modular.html'),
        perf: resolve(__dirname, 'tests/performance_test.html')
      },
      output: {
        manualChunks: {
          core: ['./frontend/modules/EventBus.js'],
          fractal: ['./frontend/modules/FractalTree.js'],
          wind: ['./frontend/modules/WindSimulator.js'],
          particles: ['./frontend/modules/ParticleSystem.js']
        },
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    sourcemap: false,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 500
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  },
  preview: {
    port: 8080
  }
});
