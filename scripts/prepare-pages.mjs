import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const workerSrc = resolve('dist/cakevelys_saas/index.js');
const workerDest = resolve('dist/client/_worker.js');

if (!existsSync(workerSrc)) {
  console.error('Worker bundle tidak ditemukan di dist/cakevelys_saas/index.js. Jalankan vite build terlebih dahulu.');
  process.exit(1);
}

copyFileSync(workerSrc, workerDest);
console.log('Siap deploy Cloudflare Pages: dist/client/_worker.js berhasil disalin.');
