import { $, $$, esc, slugify, fmtDate, loadArticles, related, cardHTML, mountChrome, setMeta, abs, icon, copyText, toast } from './core.js';
mountChrome('/articles');
const root = $('#article-root');
const slug = document.documentElement.dataset.slug || (location.pathname.match(/\/blog\/([^/]+)/) || [])[1] || new URLSearchParams(location.search).get('slug');

const notFound = (why) => {
  const hint = location.protocol === 'file:' ? '<p style="color:var(--muted)">Site ko <code>file://</code> se nahi kholein. Terminal mein <code>npm run dev</code> chalayein aur <code>http://localhost:3000</code> kholein.</p>' : '';
  setMeta({ title: 'Article nahi mila | Pythos Studio', description: 'Ye article exist nahi karta ya hata diya gaya hai.', canonical: abs('/articles'), image: abs('/assets/img/og-default.png') });
  root.innerHTML = '<div class="wrap nf"><h1>404</h1><h2>Ye article nahi mila</h2><p style="color:var(--muted)">Link galat ho sakta hai ya article hata diya gaya hai.</p>' + hint + '<a class="btn btn-primary" href="/articles">Saare articles dekhein</a></div>';
};

/* tiny syntax highlighter (python / js / bash) */
const KW = /\b(def|class|return|if|elif|else|for|while|in|import|from|as|with|try|except|finally|raise|lambda|not|and|or|is|None|True|False|pass|break|continue|const|let|var|function|new|await|async|export|print)\b/g;
function highlight(code, lang) {
  const out = []; const stash = h => String.fromCharCode(0xE000 + out.push(h) - 1);
  let s = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const cmt = lang === 'bash' || lang === 'python' || lang === 'py' ? /(#.*)$/gm : /(\/\/.*)$/gm;
  s = s.replace(/("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/g, m => stash(`<span class="tk-s">${m}</span>`));
  s = s.replace(cmt, m => stash(`<span class="tk-c">${m}</span>`));
  if (lang !== 'bash' && lang !== 'text') {
    s = s.replace(KW, '<span class="tk-k">$1</span>').replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tk-n">$1</span>').replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="tk-f">$1</span>');
  }
  return s.replace(/[\uE000-\uF8FF]/g, ch => out[ch.charCodeAt(0) - 0xE000]);
}

function enhanceCode(box) {
  $$('pre', box).forEach(pre => {
    const codeEl = pre.querySelector('code') || pre; const raw = codeEl.textContent.replace(/\n$/, '');
    const lang = ((codeEl.className.match(/language-(\w+)/) || [])[1] || pre.dataset.lang || 'text').toLowerCase();
    codeEl.innerHTML = highlight(raw, lang);
    const wrap = document.createElement('div'); wrap.className = 'code';
    wrap.innerHTML = `<div class="code-bar"><span>${esc(lang)}</span><button class="copy-btn" type="button" aria-label="Code copy karein">${icon('copy')}<span>Copy</span></button></div>`;
    pre.replaceWith(wrap); wrap.append(pre);
    if (!pre.contains(codeEl)) pre.append(codeEl);
    const btn = $('.copy-btn', wrap); let t;
    btn.addEventListener('click', async () => {
      const ok = await copyText(raw);
      btn.classList.toggle('done', ok); btn.querySelector('span').textContent = ok ? 'Copied!' : 'Copy fail'; if (ok) toast('Code copy ho gaya');
      clearTimeout(t); t = setTimeout(() => { btn.classList.remove('done'); btn.querySelector('span').textContent = 'Copy'; }, 1800);
    });
  });
}

function buildToc(box) {
  const hs = $$('h2', box); const toc = $('#toc');
  if (hs.length < 2) { toc.hidden = true; return; }
  const used = new Set();
  hs.forEach((h, i) => { let id = h.id || slugify(h.textContent) || `section-${i + 1}`; while (used.has(id)) id += '-x'; used.add(id); h.id = id; });
  $('#toc-list').innerHTML = hs.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join('');
  const links = $$('a', toc);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-90px 0px -65% 0px' });
  hs.forEach(h => io.observe(h));
}

function initProgress(box) {
  const bar = $('#progress'); let tick = false;
  const update = () => {
    const r = box.getBoundingClientRect(); const total = r.height - innerHeight * 0.6;
    const p = total > 0 ? Math.min(1, Math.max(0, (-r.top + 80) / total)) : 1;
    bar.style.transform = `scaleX(${p})`; bar.setAttribute('aria-valuenow', Math.round(p * 100)); tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update); update();
}

function initShare(a) {
  const url = location.href.split('#')[0], text = encodeURIComponent(a.title);
  const set = (id, href) => { const el = $(id); if (el) el.href = href; };
  set('#sh-wa', `https://wa.me/?text=${text}%20${encodeURIComponent(url)}`);
  set('#sh-x', `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`);
  set('#sh-in', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
  $('#sh-copy').addEventListener('click', async () => toast((await copyText(url)) ? 'Link copy ho gaya' : 'Copy nahi ho paya'));
  if (navigator.share) { const n = $('#sh-native'); n.hidden = false; n.addEventListener('click', () => navigator.share({ title: a.title, text: a.excerpt, url }).catch(() => {})); }
}

(async () => {
  if (!slug) return notFound();
  let all; try { all = await loadArticles(); } catch (e) { console.error(e); return notFound(); }
  const a = all.find(x => x.slug === slug); if (!a) return notFound();
  let html;
  try { const r = await fetch(`/blogs/${slug}/content.html`); if (!r.ok) throw new Error(r.status); html = await r.text(); } catch (e) { console.error(e); return notFound(); }

  const tpl = $('#article-tpl').content.cloneNode(true);
  root.replaceChildren(tpl);
  const box = $('#prose'); box.innerHTML = html;
  $$('img', box).forEach((img, i) => { const s = img.getAttribute('src') || ''; if (s && !/^(\/|https?:|data:)/.test(s)) img.src = `/blogs/${slug}/${s.replace(/^\.\//, '')}`; img.loading = 'lazy'; img.decoding = 'async'; });
  $$('table', box).forEach(t => { const w = document.createElement('div'); w.className = 'table-wrap'; t.replaceWith(w); w.append(t); });
  $$('a[href^="http"]', box).forEach(l => { l.target = '_blank'; l.rel = 'noopener noreferrer'; });

  const words = (box.textContent.match(/\S+/g) || []).length;
  const rt = a.readingTime || Math.max(1, Math.round(words / 200));
  $('#a-cat').textContent = a.category; $('#a-cat').href = `/articles?cat=${a.categorySlug}`; $('#a-crumb').textContent = a.category; $('#a-crumb').href = `/articles?cat=${a.categorySlug}`;
  $('#a-title').textContent = a.title; $('#a-excerpt').textContent = a.excerpt;
  $('#a-avatar').textContent = (a.author || 'P').trim().charAt(0).toUpperCase(); $('#a-author').textContent = a.author || 'Pythos Studio';
  const time = $('#a-date'); time.textContent = fmtDate(a.date); time.dateTime = a.date; $('#a-rt').textContent = `${rt} min read`;
  const img = $('#a-cover'); img.src = a.coverUrl; img.alt = a.coverAlt || a.title;
  $('#a-tags').innerHTML = a.tags.map(t => `<a class="tag" href="/articles?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('');

  const canonical = abs(a.url);
  setMeta({
    title: `${a.seoTitle || a.title} | Pythos Studio`, description: a.description || a.excerpt, canonical, image: abs(a.coverUrl), type: 'article',
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description || a.excerpt, image: [abs(a.coverUrl)], datePublished: a.date, dateModified: a.updated || a.date, inLanguage: 'hi-Latn', keywords: a.tags.join(', '), articleSection: a.category, author: { '@type': 'Person', name: a.author || 'Pythos Studio' }, publisher: { '@type': 'Organization', name: 'Pythos Studio', logo: { '@type': 'ImageObject', url: abs('/assets/img/logo.png') } }, mainEntityOfPage: { '@type': 'WebPage', '@id': canonical } }
  });
  document.documentElement.lang = 'hi-Latn';

  enhanceCode(box); buildToc(box); initProgress(box); initShare(a);
  const rel = related(all, a, 3);
  $('#related-grid').innerHTML = rel.map(x => cardHTML(x)).join('');
  if (!rel.length) $('#related').hidden = true;
  if (location.hash) $(CSS.escape ? '#' + CSS.escape(location.hash.slice(1)) : location.hash)?.scrollIntoView();
})();
