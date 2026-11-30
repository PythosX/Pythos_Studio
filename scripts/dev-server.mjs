// Local dev server: vercel.json wala /blog/:slug rewrite yahan bhi chalta hai.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(import.meta.url), '..', '..');
const port = process.env.PORT || 3000;
const types = { '.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.xml':'application/xml','.txt':'text/plain' };
http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.startsWith('/blog/')) p = '/article.html'; // build ke baad blog/<slug>/index.html bhi mil jaata hai
  else if (p === '/') p = '/index.html';
  else if (!extname(p)) p += '.html';
  const file = normalize(join(root, p));
  if (!file.startsWith(root)) { res.writeHead(403).end('Forbidden'); return; }
  try { const d = await readFile(file); res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(d); }
  catch { try { const d = await readFile(join(root, '404.html')); res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(d); } catch { res.writeHead(404).end('Not found'); } }
}).listen(port, () => console.log(`Pythos Studio dev: http://localhost:${port}`));
