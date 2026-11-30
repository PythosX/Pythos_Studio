// Naya blog add karne ke baad chalayein: npm run check
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(import.meta.url), '..', '..');
const exists = p => access(p).then(() => true, () => false);
const idx = JSON.parse(await readFile(join(root, 'blogs/index.json'), 'utf8'));
const slugs = Array.isArray(idx) ? idx : idx.articles;
let errors = 0; const err = m => { errors++; console.error('  ✗ ' + m); };
const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i); if (dupes.length) err(`index.json mein duplicate slug: ${dupes.join(', ')}`);
for (const slug of new Set(slugs)) {
  console.log(`• ${slug}`);
  const dir = join(root, 'blogs', slug);
  if (!/^[a-z0-9-]+$/.test(slug)) err('slug sirf lowercase letters, numbers aur hyphen ka hona chahiye');
  if (!(await exists(dir))) { err('folder nahi mila'); continue; }
  if (!(await exists(join(dir, 'content.html')))) err('content.html missing');
  let a; try { a = JSON.parse(await readFile(join(dir, 'article.json'), 'utf8')); } catch (e) { err('article.json missing ya invalid JSON'); continue; }
  for (const k of ['title', 'excerpt', 'category', 'date', 'cover']) if (!a[k]) err(`article.json mein "${k}" missing`);
  if (a.date && Number.isNaN(Date.parse(a.date))) err('date format galat hai (use YYYY-MM-DD)');
  if (a.cover && !(await exists(join(dir, a.cover)))) err(`cover image nahi mili: ${a.cover}`);
  if (a.excerpt && a.excerpt.length > 220) console.warn('  ! excerpt 220 characters se bada hai');
  if (a.description && a.description.length > 165) console.warn('  ! description 165 characters se badi hai (SEO)');
}
const dirs = (await readdir(join(root, 'blogs'), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
dirs.filter(d => !slugs.includes(d)).forEach(d => console.warn(`  ! "${d}" folder hai lekin blogs/index.json mein nahi — site par dikhega nahi`));
console.log(errors ? `\n${errors} problem(s) mili.` : '\nSab theek hai ✓');
process.exit(errors ? 1 : 0);
