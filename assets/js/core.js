import { CONFIG } from './config.js';

/* ---------- helpers ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slugify = (v = '') => String(v).toLowerCase().trim().replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-+|-+$/g, '');
export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const abs = p => CONFIG.siteUrl.replace(/\/$/, '') + p;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

/* ---------- icons ---------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  code: '<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  wa: '<path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12Z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.4-2-1-.8.8c-1-.4-1.9-1.3-2.3-2.3l.8-.8-1-2L9 9Z"/>',
  x: '<path d="M4 4l16 16M20 4 4 20"/>',
  in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v6M8 7.5v.01M12 17v-6m0 2.5c0-1.5 1-2.5 2.5-2.5S17 12 17 13.5V17"/>',
  enter: '<path d="M20 5v6a3 3 0 0 1-3 3H5m0 0 4-4m-4 4 4 4"/>'
};
export const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const TOPIC_ICON = { ai: 'spark', python: 'code', automation: 'bolt' };
export const topicIcon = slug => TOPIC_ICON[slug] || 'layers';

/* ---------- toast / copy ---------- */
let toastT;
export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* noop */ } ta.remove(); return ok;
  }
}

/* ---------- data ---------- */
let cache;
export async function loadArticles() {
  if (cache) return cache;
  cache = (async () => {
    const idx = await (await fetch('/blogs/index.json')).json();
    const slugs = (Array.isArray(idx) ? idx : idx.articles || []);
    const res = await Promise.allSettled(slugs.map(async slug => {
      const r = await fetch(`/blogs/${slug}/article.json`);
      if (!r.ok) throw new Error(slug);
      const a = await r.json();
      a.slug = slug; a.tags = a.tags || []; a.categorySlug = slugify(a.category || 'general');
      a.url = `/blog/${slug}`;
      a.coverUrl = a.cover ? `/blogs/${slug}/${a.cover.replace(/^\.?\//, '')}` : '/assets/img/og-default.png';
      return a;
    }));
    res.filter(r => r.status === 'rejected').forEach(r => console.warn('Article load nahi hua:', r.reason.message));
    return res.filter(r => r.status === 'fulfilled').map(r => r.value).filter(a => a.published !== false).sort((a, b) => new Date(b.date) - new Date(a.date));
  })();
  return cache;
}
export function categoriesOf(list) {
  const m = new Map();
  list.forEach(a => { const e = m.get(a.categorySlug) || { slug: a.categorySlug, name: a.category, count: 0 }; e.count++; m.set(a.categorySlug, e); });
  return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
export function searchArticles(list, q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return list;
  return list.map(a => {
    const t = a.title.toLowerCase(), hay = [t, a.excerpt, a.category, a.author, ...(a.tags || [])].join(' ').toLowerCase();
    if (!terms.every(w => hay.includes(w))) return null;
    return { a, s: terms.reduce((n, w) => n + (t.includes(w) ? 3 : 0) + ((a.tags || []).some(x => x.toLowerCase().includes(w)) ? 2 : 0), 0) };
  }).filter(Boolean).sort((x, y) => y.s - x.s).map(x => x.a);
}
export function related(list, cur, n = 3) {
  return list.filter(a => a.slug !== cur.slug).map(a => ({ a, s: (a.categorySlug === cur.categorySlug ? 3 : 0) + a.tags.filter(t => cur.tags.includes(t)).length })).sort((x, y) => y.s - x.s || new Date(y.a.date) - new Date(x.a.date)).slice(0, n).map(x => x.a);
}

/* ---------- card ---------- */
export function cardHTML(a, { eager = false, feature = false } = {}) {
  return `<article class="card${feature ? ' feature' : ''}">
    <div class="card-media"><img src="${esc(a.coverUrl)}" alt="${esc(a.coverAlt || a.title)}" width="1280" height="720" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></div>
    <div class="card-body">
      <div class="card-top"><span class="badge${feature ? ' alt' : ''}">${esc(a.category)}</span>${feature ? '<span class="badge alt">Featured</span>' : ''}</div>
      <h3><a href="${a.url}">${esc(a.title)}</a></h3>
      <p>${esc(a.excerpt)}</p>
      <div class="meta"><span>${icon('cal')}${fmtDate(a.date)}</span>${a.readingTime ? `<span>${icon('clock')}${esc(a.readingTime)} min read</span>` : ''}</div>
    </div></article>`;
}

/* ---------- SEO ---------- */
export function setMeta({ title, description, canonical, image, type = 'website', jsonld }) {
  document.title = title;
  const set = (sel, attr, val, mk) => { let el = $(sel); if (!el) { el = document.createElement(mk.tag); Object.entries(mk.attrs).forEach(([k, v]) => el.setAttribute(k, v)); document.head.append(el); } el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', description, { tag: 'meta', attrs: { name: 'description' } });
  set('link[rel="canonical"]', 'href', canonical, { tag: 'link', attrs: { rel: 'canonical' } });
  [['og:title', title], ['og:description', description], ['og:url', canonical], ['og:type', type], ['og:image', image], ['og:site_name', CONFIG.name]].forEach(([p, v]) => set(`meta[property="${p}"]`, 'content', v, { tag: 'meta', attrs: { property: p } }));
  [['twitter:card', 'summary_large_image'], ['twitter:title', title], ['twitter:description', description], ['twitter:image', image]].forEach(([n, v]) => set(`meta[name="${n}"]`, 'content', v, { tag: 'meta', attrs: { name: n } }));
  if (jsonld) { let s = $('#ld-article'); if (!s) { s = document.createElement('script'); s.id = 'ld-article'; s.type = 'application/ld+json'; document.head.append(s); } s.textContent = JSON.stringify(jsonld); }
}

/* ---------- theme ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  const m = $('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#0A1220' : '#F2F5F8';
  const b = $('#theme-toggle'); if (b) { b.setAttribute('aria-pressed', String(t === 'dark')); b.setAttribute('aria-label', t === 'dark' ? 'Light mode on karein' : 'Dark mode on karein'); }
}
const currentTheme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

/* ---------- chrome: header, sheet, search, footer, to-top ---------- */
const NAV = [['/', 'Home'], ['/articles', 'Articles'], ['/articles?cat=ai', 'AI'], ['/articles?cat=python', 'Python'], ['/#newsletter', 'Newsletter']];
const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0A7468"/><stop offset="1" stop-color="#F5B544"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lg)"/><path d="M21.5 10.5c-1-2-3.2-2.6-5.2-2.2-2.8.6-3.6 3.3-1.6 5 1.2 1 3 1.2 4.2 2 1.9 1.3 1.3 4.1-1 4.7-2.2.6-4.6.1-5.6-2.1" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="21.8" cy="10.8" r="1.2" fill="#fff"/></svg>`;

export function mountChrome(active) {
  const path = location.pathname.replace(/\/$/, '') || '/';
  const isActive = href => { const [p] = href.split(/[?#]/); if (href.includes('?') || href.includes('#')) return false; return p === active; };
  const links = (cls = '') => NAV.map(([h, l]) => `<a href="${h}"${isActive(h) ? ' aria-current="page"' : ''}${cls}>${l}</a>`).join('');
  $('#site-header').outerHTML = `<header class="site-header"><div class="wrap header-in">
    <a class="brand" href="/" aria-label="Pythos Studio home">${logo}<span>Pythos<b> Studio</b></span></a>
    <nav class="nav" aria-label="Main navigation">${links()}</nav>
    <button class="search-trigger" type="button" data-open-search aria-haspopup="dialog">${icon('search')}<span>Articles search karein</span><kbd>Ctrl K</kbd></button>
    <button class="icon-btn search-icon-btn" type="button" data-open-search aria-label="Search kholein" aria-haspopup="dialog">${icon('search')}</button>
    <button class="icon-btn theme-btn" id="theme-toggle" type="button" aria-pressed="false">${icon('moon', 'moon')}${icon('sun', 'sun')}</button>
    <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="Menu kholein" aria-expanded="false" aria-controls="sheet">${icon('menu')}</button>
  </div></header>
  <div class="sheet" id="sheet" aria-hidden="true"><div class="sheet-bg" data-close-sheet></div>
    <div class="sheet-panel" role="dialog" aria-modal="true" aria-label="Mobile menu">
      <div class="sheet-top"><a class="brand" href="/">${logo}<span>Pythos<b> Studio</b></span></a><button class="icon-btn" type="button" data-close-sheet aria-label="Menu band karein">${icon('close')}</button></div>
      <nav aria-label="Mobile navigation">${links()}</nav>
      <div class="sheet-actions"><button class="btn btn-primary" type="button" data-open-search>${icon('search')} Search karein</button><button class="btn" type="button" data-theme-proxy>Theme badlein</button></div>
      <p class="sheet-note">Python, AI aur automation — Hinglish mein, seedhi aur practical.</p>
    </div></div>`;
  $('#site-footer').outerHTML = `<footer class="site-footer"><div class="wrap">
    <div class="foot-grid">
      <div><a class="brand" href="/">${logo}<span>Pythos<b> Studio</b></span></a><p>${esc(CONFIG.tagline)}. Har article mein simple examples, copy-paste code aur real kaam ki baatein.</p></div>
      <div><h4>Explore</h4><ul><li><a href="/">Home</a></li><li><a href="/articles">Saare articles</a></li><li><a href="/#newsletter">Newsletter</a></li></ul></div>
      <div><h4>Topics</h4><ul id="foot-topics"><li><a href="/articles">Sab topics</a></li></ul></div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} Pythos Studio. Sabhi adhikar surakshit.</span><span>Banaya gaya Hinglish padhne walon ke liye.</span></div></div></footer>
  <button class="to-top" id="to-top" type="button" aria-label="Upar jaayein">${icon('up')}</button>`;

  /* theme */
  applyTheme(currentTheme());
  const flip = () => { const t = currentTheme() === 'dark' ? 'light' : 'dark'; applyTheme(t); store.set('pythos-theme', t); };
  $('#theme-toggle').addEventListener('click', flip);
  $('[data-theme-proxy]').addEventListener('click', flip);

  /* sheet */
  const sheet = $('#sheet'), mb = $('#menu-btn');
  const setSheet = open => {
    sheet.classList.toggle('open', open); sheet.setAttribute('aria-hidden', String(!open)); mb.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('.sheet-panel .icon-btn', sheet).focus(); else mb.focus({ preventScroll: true });
  };
  mb.addEventListener('click', () => setSheet(true));
  $$('[data-close-sheet]').forEach(e => e.addEventListener('click', () => setSheet(false)));
  $$('.sheet-panel nav a').forEach(a => a.addEventListener('click', () => { sheet.classList.remove('open'); document.body.style.overflow = ''; }));
  sheet.addEventListener('keydown', e => { if (e.key === 'Escape') setSheet(false); else trapTab(e, $('.sheet-panel', sheet)); });
  matchMedia('(min-width:900px)').addEventListener('change', e => { if (e.matches && sheet.classList.contains('open')) setSheet(false); });

  /* to top */
  const tt = $('#to-top');
  addEventListener('scroll', () => tt.classList.toggle('show', scrollY > 600), { passive: true });
  tt.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  initSearch(setSheet);
  loadArticles().then(list => {
    const ft = $('#foot-topics'); if (ft) ft.innerHTML = categoriesOf(list).map(c => `<li><a href="/articles?cat=${c.slug}">${esc(c.name)}</a></li>`).join('') + '<li><a href="/articles">Sab topics</a></li>';
  }).catch(() => {});
}

function trapTab(e, box) {
  if (e.key !== 'Tab') return;
  const f = $$('a[href],button:not([disabled]),input', box).filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- search modal ---------- */
function initSearch(closeSheet) {
  const m = document.createElement('div');
  m.className = 'smodal'; m.id = 'smodal';
  m.innerHTML = `<div class="smodal-bg" data-close-search></div>
  <div class="smodal-box" role="dialog" aria-modal="true" aria-label="Articles search">
    <div class="smodal-in">${icon('search')}<input id="sq" type="search" placeholder="Title, topic ya tag likhein…" autocomplete="off" aria-label="Search articles" aria-controls="sres"><button class="icon-btn" type="button" data-close-search aria-label="Search band karein">${icon('close')}</button></div>
    <ul class="smodal-list" id="sres" role="listbox" aria-label="Search results"></ul>
    <div class="smodal-foot"><span>Up/Down se chunein, Enter se kholein</span><a class="link" id="see-all" href="/articles" style="min-height:auto">Saare results dekhein</a></div>
  </div>`;
  document.body.append(m);
  const input = $('#sq', m), list = $('#sres', m), seeAll = $('#see-all', m);
  let items = [], sel = -1, opener;
  const render = async () => {
    const all = await loadArticles().catch(() => []);
    const q = input.value.trim();
    items = searchArticles(all, q).slice(0, 6); sel = items.length ? 0 : -1;
    seeAll.href = q ? `/articles?q=${encodeURIComponent(q)}` : '/articles';
    list.innerHTML = items.length ? items.map((a, i) => `<li role="option" aria-selected="${i === sel}"><a href="${a.url}" tabindex="-1"><img src="${esc(a.coverUrl)}" alt="" width="64" height="44" loading="lazy"><span><strong>${esc(a.title)}</strong><small>${esc(a.category)} — ${fmtDate(a.date)}</small></span></a></li>`).join('') : `<li class="smodal-empty">"${esc(q)}" ke liye koi article nahi mila. Doosra keyword try karein.</li>`;
  };
  const open = () => { opener = document.activeElement; closeSheet(false); m.classList.add('open'); document.body.style.overflow = 'hidden'; input.value = ''; render(); setTimeout(() => input.focus(), 10); };
  const close = () => { m.classList.remove('open'); document.body.style.overflow = ''; opener?.focus?.({ preventScroll: true }); };
  const mark = () => $$('[role=option]', list).forEach((li, i) => { li.setAttribute('aria-selected', String(i === sel)); if (i === sel) li.scrollIntoView({ block: 'nearest' }); });
  document.addEventListener('click', e => { if (e.target.closest('[data-open-search]')) open(); if (e.target.closest('[data-close-search]')) close(); });
  input.addEventListener('input', render);
  m.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); sel = (sel + 1) % items.length; mark(); }
    else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[sel]) location.href = items[sel].url; else if (input.value.trim()) location.href = seeAll.href; }
    else trapTab(e, m);
  });
  document.addEventListener('keydown', e => {
    const typing = /input|textarea/i.test(document.activeElement?.tagName);
    if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); m.classList.contains('open') ? close() : open(); }
  });
}

