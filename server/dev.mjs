import { spawn } from 'node:child_process';
import path from 'node:path';

const viteBin = path.resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
const api = spawn(process.execPath, ['server/index.mjs'], { stdio: 'inherit' });
const vite = spawn(process.execPath, [viteBin, '--port', '3000', '--host'], { stdio: 'inherit' });

const shutdown = () => {
  try { api.kill(); } catch {}
  try { vite.kill(); } catch {}
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
api.on('exit', (code) => {
  if (code) console.error(`[BGI API] exited with code ${code}`);
});
vite.on('exit', (code) => {
  if (code) console.error(`[Vite] exited with code ${code}`);
});
