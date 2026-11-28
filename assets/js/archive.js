import { $, $$, esc, loadArticles, categoriesOf, searchArticles, cardHTML, mountChrome, setMeta, abs } from './core.js';
mountChrome('/articles');
const params = new URLSearchParams(location.search);
let state = { q: params.get('q') || '', cat: params.get('cat') || '' };
const grid = $('#grid'), info = $('#info'), chipsEl = $('#chips'), input = $('#q');
input.value = state.q;
(async () => {
  let all;
  try { all = await loadArticles(); } catch (e) { console.error(e); grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><strong>Articles load nahi ho paye</strong><span>Page refresh karke dobara try karein.</span></div>'; return; }
  const cats = categoriesOf(all);
  if (state.cat && !cats.some(c => c.slug === state.cat)) state.cat = '';
  chipsEl.innerHTML = [`<button class="chip" type="button" data-cat="" aria-pressed="false">Sab <span class="count">${all.length}</span></button>`, ...cats.map(c => `<button class="chip" type="button" data-cat="${c.slug}" aria-pressed="false">${esc(c.name)} <span class="count">${c.count}</span></button>`)].join('');
  const render = () => {
    const base = state.cat ? all.filter(a => a.categorySlug === state.cat) : all;
    const res = searchArticles(base, state.q.trim());
    const cat = cats.find(c => c.slug === state.cat);
    $$('.chip', chipsEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
    $('#title').textContent = cat ? `${cat.name} articles` : 'Saare articles';
    const pageTitle = cat ? `${cat.name} Articles | Pythos Studio` : 'Saare Articles | Pythos Studio';
    setMeta({ title: pageTitle, description: cat ? `${cat.name} par Hinglish articles — practical guides, code examples aur tips.` : 'Pythos Studio ke saare articles: Python, AI tools aur automation par Hinglish guides.', canonical: abs('/articles' + (cat ? `?cat=${cat.slug}` : '')), image: abs('/assets/img/og-default.png') });
    info.textContent = `${res.length} article${res.length === 1 ? '' : 's'} mile${state.q.trim() ? ` "${state.q.trim()}" ke liye` : ''}`;
    grid.innerHTML = res.length ? res.map(a => cardHTML(a)).join('') : `<div class="empty" style="grid-column:1/-1"><strong>Kuch nahi mila</strong><span>Spelling check karein ya filter hata kar dekhein.</span><button class="btn" type="button" id="reset">Filters reset karein</button></div>`;
    $('#reset')?.addEventListener('click', () => { state = { q: '', cat: '' }; input.value = ''; render(); });
    const u = new URL(location.href); state.q.trim() ? u.searchParams.set('q', state.q.trim()) : u.searchParams.delete('q'); state.cat ? u.searchParams.set('cat', state.cat) : u.searchParams.delete('cat');
    history.replaceState(null, '', u);
  };
  chipsEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; state.cat = b.dataset.cat; render(); });
  let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = input.value; render(); }, 120); });
  $('#search-form').addEventListener('submit', e => e.preventDefault());
  render();
})();
