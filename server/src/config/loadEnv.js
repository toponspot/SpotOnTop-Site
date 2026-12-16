/* Tiny .env loader (no extra dependency). Reads backend/.env once.
   Values already set in the environment always win, so tests and scripts can override them. */
const fs = require('fs');
const { ENV_FILE } = require('./paths');

try {
  fs.readFileSync(ENV_FILE, 'utf8').split('\n').forEach((l) => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
  });
} catch (e) { /* no .env file: use the environment as it is */ }
