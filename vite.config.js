import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://felixtrask.github.io/portfolio-website/
export default defineConfig({
  base: '/portfolio-website/',
  plugins: [react()],
});
