import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the website and the Spot On Top server run on different ports. Forwarding /api and /uploads
// to the server lets /admin and the forms work with plain `npm run dev` (no VITE_API_BASE_URL needed locally).
// Set API_PROXY to point somewhere else, e.g. API_PROXY=http://localhost:4000 npm run dev
const API_TARGET = process.env.API_PROXY || 'http://localhost:3000';
const proxy = { '/api': API_TARGET, '/uploads': API_TARGET };

// Files in public/ keep their name between releases and the host lets browsers reuse them for 7 days, so returning
// visitors kept seeing the old splash screen. Adding ?v=<hash of the content> to the links in index.html gives a
// changed file a new address, which the browser has to download.
const versionPublicFiles = () => ({
  name: 'version-public-files',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html.replace(/\b(href|src)="(\/[^"?#]+)"/g, (match, attr, url) => {
        const file = fileURLToPath(new URL(`./public${url}`, import.meta.url));
        if (!existsSync(file)) return match;
        const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8);
        return `${attr}="${url}?v=${hash}"`;
      }),
  },
});

export default defineConfig({
  plugins: [react(), versionPublicFiles()],
  server: { port: 5173, open: true, proxy },
  preview: { proxy },
});
