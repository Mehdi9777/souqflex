import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SouqFlex web client (Vite + React). The API lives in /api as Vercel
// serverless functions, so Vite only builds the static front-end into /dist.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  server: {
    port: 5173,
    host: true,
  },
});
