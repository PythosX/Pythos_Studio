# Pythos Studio

Hinglish tech blog:
zero dependencies, build step ke bina chalne wali static website. Plain HTML, CSS aur ES-module JavaScript. Vercel par seedha deploy hoti hai.

## Features

Responsive navbar aur mobile menu, command-style search (`Ctrl/Cmd + K` ya `/`), category filters, featured article, reading progress, code copy buttons, share buttons (WhatsApp, X, LinkedIn, copy link), related articles, table of contents, back-to-top, light/dark theme (localStorage), newsletter form validation.

## Local par chalayein

```bash
node scripts/dev-server.mjs      # ya: npm run dev
# http://localhost:3000
```

Dev server `/blog/<slug>` URLs ko wahi tarah handle karta hai jaise `vercel.json` karta hai. `file://` se site nahi chalegi, kyunki articles `fetch()` se load hote hain.

## Naya blog kaise add karein (5 minute)

1. **Folder banayein:** `blogs/` ke andar article ke slug ke naam se folder. Slug mein sirf lowercase letters, numbers aur hyphen: `blogs/how-to-use-ai-tools/`
   (Shortcut: `templates/new-blog/` folder ko copy karke rename kar dein.)
2. **`article.json` add karein**, example neeche hai.
3. **`content.html` add karein.** Sirf article ka body HTML, `<h1>` ke bina.
4. **Images** folder ke `images/` mein rakhein, aur cover ka path `article.json` mein `"cover"` field mein likhein.
5. **Slug ko `blogs/index.json` mein add karein:**
   ```json
   { "articles": ["how-to-use-ai-tools", "python-automation-for-beginners", "meri-nayi-post"] }
   ```
6. **Check chalayein (optional lekin recommended):** `npm run check`
7. **Commit aur push:**
   ```bash
   git add . && git commit -m "New article: meri-nayi-post" && git push
   ```
8. **Vercel apne aap deploy kar deta hai.** Build ke dauran `sitemap.xml` bhi update hota hai.

```text
blogs/
├── index.json
└── how-to-use-ai-tools/
    ├── article.json
    ├── content.html
    └── images/
        └── cover.webp
```

Index mein slug add karte hi article **homepage latest, archive, search, category page aur related articles** mein apne aap aa jata hai. Homepage ya JavaScript edit nahi karna padta.

### `article.json` fields

| Field | Zaroori | Matlab |
|---|---|---|
| `title` | Haan | Article ka title (h1 aur card) |
| `excerpt` | Haan | Card, search aur page ke upar ki summary |
| `category` | Haan | Category naam. Nayi category likhne par filter chip aur topic card apne aap ban jaata hai |
| `date` | Haan | `YYYY-MM-DD`. Isi se newest-first sorting hoti hai |
| `cover` | Haan | Article folder ke relative path, jaise `images/cover.webp` |
| `description` | Nahi | SEO meta description (nahi di toh `excerpt` use hota hai) |
| `seoTitle` | Nahi | Browser title ke liye alag title |
| `tags` | Nahi | Search aur related articles mein kaam aate hain |
| `author` | Nahi | Default: Pythos Studio |
| `updated` | Nahi | Structured data aur sitemap `lastmod` |
| `readingTime` | Nahi | Minutes. Nahi diya toh article page par word count se calculate hota hai |
| `coverAlt` | Nahi | Cover image ka alt text (accessibility ke liye dena accha hai) |
| `featured` | Nahi | `true` wala sabse naya article homepage hero mein aata hai |
| `published` | Nahi | `false` karne par article chhup jata hai (draft) |

### `content.html` mein kya use kar sakte hain

`<h2>`, `<h3>`, `<p>`, `<ul>`, `<ol>`, `<table>`, `<blockquote>`, `<figure>`, `<img>`. Extra helpers:

- Highlight box: `<div class="callout"><b>Title</b>Text</div>` ya `class="callout warn"`
- Code block: `<pre><code class="language-python">...</code></pre>`. Highlighting aur Copy button apne aap lagte hain. `<` aur `>` ko `&lt;` aur `&gt;` likhein.
- Images: `images/photo.webp` jaise relative path chalte hain. Width aur height dene se layout jump nahi hota.
- Har `<h2>` se Table of Contents apne aap banta hai.

Internal links hamesha `/blog/<slug>` format mein likhein.

## Deploy karein (Vercel)

1. Project GitHub par push karein, phir Vercel mein **Add New, Project** se import karein. Framework preset: **Other**. Build settings `vercel.json` se aati hain.
2. **Apna domain set karein.** Placeholder `https://YOUR-DOMAIN.vercel.app` canonical, Open Graph, structured data, `robots.txt` aur `sitemap.xml` mein hai. Ek command se sab badal jaata hai:
   ```bash
   node scripts/set-domain.mjs https://aapka-domain.com
   ```
   Phir `assets/js/config.js` mein `contactEmail` bhi badlein.
3. **Newsletter:** `assets/js/config.js` ke `newsletterEndpoint` mein Formspree, Buttondown ya Web3Forms ka POST URL daalein. Khali rahne par Subscribe button user ka mail app kholta hai (`mailto:`), kuch fake save nahi hota.

## Project structure

```text
index.html  articles.html  article.html  404.html
assets/css/styles.css          # design tokens (CSS variables), light + dark
assets/js/core.js              # theme, navbar, search, newsletter, data loading, SEO helpers
assets/js/{home,archive,article}.js
assets/js/config.js            # site URL, email, newsletter endpoint
blogs/index.json               # published slugs ki list
blogs/<slug>/{article.json,content.html,images/}
templates/new-blog/            # copy karne ke liye starter
scripts/                       # dev-server, generate-sitemap, validate-blogs, set-domain
vercel.json  robots.txt  sitemap.xml
```

## Customize

- **Colors:** `assets/css/styles.css` ke top mein `:root` (light) aur `:root[data-theme="dark"]` variables.
- **Navbar links:** `assets/js/core.js` mein `NAV` array.
- **Fonts:** System fonts use hote hain taaki site halki rahe (Devanagari ke liye bhi). Google Fonts chahiye toh `font-family` variable `--font` mein add karein.

## Jaanne layak baatein

- Articles browser mein JavaScript se render hote hain. Google JS chalata hai, lekin kuch social previews (WhatsApp, X) `/blog/<slug>` par article-specific Open Graph tags nahi dikhayenge, kyunki wo JS nahi chalate. Agar article-wise link previews zaroori hain, toh build step mein har article ka static HTML generate karna agla kadam hoga.
- Search aur filters browser mein chalte hain. Kuch sau articles tak ye bilkul theek rahega.

## Article page error fix (v1.1)
- `npm run build` ab har article ke liye real page `blog/<slug>/index.html` banata hai, isliye `/blog/<slug>` bina rewrite ke bhi chalta hai (Vercel, GitHub Pages, koi bhi static host). Social link previews bhi ab article-wise dikhte hain.
- Naya article add karne ke baad: `npm run check`, phir `npm run build`, aur `blog/` folder bhi commit karein.

Developed By PythosX
