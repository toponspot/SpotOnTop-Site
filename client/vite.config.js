import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the website and the Spot On Top server run on different ports. Forwarding /api and /uploads
// to the server lets /admin and the forms work with plain `npm run dev` (no VITE_API_BASE_URL needed locally).
// Set API_PROXY to point somewhere else, e.g. API_PROXY=http://localhost:4000 npm run dev
const API_TARGET = process.env.API_PROXY || 'http://localhost:3000';
const proxy = { '/api': API_TARGET, '/uploads': API_TARGET };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true, proxy },
  preview: { proxy },
});
