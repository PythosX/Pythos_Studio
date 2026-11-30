// Usage: node scripts/set-domain.mjs https://pythos.studio
// YOUR-DOMAIN.vercel.app ko har file mein apne domain se badal deta hai.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(import.meta.url), '..', '..');
const url = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https?:\/\/[^/\s]+$/.test(url)) { console.error('Usage: node scripts/set-domain.mjs https://your-domain.com'); process.exit(1); }
const skip = new Set(['node_modules', '.git']);
async function walk(d) { for (const e of await readdir(d, { withFileTypes: true })) {
  if (skip.has(e.name)) continue; const p = join(d, e.name);
  if (e.isDirectory()) await walk(p);
  else if (['.html', '.js', '.json', '.txt', '.xml', '.md'].includes(extname(e.name))) {
    const s = await readFile(p, 'utf8'); if (s.includes('https://YOUR-DOMAIN.vercel.app')) { await writeFile(p, s.replaceAll('https://YOUR-DOMAIN.vercel.app', url)); console.log('updated', p.replace(root, '.')); } } } }
await walk(root);
