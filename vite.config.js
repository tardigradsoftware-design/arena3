import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({command}) => ({
  base: process.env.VITE_BASE || (command === 'build' ? '/arena3/' : '/'),
  plugins: [react()],
  resolve: {dedupe: ['remotion', '@remotion/media', 'react', 'react-dom']},
  server: {host: '0.0.0.0', allowedHosts: true},
  preview: {host: '0.0.0.0', allowedHosts: true},
  build: {outDir: 'dist', chunkSizeWarningLimit: 1800},
}));
