import { $, esc, loadArticles, categoriesOf, cardHTML, mountChrome, initNewsletter, icon, topicIcon } from './core.js';
mountChrome('/');
initNewsletter($('#news-form'));
const SK = '<div class="skeleton"></div>';
(async () => {
  let list;
  try { list = await loadArticles(); } catch (e) {
    console.error(e); $('#latest-grid').innerHTML = '<div class="empty" style="grid-column:1/-1"><strong>Articles load nahi ho paye</strong><span>Page refresh karke dobara try karein.</span></div>'; return;
  }
  if (!list.length) { $('#latest-grid').innerHTML = '<div class="empty" style="grid-column:1/-1"><strong>Abhi koi article publish nahi hua</strong><span>/blogs/index.json mein slug add karein.</span></div>'; return; }
  const cats = categoriesOf(list);
  const feat = list.find(a => a.featured) || list[0];
  $('#hero-feature').innerHTML = cardHTML(feat, { eager: true, feature: true });
  $('#hero-topics').innerHTML = cats.map(c => `<a class="chip" href="/articles?cat=${c.slug}">${esc(c.name)}</a>`).join('');
  $('#stat-articles').textContent = list.length;
  $('#stat-topics').textContent = cats.length;
  $('#latest-grid').innerHTML = list.slice(0, 6).map(a => cardHTML(a)).join('');
  $('#topic-grid').innerHTML = cats.map(c => `<a class="topic" href="/articles?cat=${c.slug}"><i>${icon(topicIcon(c.slug))}</i><strong>${esc(c.name)}</strong><span>${c.count} article${c.count > 1 ? 's' : ''}</span></a>`).join('');
})();
