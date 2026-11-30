// Har article ke liye real static page banata hai: blog/<slug>/index.html
// Isse /blog/<slug> kisi bhi static host par chalta hai (rewrite ke bina bhi).
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(import.meta.url), '..', '..');
const cfg = await readFile(join(root, 'assets/js/config.js'), 'utf8');
let site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') || (cfg.match(/siteUrl:\s*'([^']+)'/) || [])[1] || '';
site = site.replace(/\/$/, '');
const tpl = await readFile(join(root, 'article.html'), 'utf8');
const idx = JSON.parse(await readFile(join(root, 'blogs/index.json'), 'utf8'));
const slugs = Array.isArray(idx) ? idx : idx.articles;
const e = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
await rm(join(root, 'blog'), { recursive: true, force: true });
let n = 0;
for (const slug of slugs) {
  let a; try { a = JSON.parse(await readFile(join(root, 'blogs', slug, 'article.json'), 'utf8')); } catch { continue; }
  if (a.published === false) continue;
  const url = `${site}/blog/${slug}`, title = `${a.seoTitle || a.title} | Pythos Studio`, desc = a.description || a.excerpt;
  const img = a.cover ? `${site}/blogs/${slug}/${a.cover.replace(/^\.?\//, '')}` : `${site}/assets/img/og-default.png`;
  let h = tpl
    .replace(/<title>.*?<\/title>/, `<title>${e(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${e(desc)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${e(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${e(desc)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${img}`)
    .replace('<html lang="hi-Latn">', `<html lang="hi-Latn" data-slug="${slug}">`);
  await mkdir(join(root, 'blog', slug), { recursive: true });
  await writeFile(join(root, 'blog', slug, 'index.html'), h);
  n++;
}
console.log(`${n} static article page(s) ban gaye: blog/<slug>/index.html`);
