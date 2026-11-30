// sitemap.xml (aur robots.txt ka Sitemap line) blogs/index.json se banata hai.
// Vercel build par apne aap chalta hai: "buildCommand" in vercel.json.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(import.meta.url), '..', '..');
const cfg = await readFile(join(root, 'assets/js/config.js'), 'utf8');
let site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') || (cfg.match(/siteUrl:\s*'([^']+)'/) || [])[1] || '';
site = site.replace(/\/$/, '');
const idx = JSON.parse(await readFile(join(root, 'blogs/index.json'), 'utf8'));
const slugs = Array.isArray(idx) ? idx : idx.articles;
const urls = [{ loc: '/', freq: 'weekly', pr: '1.0' }, { loc: '/articles', freq: 'weekly', pr: '0.8' }];
const cats = new Set();
for (const slug of slugs) {
  try {
    const a = JSON.parse(await readFile(join(root, 'blogs', slug, 'article.json'), 'utf8'));
    if (a.published === false) continue;
    urls.push({ loc: `/blog/${slug}`, last: a.updated || a.date, freq: 'monthly', pr: '0.7' });
    if (a.category) cats.add(a.category.toLowerCase().trim().replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-+|-+$/g, ''));
  } catch { console.warn(`Skip: ${slug} (article.json nahi mila)`); }
}
cats.forEach(c => urls.push({ loc: `/articles?cat=${c}`, freq: 'weekly', pr: '0.5' }));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${site}${u.loc.replace(/&/g, '&amp;')}</loc>${u.last ? `<lastmod>${u.last}</lastmod>` : ''}<changefreq>${u.freq}</changefreq><priority>${u.pr}</priority></url>`).join('\n')}\n</urlset>\n`;
await writeFile(join(root, 'sitemap.xml'), xml);
const robots = await readFile(join(root, 'robots.txt'), 'utf8');
await writeFile(join(root, 'robots.txt'), robots.replace(/Sitemap:.*/, `Sitemap: ${site}/sitemap.xml`));
console.log(`sitemap.xml ban gaya: ${urls.length} URLs (${site})`);