/* ---------- newsletter ---------- */
export function initNewsletter(form) {
  if (!form) return;
  const input = $('input[type=email]', form), msg = $('.field-msg', form), btn = $('button[type=submit]', form);
  const RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const say = (t, kind) => { msg.textContent = t; msg.className = 'field-msg ' + kind; input.setAttribute('aria-invalid', String(kind === 'err')); };
  input.addEventListener('input', () => { if (msg.classList.contains('err')) say('', ''); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) return say('Email address likhna zaroori hai.', 'err');
    if (!RE.test(v)) return say('Email sahi nahi lag raha. Example: naam@gmail.com', 'err');
    btn.disabled = true;
    try {
      if (CONFIG.newsletterEndpoint) {
        const r = await fetch(CONFIG.newsletterEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: v }) });
        if (!r.ok) throw new Error('bad status');
        say('Subscribe ho gaya! Naye articles seedhe inbox mein aayenge.', 'ok'); input.value = '';
      } else {
        location.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent('Newsletter subscribe')}&body=${encodeURIComponent('Please add this email to the Pythos Studio newsletter: ' + v)}`;
        say('Aapka mail app khul raha hai. Wahan se "Send" dabayein.', 'ok');
      }
    } catch { say('Subscribe nahi ho paya. Thodi der baad dobara try karein.', 'err'); }
    finally { btn.disabled = false; }
  });
}
