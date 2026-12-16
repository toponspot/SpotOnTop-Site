#!/usr/bin/env node
/*
 * Starts the backend (http://localhost:3000) and the website (http://localhost:5173) together:  npm run start:all
 * Press Ctrl+C once to stop both. Run "npm run setup" first.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (!existsSync(join(root, 'client', 'node_modules')) || !existsSync(join(root, 'server', 'node_modules')) || !existsSync(join(root, 'server', '.env'))) {
  console.error('Packages or settings are missing. Run "npm run setup" first.');
  process.exit(1);
}

const procs = [];
function run(name, color, args, cwd) {
  const p = spawn('npm', args, { cwd, shell: true, env: process.env, detached: process.platform !== 'win32' });
  const tag = `\x1b[${color}m[${name}]\x1b[0m `;
  const pipe = (stream, out) => stream.on('data', (d) => String(d).split(/\r?\n/).filter(Boolean).forEach((l) => out.write(tag + l + '\n')));
  pipe(p.stdout, process.stdout); pipe(p.stderr, process.stderr);
  p.on('exit', (code) => { console.log(`${tag}stopped (${code ?? 'signal'})`); stopAll(); });
  procs.push(p);
}

let stopping = false;
function stopAll() {
  if (stopping) return; stopping = true;
  for (const p of procs) { try { process.platform === 'win32' ? spawn('taskkill', ['/pid', String(p.pid), '/t', '/f']) : process.kill(-p.pid, 'SIGTERM'); } catch { /* already gone */ } }
  setTimeout(() => process.exit(0), 500);
}
process.on('SIGINT', stopAll); process.on('SIGTERM', stopAll);

run('server', '36', ['start'], join(root, 'server'));
run('website', '33', ['run', 'dev'], join(root, 'client'));
console.log('\nWebsite: http://localhost:5173   ·   Admin: http://localhost:5173/admin   ·   Backend: http://localhost:3000/healthz   ·   Ctrl+C to stop\n');
