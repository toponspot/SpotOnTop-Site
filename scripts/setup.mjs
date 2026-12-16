#!/usr/bin/env node
/*
 * One-time local setup:  npm run setup
 *   1. checks Node.js (20 or newer)
 *   2. installs the website packages (client/) and the server packages (server/)
 *   3. creates client/.env (website) and server/.env (server) for LOCAL use if they do not exist yet,
 *      with a NEW random admin password and vote salt. Existing .env files are never overwritten.
 * Then start everything with:  npm run start:all
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const client = join(root, 'client');
const backend = join(root, 'server');
const say = (m) => console.log(`\n\x1b[33m▶ ${m}\x1b[0m`);

const major = Number(process.versions.node.split('.')[0]);
if (major < 20) {
  console.error(`Node.js ${process.versions.node} is too old. Install Node.js 20 or 22 (LTS) from https://nodejs.org and run "npm run setup" again.`);
  process.exit(1);
}

function npmInstall(dir, label) {
  say(`Installing ${label} packages…`);
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: dir, stdio: 'inherit', shell: true });
  if (r.status !== 0) {
    console.error(`\nInstalling ${label} packages failed. Check your internet connection and run "npm run setup" again.`);
    if (label === 'backend') console.error('If the error mentions better-sqlite3 / node-gyp: use Node.js 20 or 22 LTS (prebuilt files exist for those).');
    process.exit(1);
  }
}

npmInstall(client, 'website');
npmInstall(backend, 'backend');

const secret = () => randomBytes(18).toString('base64url');

// ---- website .env ----
const feEnv = join(client, '.env');
if (!existsSync(feEnv)) {
  let s = readFileSync(join(client, '.env.example'), 'utf8');
  s = s.replace(/^VITE_API_BASE_URL=.*$/m, 'VITE_API_BASE_URL=http://localhost:3000');
  writeFileSync(feEnv, s);
  say('Created client/.env (website → local backend http://localhost:3000)');
} else say('client/.env already exists: left as it is');

// ---- backend .env ----
const beEnv = join(backend, '.env');
let adminPass = null;
if (!existsSync(beEnv)) {
  adminPass = secret();
  const set = (s, k, v) => (new RegExp(`^${k}=.*$`, 'm').test(s) ? s.replace(new RegExp(`^${k}=.*$`, 'm'), `${k}=${v}`) : `${s}\n${k}=${v}`);
  let s = readFileSync(join(backend, '.env.example'), 'utf8');
  s = set(s, 'ALLOWED_ORIGINS', 'http://localhost:5173,http://localhost:4173');
  s = set(s, 'ADMIN_USER', 'admin');
  s = set(s, 'ADMIN_PASS', adminPass);
  s = set(s, 'VOTE_SALT', secret());
  s = set(s, 'SMTP_HOST', '');          // local: emails are only printed in the terminal, never sent
  s = set(s, 'SITE_URL', 'http://localhost:5173');
  s = set(s, 'TRUST_PROXY', '0');       // local: no proxy in front
  s = set(s, 'BOOKING_MODE', 'enquiry'); // launch mode (21 Dec): no payment details sent
  writeFileSync(beEnv, `# LOCAL settings made by "npm run setup" on ${new Date().toISOString().slice(0, 10)}. Do NOT use on the live server.\n${s}`);
  say('Created server/.env for local use (emails are printed, not sent)');
} else say('server/.env already exists: left as it is');

console.log(`
\x1b[32m✔ Setup finished.\x1b[0m

Start the website + backend together:   npm run start:all
  Website      http://localhost:5173
  Admin panel  http://localhost:5173/admin   (user: admin${adminPass ? `, password: ${adminPass}` : ', password: ADMIN_PASS in server/.env'})
  Backend      http://localhost:3000/healthz
${adminPass ? '\nThe admin password is also saved in server/.env (ADMIN_PASS).' : ''}`);
