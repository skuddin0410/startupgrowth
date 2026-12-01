#!/usr/bin/env node
/**
 * Builds the complete static website into dist/.
 *
 *   node scripts/build.mjs
 *
 * Inputs:  site.config.json, content/*.json (from the import), content/new-articles/,
 *          src/assets/ (CSS, JS, fonts), public/ (images, copied as-is)
 * Output:  dist/  — upload this folder to any static host.
 *
 * No dependencies: plain Node 18+.
 */
import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const C = JSON.parse(await fs.readFile(path.join(ROOT, 'site.config.json'), 'utf8'));
const SITE = C.siteUrl.replace(/\/$/, '');
const BUILD_DATE = new Date();
const VERSION = BUILD_DATE.getTime().toString(36);
// BASE_PATH: set when the site is served from a sub-folder (e.g. a GitHub Pages preview). Leave empty for the real domain.
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
// PREVIEW=1: hide the build from search engines and show a preview banner.
const PREVIEW = !!process.env.PREVIEW;

const readJSON = async (p, fallback) => { try { return JSON.parse(await fs.readFile(path.join(ROOT, p), 'utf8')); } catch { return fallback; } };
let posts = await readJSON('content/posts.json', null);
if (!posts) { console.error('content/posts.json not found. Run: node scripts/import-wordpress.mjs'); process.exit(1); }
posts = posts.filter((p) => !/^test-post-/i.test(p.slug || '') && !/^test post\b/i.test(p.title || ''));
const pages = await readJSON('content/pages.json', []);
const PROVINCES = await readJSON('content/provinces.json', []);
const categories = await readJSON('content/categories.json', []);
const tags = await readJSON('content/tags.json', []);

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (d) => new Date(d).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Toronto' });
const fmtShort = (d) => new Date(d).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: 'America/Toronto' });
const mins = (p) => p.minutes || Math.max(1, Math.round((p.words || 0) / 230));
const trunc = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const tagBySlug = Object.fromEntries(tags.map((t) => [t.slug, t]));
const sectionOfCat = {};
for (const s of C.sections) for (const c of s.categories) sectionOfCat[c] = s;
const sectionByKey = Object.fromEntries(C.sections.map((s) => [s.key, s]));
const initialsOf = (n) => String(n || '').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const tone = (i) => 'tone-' + (Math.abs(i) % 4);

/* ---------- new articles written for the relaunch ---------- */
if (C.includeNewArticles !== false) {
  const meta = await readJSON('content/new-articles/_meta.json', []);
  const cats = { 'canada-growth-incentive-explained': ['tax', 'funding'], 'sred-just-doubled': ['tax', 'innovation'], 'early-stage-money-is-drying-up': ['funding', 'investment'] };
  for (const m of meta) {
    if (posts.some((p) => p.slug === m.slug)) continue;
    const html = await fs.readFile(path.join(ROOT, 'content/new-articles', m.slug + '.html'), 'utf8');
    let graphic = null;
    try { graphic = await fs.readFile(path.join(ROOT, 'content/new-articles', m.slug + '.graphic.html'), 'utf8'); } catch {}
    const imgFile = path.join(ROOT, 'public/images/articles', m.slug + '.jpg');
    const hasImg = fss.existsSync(imgFile);
    const coverWord = { 'canada-growth-incentive-explained': '$15M', 'sred-just-doubled': '$6M', 'early-stage-money-is-drying-up': '−40%' }[m.slug];
    posts.push({
      id: 'new-' + m.slug, type: 'post', slug: m.slug, path: '/' + m.slug + '/',
      date: '2026-11-30T09:00:00', modified: '2026-12-01T09:00:00',
      title: m.title, excerpt: m.excerpt, kicker: m.kicker, keyPoints: m.keyPoints, sources: m.sources, minutes: m.minutes,
      author: { name: 'Startup Growth Editorial Team', slug: 'editorial-team' },
      categories: (cats[m.slug] || ['latest-news']).filter((c) => catBySlug[c] || true), tags: [],
      image: hasImg ? { full: '/images/articles/' + m.slug + '.jpg', large: '/images/articles/' + m.slug + '.jpg', thumb: '/images/articles/' + m.slug + '.jpg', width: 1280, height: 720, alt: m.title } : null,
      graphic, coverWord, words: 0, html, isNew: true
    });
  }
}
posts.sort((a, b) => String(b.date).localeCompare(String(a.date)));

const sectionOf = (p) => { for (const c of p.categories || []) if (sectionOfCat[c]) return sectionOfCat[c]; return null; };
const primaryCat = (p) => (p.categories || []).map((c) => catBySlug[c]).find((c) => c && c.slug !== 'uncategorized') || null;
const kickerOf = (p) => {
  if (p.kicker) return esc(p.kicker);
  const s = sectionOf(p), c = primaryCat(p);
  if (s) return `<a href="/section/${s.key}/">${esc(s.label)}</a>`;
  if (c) return `<a href="/category/${c.slug}/">${esc(c.name)}</a>`;
  return 'Startup Growth';
};
const labelOf = (p) => { const s = sectionOf(p); if (s) return s.label; const c = primaryCat(p); return c ? c.name : 'Story'; };

// Forms from WordPress plugins cannot work on a static site: swap them for a note.
const cleanHtml = (html) => String(html || '')
  .replace(/<form[\s\S]*?<\/form>/gi, '<p class="small">[This form was part of the old WordPress site. Your developer should reconnect it — see README.]</p>')
  .replace(/<p>\s*(&nbsp;|\u00a0)?\s*<\/p>/gi, '')
  .replace(/<h1(\s[^>]*)?>/gi, '<h2$1>').replace(/<\/h1>/gi, '</h2>');

const cover = (p, i, cls = '') => {
  const href = p.path;
  if (p.image && p.image.thumb) return `<a class="cover ${cls}" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(p.image.thumb)}" alt="" loading="lazy" decoding="async"></a>`;
  const word = p.coverWord || labelOf(p).split(/[ &]/)[0];
  return `<a class="cover ${cls}" href="${href}" tabindex="-1" aria-hidden="true"><span class="ph ${tone(i)}">${esc(word)}</span></a>`;
};

const LOGO = `<a class="logo" href="/" aria-label="Startup Growth home"><img src="/assets/logo-white.png" alt="Startup Growth" width="115" height="44"></a>`;
const ICON_SEARCH = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const ICON_MENU = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

function header(active) {
  const links = C.navSections.map((k) => sectionByKey[k]).filter(Boolean)
    .map((s) => `<a href="/section/${s.key}/"${active === s.key ? ' class="on" aria-current="page"' : ''}>${esc(s.label)}</a>`).join('');
  const alert = C.alert && (!C.alert.until || new Date(C.alert.until + 'T23:59:59-08:00') >= BUILD_DATE)
    ? `<a class="deadline-bar" href="${esc(C.alert.href)}" data-until="${esc(C.alert.until || '')}"><div class="wrap"><span class="tag">${esc(C.alert.label)}</span><strong>${esc(C.alert.text)}</strong><span class="more">${esc(C.alert.cta || 'Details →')}</span></div></a>` : '';
  return `<a class="skip" href="#main">Skip to content</a>
<header>
<div class="topbar"><div class="wrap">${LOGO}
<div class="topbar-right"><span class="tagline">${esc(C.tagline)}</span>
<a class="icon-btn" href="/search/" aria-label="Search">${ICON_SEARCH}</a>
<a class="btn btn-red" href="/subscription/">Subscribe free</a>
<button type="button" class="icon-btn menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="mainnav">${ICON_MENU}</button></div>
</div></div>
<nav class="mainnav" id="mainnav" aria-label="Sections"><div class="wrap">${links}<a href="/provinces/"${active === 'provinces' ? ' class="on" aria-current="page"' : ''}>Provinces</a><a class="tools-link${active === 'tools' ? ' on' : ''}" href="/tools/">Founder tools</a></div></nav>
${alert}
</header>`;
}

function footer() {
  const sec = C.navSections.slice(0, 6).map((k) => sectionByKey[k]).filter(Boolean).map((s) => `<a href="/section/${s.key}/">${esc(s.label)}</a>`).join('');
  const soc = Object.entries(C.social || {}).filter(([, u]) => u && !u.startsWith('[')).map(([k, u]) => `<a href="${esc(u)}" rel="noopener">${esc({ linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook', x: 'X' }[k] || k)}</a>`).join('');
  return `<footer class="site-foot"><div class="wrap">
<div class="foot-cols">
<div style="display:flex;flex-direction:column;gap:12px"><img src="/assets/logo-white.png" alt="Startup Growth" width="110" height="42" style="display:block"><span style="font-size:14px;line-height:1.55">News, funding and tools for Canadian founders and the people who back them. Part of the CanadianSME family.</span></div>
<nav aria-label="Sections"><span class="h">Read</span>${sec}<a href="/latest/">All stories</a></nav>
<nav aria-label="Founder tools"><span class="h">Founder tools</span><a href="/tools/funding-finder/">Funding Finder</a><a href="/tools/deadlines/">Founder Deadlines</a><a href="/tools/calculators/">SR&amp;ED and runway calculators</a><a href="/tools/checkers/">GST/HST and growth-incentive checkers</a><a href="/provinces/">Province guides</a></nav>
<nav aria-label="Magazine"><span class="h">Magazine</span><a href="/about-us/">About us</a><a href="/our-authors/">Our authors</a><a href="/podcast/">Podcast</a><a href="/our-team/">Our team</a><a href="/editorial-calender/">Editorial calendar</a><a href="/contact-us/">Contact</a>${soc}</nav>
</div>
<div class="foot-legal"><span>© ${BUILD_DATE.getFullYear()} Startup Growth Magazine · General information, not tax, legal or investment advice.</span><div><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/feed.xml">RSS</a><a href="/sitemap.xml">Sitemap</a></div></div>
</div></footer>`;
}

const ORG_LD = { '@context': 'https://schema.org', '@type': 'NewsMediaOrganization', '@id': SITE + '/#org', name: C.siteName, alternateName: 'Startup Growth', url: SITE + '/', slogan: 'Canada’s Premier Startup & Scale-Up Magazine', logo: { '@type': 'ImageObject', url: SITE + '/assets/logo-dark.png', width: 313, height: 120 }, areaServed: { '@type': 'Country', name: 'Canada' }, parentOrganization: { '@type': 'Organization', name: 'CanadianSME Small Business Magazine', url: 'https://canadiansme.ca/' }, address: { '@type': 'PostalAddress', streetAddress: '6345 Dixie Rd, Unit 202', addressLocality: 'Mississauga', addressRegion: 'ON', addressCountry: 'CA' }, email: 'info@startupgrowth.ca', sameAs: Object.values(C.social || {}).filter((u) => /^https?:/.test(u || '')) };
function layout({ title, description, url, image, imageAlt, type = 'website', active, body, jsonld, scripts = [], noindex = false, published, modified, crumbs, seoTitle }) {
  const full = seoTitle || (title === C.siteName ? title : title.length > 52 ? title : title + ' | Startup Growth');
  const ld = [ORG_LD];
  if (jsonld) ld.push(jsonld);
  if (crumbs && crumbs.length) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumbs].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
  const desc = trunc(description || C.tagline, 158);
  const canon = SITE + url;
  const og = image ? (image.startsWith('http') ? image : SITE + image) : SITE + '/images/og-default.jpg';
  return `<!doctype html>
<html lang="${C.language || 'en-CA'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canon)}">
<link rel="alternate" hreflang="en-CA" href="${esc(canon)}">
<link rel="alternate" hreflang="x-default" href="${esc(canon)}">
${noindex || PREVIEW ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'}
<meta name="theme-color" content="#111114">
<meta name="geo.region" content="CA">
<meta name="geo.placename" content="Canada">
<script>window.SG_BASE=${JSON.stringify(BASE)}</script>
<meta property="og:site_name" content="${esc(C.siteName)}">
<meta property="og:locale" content="en_CA">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(trunc(description || C.tagline, 200))}">
<meta property="og:url" content="${esc(canon)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:alt" content="${esc(imageAlt || title)}">
${image ? '' : '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(og)}">
${published ? `<meta property="article:published_time" content="${esc(published)}">` : ''}${modified ? `\n<meta property="article:modified_time" content="${esc(modified)}">` : ''}
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSION}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Startup Growth Magazine" href="/feed.xml">
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${PREVIEW ? '<div style="background:#FFE08A;color:#111114;font:600 13px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;text-align:center">Preview of the new startupgrowth.ca · articles copied from the current site · not yet live</div>' : ''}
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/site.js?v=${VERSION}" defer></script>
${scripts.map((s) => `<script src="${/^https?:/.test(s) ? s : s + '?v=' + VERSION}" defer></script>`).join('\n')}
</body>
</html>
`;
}

const files = new Map();
const out = (url, html) => {
  const rel = url.endsWith('/') ? url + 'index.html' : url;
  files.set(rel.replace(/^\//, ''), html);
};

/* ---------- shared blocks ---------- */
function newsletter(light = false) {
  const action = C.newsletter && C.newsletter.formAction;
  return `<section id="newsletter" aria-labelledby="nl-h" class="${light ? 'band on-light' : 'band-ink'}"><div class="wrap newsletter">
<div class="copy"><span class="kicker" style="color:${light ? 'var(--red-text)' : 'var(--red-on-dark)'}">Free · every Tuesday</span><h2 id="nl-h">The Founder Brief</h2><p${light ? ' style="color:var(--body)"' : ''}>The week's raises, open funding calls and the deadlines that matter, in a five-minute read. Add Funding Alerts to get new grants the day they open.</p></div>
<form class="nl-form" method="post"${action ? ` action="${esc(action)}" target="_blank"` : ''}>
<label for="nl-email${light ? '2' : ''}">Work email</label>
<div class="nl-row"><input id="nl-email${light ? '2' : ''}" type="email" name="EMAIL" required placeholder="you@company.ca" autocomplete="email"><button type="submit" class="btn btn-red" style="height:52px">Subscribe</button></div>
<label class="nl-check"><input type="checkbox" name="FUNDING_ALERTS" value="yes" checked>Also send me Funding Alerts</label>
<span class="nl-note">Unsubscribe any time. We never share your email.</span><span class="nl-msg" role="status"></span>
</form></div></section>`;
}
const TOOLS = [
  { href: '/tools/funding-finder/', mark: '$', name: 'Funding Finder', desc: 'Federal grants, loans, tax credits and wage subsidies, filtered by what you need.' },
  { href: '/tools/deadlines/', mark: '31', name: 'Founder Deadlines', desc: 'Tax filings, SR&ED, payroll and funding-call dates in one calendar.' },
  { href: '/tools/calculators/', mark: '%', name: 'SR&ED & runway calculators', desc: 'Estimate your refundable credit and how many months of cash you have left.' },
  { href: '/tools/checkers/', mark: '✓', name: 'Checkers', desc: 'Do I need to charge GST/HST? Could my shares qualify for the Growth Incentive?' }
];
const toolCards = (list = TOOLS) => list.map((t) => `<a class="tool-card" href="${t.href}"><span class="tool-mark">${esc(t.mark)}</span><span class="n">${esc(t.name)}</span><span class="x">${esc(t.desc)}</span><span class="more">Open →</span></a>`).join('');
const rowItem = (p, i) => `<article class="row">${cover(p, i)}<div class="body"><span class="kicker">${kickerOf(p)}</span><h2><a href="${p.path}">${esc(p.title)}</a></h2>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 220))}</p>` : ''}<span class="meta">${p.author ? esc(p.author.name) + ' · ' : ''}${fmtDate(p.date)} · ${mins(p)} min read</span></div></article>`;
const card = (p, i) => `<article class="card">${cover(p, i)}<span class="kicker">${kickerOf(p)}</span><h3><a href="${p.path}">${esc(p.title)}</a></h3>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 140))}</p>` : ''}<span class="meta">${fmtDate(p.date)}</span></article>`;

function pager(base, page, total) {
  if (total <= 1) return '';
  const link = (n) => (n === 1 ? base : `${base}page/${n}/`);
  const parts = [];
  if (page > 1) parts.push(`<a href="${link(page - 1)}" rel="prev">← Newer</a>`);
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= 2) parts.push(n === page ? `<span class="cur" aria-current="page">${n}</span>` : `<a href="${link(n)}">${n}</a>`);
    else if (parts[parts.length - 1] !== '<span>…</span>') parts.push('<span>…</span>');
  }
  if (page < total) parts.push(`<a href="${link(page + 1)}" rel="next">Older →</a>`);
  return `<nav class="pager" aria-label="Pages">${parts.join('')}</nav>`;
}

const cardImg = (p, i) => p.image ? `<img src="${esc(p.image.thumb || p.image.large)}" alt="" loading="lazy" decoding="async">` : p.graphic ? `<span class="ph ${tone(i)}">${esc(p.coverWord || labelOf(p).split(/[ &]/)[0])}</span>` : `<span class="ph ${tone(i)}">${esc(p.coverWord || labelOf(p).split(/[ &]/)[0])}</span>`;
const lcard = (p, i) => `<article class="lcard"><a class="lc-img" href="${p.path}" tabindex="-1" aria-hidden="true">${cardImg(p, i)}</a><div class="lc-body"><span class="kicker">${esc(labelOf(p))}</span><h2><a href="${p.path}">${esc(p.title)}</a></h2>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 150))}</p>` : ''}<span class="meta">${fmtShort(p.date)}, ${new Date(p.date).getFullYear()} · ${mins(p)} min read</span></div></article>`;
function pager2(base, page, total) {
  if (total <= 1) return '';
  const link = (n) => (n === 1 ? base : `${base}page/${n}/`);
  const parts = [];
  if (page > 1) parts.push(`<a class="pg-txt" href="${link(page - 1)}" rel="prev">← Prev</a>`);
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= 1) parts.push(n === page ? `<span class="cur" aria-current="page">${n}</span>` : `<a href="${link(n)}">${n}</a>`);
    else if (parts[parts.length - 1] !== '<span class="gap">…</span>') parts.push('<span class="gap">…</span>');
  }
  if (page < total) parts.push(`<a class="pg-txt" href="${link(page + 1)}" rel="next">Next →</a>`);
  return `<nav class="pager2" aria-label="Pages">${parts.join('')}</nav>`;
}
let ARCHIVE_SIDE = null;
function archiveSide(base) {
  if (!ARCHIVE_SIDE) {
    const secs = C.sections.map((s) => ({ href: `/section/${s.key}/`, name: s.label, n: posts.filter((p) => (p.categories || []).some((c) => s.categories.includes(c))).length })).filter((x) => x.n);
    const cats = categories.filter((c) => c.slug !== 'uncategorized').map((c) => ({ href: `/category/${c.slug}/`, name: c.name, n: posts.filter((p) => (p.categories || []).includes(c.slug)).length })).filter((x) => x.n >= 3).sort((a, b) => a.name.localeCompare(b.name));
    ARCHIVE_SIDE = { secs, cats };
  }
  const li = (x) => `<a href="${x.href}"${x.href === base ? ' class="on" aria-current="page"' : ''}><span>${esc(x.name)}</span><small>${x.n}</small></a>`;
  return `<aside class="lst-side" aria-label="Browse articles"><div class="lst-side-in"><span class="lbl">Sections</span><a href="/latest/"${base === '/latest/' ? ' class="on" aria-current="page"' : ''}><span>All articles</span><small>${posts.length}</small></a><span class="sep" aria-hidden="true"></span>${ARCHIVE_SIDE.secs.map(li).join('')}<span class="lbl" style="margin-top:14px">Categories</span>${ARCHIVE_SIDE.cats.map(li).join('')}<span class="lbl" style="margin-top:14px">Provinces</span><a href="/provinces/"><span>All provinces &amp; territories</span><small>13</small></a></div></aside>`;
}
function archive({ base, title, intro, list, active, kicker, head = '' }) {
  const per = C.postsPerPage || 12;
  const total = Math.max(1, Math.ceil(list.length / per));
  const crumb = kicker === 'All stories' ? '' : `<a href="/latest/">Latest</a><span aria-hidden="true">/</span>`;
  for (let page = 1; page <= total; page++) {
    const slice = list.slice((page - 1) * per, page * per);
    const url = page === 1 ? base : `${base}page/${page}/`;
    const from = (page - 1) * per + 1, to = (page - 1) * per + slice.length;
    const body = `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span>${crumb}<span>${esc(title)}</span></nav></div></div>
<section class="wrap lst-head">${head}<div class="lst-head-txt">${eyebrow(kicker || 'Section')}<h1>${esc(title)}</h1><p>${intro ? esc(trunc(intro, 420)) + ' ' : ''}${list.length} ${list.length === 1 ? 'article' : 'articles'}, newest first.${page > 1 ? ` Page ${page} of ${total}.` : ''}</p></div>
<form class="lst-search" action="/search/" role="search"><label class="sr-only" for="lsq">Search all articles</label><input id="lsq" type="search" name="q" placeholder="Search all articles" autocomplete="off"><button type="submit" aria-label="Search">${ICON_SEARCH}</button></form></section>
<div class="wrap lst">${archiveSide(base)}<div class="lst-main"><div class="lst-grid">${slice.map(lcard).join('') || '<div class="empty">No stories here yet.</div>'}</div>
<div class="lst-foot"><span>Showing <strong>${list.length ? from : 0}–${to}</strong> of ${list.length}</span>${pager2(base, page, total)}</div></div></div>`;
    const kw = kicker === 'Author' ? `${title}, author at Startup Growth` : kicker === 'All stories' ? 'Latest Canadian startup news' : kicker === 'Section' ? `${title} news for Canadian startups` : kicker === 'Tag' ? `${title}: stories for Canadian founders` : `${title}: Canadian startup articles`;
    out(url, layout({ title: page > 1 ? `${title} (page ${page})` : title, seoTitle: `${kw}${page > 1 ? ` (page ${page})` : ''} | Startup Growth`, description: (intro ? trunc(intro, 110) + ' ' : `${title} for Canadian founders, startups and scaleups. `) + `Read ${list.length} ${list.length === 1 ? 'story' : 'stories'} from Startup Growth Magazine, Canada’s startup and scale-up magazine.`, url, active, body,
      crumbs: [[kicker === 'All stories' ? 'All stories' : title, base]], jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: SITE + url, inLanguage: 'en-CA', isPartOf: { '@type': 'WebSite', url: SITE + '/', name: C.siteName } } }));
  }
}

/* ---------- homepage slider (content/slider.json) ---------- */
const slider = await readJSON('content/slider.json', null);
const SKYLINE = '<svg class="hs-sky" aria-hidden="true" viewBox="0 0 1440 220" preserveAspectRatio="none"><path d="M0 220V170h40v-30h30v40h25v-60h35v60h20v-90h40v90h18v-40h30v40h22V95h12l6-50 6 50h12v125h20v-70h45v70h25v-110h30v110h20v-55h40v55h30V60h8V20h6l3-20 3 20h6v40h8v160h25v-80h35v80h20v-120h40v120h30v-65h28v65h22v-95h36v95h24v-45h30v45h28V80h44v140h20v-60h30v60h26v-100h34v100h24v-50h40v50h30v-85h30v85h28v-40h36v40h30v-120h40v120h24v-60h40v60H1440V220z" fill="currentColor"/></svg>';
function sliderHtml() {
  if (!slider || !slider.slides || !slider.slides.length) return '';
  const link = (h) => h === 'LATEST_ISSUE' ? C.links.latestIssue : h === 'SHARE_STORY' ? C.links.shareYourStory : h;
  const head = (t, a) => {
    if (!a) return esc(t);
    const i = t.toLowerCase().indexOf(a.toLowerCase());
    if (i < 0) return esc(t);
    return esc(t.slice(0, i)) + '<span class="hs-accent">' + esc(t.slice(i, i + a.length)) + '</span>' + esc(t.slice(i + a.length));
  };
  const n = slider.slides.length;
  const slides = slider.slides.map((sl, i) => `<div class="hs-slide hs-${esc(sl.theme || 'red')}${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}"${i === 0 ? '' : ' aria-hidden="true"'}>
${sl.background ? `<img class="hs-bg" src="${esc(sl.background)}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ''}
<div class="hs-glow" aria-hidden="true"></div><img class="hs-mark" src="/assets/emblem.png" alt="" aria-hidden="true">${SKYLINE}
<div class="wrap hs-inner">
<div class="hs-copy">
<p class="hs-eyebrow">${(sl.eyebrow || []).map(esc).join('<span aria-hidden="true">|</span>')}</p>
${i === 0 ? '<h1' : '<h2'} class="hs-title">${head(sl.headline, sl.accent)}${i === 0 ? '</h1>' : '</h2>'}
<span class="hs-rule" aria-hidden="true"></span>
<p class="hs-text">${esc(sl.text)}</p>
<div class="hs-btns">${sl.primary ? `<a class="hs-btn" href="${esc(link(sl.primary.href))}"${i ? ' tabindex="-1"' : ''}>${esc(sl.primary.label)} <span aria-hidden="true">→</span></a>` : ''}${sl.secondary ? `<a class="hs-link" href="${esc(link(sl.secondary.href))}"${i ? ' tabindex="-1"' : ''}><span class="hs-play" aria-hidden="true">›</span>${esc(sl.secondary.label)}</a>` : ''}</div>
</div>
<div class="hs-cover">${sl.cover ? `<img src="${esc(sl.cover)}" alt="${esc(sl.coverAlt || 'Magazine cover')}" ${i === 0 ? '' : 'loading="lazy"'}>` : `<div class="hs-cover-ph" role="img" aria-label="Cover coming soon"><img src="/assets/logo-white.png" alt="" width="150" height="58"><span class="hs-ph-issue">Startup Growth Magazine</span><span class="hs-ph-mid">Cover<br>coming soon</span><span class="hs-ph-foot">Canada's magazine for founders</span></div>`}</div>
</div></div>`).join('');
  const dots = slider.slides.map((sl, i) => `<button type="button" class="hs-dot${i === 0 ? ' is-active' : ''}" aria-label="Show slide ${i + 1}"${i === 0 ? ' aria-current="true"' : ''} data-i="${i}"></button>`).join('');
  return `<section class="hs" aria-roledescription="carousel" aria-label="Featured" data-autoplay="${Number(slider.autoplaySeconds) || 7}">
<div class="hs-track">${slides}</div>
<div class="wrap hs-controls"><div class="hs-dots">${dots}</div><div class="hs-arrows"><button type="button" class="hs-arrow hs-prev" aria-label="Previous slide">‹</button><button type="button" class="hs-arrow hs-next" aria-label="Next slide">›</button></div></div>
</section>`;
}

const REGIONS = ['West', 'Prairies', 'Central', 'Atlantic', 'North'];
const pvSummary = (P) => (P.facts || []).slice(0, 3).map((f) => f.value).filter((v) => v && v !== 'None').join(', ');
const pvIcon = (P, cls = 'pv-ic') => P.icon ? `<img class="${cls}" src="${esc(P.icon)}" alt="" width="44" height="44" loading="lazy">` : `<span class="${cls} pv-ic-txt" aria-hidden="true">${esc(P.code)}</span>`;
const pvCards = () => PROVINCES.map((P) => `<a class="pv-card" href="/provinces/${P.slug}/"><span class="pv-card-top">${pvIcon(P)}<span class="pv-card-n">${esc(P.name)}</span><span class="pv-arrow" aria-hidden="true">→</span></span><span class="pv-card-x">${esc(pvSummary(P))}</span></a>`).join('');
const STORY_BANNER = () => `<a class="side-banner" href="${esc(C.links.shareYourStory)}" target="_blank" rel="noopener"><img src="/images/banners/share-your-story.jpg" alt="Unveil your journey: share your business story with Startup Growth. Share your story now" width="336" height="280" loading="lazy"></a>`;
/* ---------- homepage ---------- */
const thumbImg = (p, i, size = 'thumb') => p.image && p.image[size] ? `<img src="${esc(p.image[size])}" alt="" loading="lazy" decoding="async">` : `<span class="ph ${tone(i)}">${esc(p.coverWord || labelOf(p).split(/[ &]/)[0])}</span>`;
const eyebrow = (t, dark) => `<span class="eyebrow${dark ? ' on-dark' : ''}">${esc(t)}</span>`;
const dateRead = (p) => `${fmtShort(p.date)}, ${new Date(p.date).getFullYear()} · ${mins(p)} min read`;
function topicBlock(sec, items, alt) {
  if (!items.length) return '';
  const [f, ...rest] = items;
  return `<section class="${alt ? 'band ' : ''}topic" aria-labelledby="tp-${sec.key}"><div class="wrap">
<div class="topic-head">${eyebrow('Topic')}<h2 id="tp-${sec.key}">${esc(sec.label)}</h2></div>
<div class="topic-grid">
<article class="topic-feat"><a class="cover" href="${f.path}" tabindex="-1" aria-hidden="true">${thumbImg(f, 0, 'large')}</a><h3><a href="${f.path}">${esc(f.title)}</a></h3>${f.excerpt ? `<p>${esc(trunc(f.excerpt, 260))}</p>` : ''}<span class="meta">${dateRead(f)}</span></article>
<div class="topic-list">${rest.map((q, i) => `<article class="tl-item"><a class="tl-thumb" href="${q.path}" tabindex="-1" aria-hidden="true">${thumbImg(q, i + 1)}</a><div><h3><a href="${q.path}">${esc(q.title)}</a></h3>${q.excerpt ? `<p>${esc(trunc(q.excerpt, 150))}</p>` : ''}<span class="meta">${dateRead(q)}</span></div></article>`).join('')}
<a class="btn btn-ink topic-all" href="/section/${sec.key}/">All ${esc(sec.label)} coverage <span aria-hidden="true">→</span></a></div>
</div></div></section>`;
}
{
  const used = new Set();
  const take = (arr, n) => { const r = []; for (const p of arr) { if (r.length >= n) break; if (!used.has(p.id)) { used.add(p.id); r.push(p); } } return r; };
  const featured = (C.featured || []).map((s) => posts.find((p) => p.slug === s)).filter(Boolean);
  const ticker = posts.slice(0, 10);
  const lead = take(featured.length ? featured : posts, 1)[0] || posts[0];
  used.add(lead.id);
  const seconds = take(featured.slice(1).concat(posts), 2);
  const inSec = (k) => posts.filter((p) => (p.categories || []).some((c) => (sectionByKey[k] || { categories: [] }).categories.includes(c)));
  const interviews = take(inSec('interviews'), 4);
  const topics = (C.homeTopics || []).map((k) => sectionByKey[k]).filter(Boolean).map((sec) => ({ sec, items: take(inSec(sec.key), 5) }));
  const leadImg = lead.image ? `<a class="cover" href="${lead.path}" tabindex="-1" aria-hidden="true"><img src="${esc(lead.image.large)}" alt="" fetchpriority="high"></a>` : lead.graphic ? `<a href="${lead.path}" style="display:block">${lead.graphic}</a>` : cover(lead, 0);
  const hs = sliderHtml();
  const mag = (slider && slider.slides && slider.slides[0]) || {};
  const magCover = mag.cover ? `<img src="${esc(mag.cover)}" alt="${esc(mag.coverAlt || 'Latest issue')}" loading="lazy">` : `<div class="hs-cover-ph" role="img" aria-label="Cover coming soon"><img src="/assets/logo-white.png" alt="" width="150" height="58"><span class="hs-ph-issue">Startup Growth Magazine</span><span class="hs-ph-mid">Cover<br>coming soon</span><span class="hs-ph-foot">Canada's magazine for founders</span></div>`;
  const explore = C.navSections.map((k) => sectionByKey[k]).filter(Boolean).map((sec, i) => { const list = inSec(sec.key); return { sec, n: list.length, latest: list[0], i }; }).filter((x) => x.n);
  const body = `${hs}
<section class="ticker" aria-label="Latest news"><div class="wrap ticker-in">
<span class="ticker-label"><span class="dot" aria-hidden="true"></span>Latest news</span>
<div class="ticker-track" tabindex="0">${ticker.map((p, i) => `<a class="tk-item" href="${p.path}"><span class="tk-thumb">${thumbImg(p, i)}</span><span class="tk-text"><span class="tk-cat">${esc(labelOf(p))}</span><span class="tk-title">${esc(p.title)}</span></span></a>`).join('')}</div>
<div class="ticker-nav"><button type="button" class="tk-btn" data-dir="-1" aria-label="Scroll latest news back">‹</button><button type="button" class="tk-btn" data-dir="1" aria-label="Scroll latest news forward">›</button></div>
</div></section>

<section class="wrap hero" aria-label="Top stories">
<article class="hero-main">${leadImg}<span class="kicker">${kickerOf(lead)}</span>${hs ? '<h2 class="lead-h">' : '<h1>'}<a href="${lead.path}">${esc(lead.title)}</a>${hs ? '</h2>' : '</h1>'}${lead.excerpt ? `<p class="dek">${esc(trunc(lead.excerpt, 240))}</p>` : ''}<span class="meta">${lead.author ? esc(lead.author.name) + ' · ' : ''}${fmtDate(lead.date)} · ${mins(lead)} min read</span></article>
<div class="hero-side">${seconds.map((p, i) => `<article class="card">${cover(p, i + 1)}<span class="kicker">${kickerOf(p)}</span><h2><a href="${p.path}">${esc(p.title)}</a></h2><span class="meta">${fmtDate(p.date)} · ${mins(p)} min read</span></article>`).join('')}</div>
</section>

${interviews.length ? `<section class="wrap conv" aria-labelledby="conv-h">
<div class="conv-main">
<div class="topic-head">${eyebrow('Interviews')}<h2 id="conv-h">In conversation</h2></div>
<div class="conv-grid">${interviews.map((p, i) => `<article class="conv-card"><a class="cover" href="${p.path}" tabindex="-1" aria-hidden="true">${thumbImg(p, i)}</a><div class="conv-body"><h3><a href="${p.path}">${esc(p.title)}</a></h3>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 150))}</p>` : ''}<div class="conv-foot"><span class="meta">Interview · ${fmtShort(p.date)}, ${new Date(p.date).getFullYear()}</span><a class="btn btn-red conv-btn" href="${p.path}">Read the interview</a></div></div></article>`).join('')}</div>
<div class="conv-more"><span>More conversations with <strong>Canadian founders and business leaders</strong>.</span><a class="btn btn-ink" href="/section/interviews/">View all interviews <span aria-hidden="true">→</span></a></div>
</div>
<aside class="conv-side" aria-label="Founder resources">
${STORY_BANNER()}
<div class="side-brief"><span class="t">Get the Founder Brief</span><p>Raises, funding calls and deadlines for Canadian founders, every Tuesday.</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div>
<div class="side-tools"><span class="lbl">Free founder tools</span>${TOOLS.map((t) => `<a href="${t.href}"><span class="tool-mark" style="width:34px;height:34px;font-size:12px">${esc(t.mark)}</span><span><strong>${esc(t.name)}</strong><small>${esc(trunc(t.desc, 52))}</small></span><span aria-hidden="true">›</span></a>`).join('')}<a class="more" href="/tools/" style="padding:12px 0 0">All tools →</a></div>
</aside>
</section>` : ''}

${newsletter()}
${topics[0] ? topicBlock(topics[0].sec, topics[0].items, false) : ''}
${topics[1] ? topicBlock(topics[1].sec, topics[1].items, true) : ''}

<section class="wrap sec" aria-labelledby="tools-h" style="padding-top:56px;padding-bottom:40px"><div class="sec-head"><div>${eyebrow('Free for founders')}<h2 id="tools-h" style="font-size:34px;margin-top:6px">Founder tools</h2><p class="meta" style="font-size:15px;margin-top:6px">Free, kept up to date by our editors, built for Canadian companies.</p></div><a class="more" href="/tools/">All tools →</a></div><div class="grid-4">${toolCards()}</div></section>

${topics.slice(2).map((t, i) => topicBlock(t.sec, t.items, i % 2 === 0)).join('\n')}

<section class="mag" aria-labelledby="mag-h"><div class="wrap mag-in">
<div class="mag-cover">${magCover}</div>
<div class="mag-copy">${eyebrow('Digital edition', true)}<h2 id="mag-h">The magazine</h2><span class="hs-rule" aria-hidden="true"></span>
<p>Startup Growth Magazine is free to read: founder interviews, funding news and practical advice for Canada's startups and scaleups.</p>
<ul><li><span class="mi" aria-hidden="true">✦</span><span><strong>Founder interviews</strong> with Canadian builders, investors and ecosystem leaders</span></li><li><span class="mi" aria-hidden="true">$</span><span><strong>Practical advice</strong> on funding, SR&amp;ED, hiring, AI and growth</span></li><li><span class="mi" aria-hidden="true">★</span><span><strong>Free to read</strong>, online or in the digital edition</span></li></ul>
<div class="mag-btns"><a class="btn btn-red" href="${esc(C.links.latestIssue)}">Read the latest issue</a><a class="btn ab-btn-ghost" href="/subscription/">Subscribe free</a></div>
${(slider && slider.issues || []).length ? `<div class="mag-past"><span class="lbl">Recent issues</span><div class="mag-past-row">${slider.issues.map((x) => `<a href="${esc(C.links.latestIssue)}" class="mag-iss"><img src="${esc(x.cover)}" alt="${esc(x.label + ': ' + x.title)}" loading="lazy" width="90" height="116"><span><small>${esc(x.label)}</small>${esc(x.title)}</span></a>`).join('')}</div></div>` : ''}
</div></div></section>

<section class="wrap explore" aria-labelledby="ex-h">
<div class="topic-head">${eyebrow('Browse')}<h2 id="ex-h">Explore by topic</h2><p class="meta" style="font-size:16px;max-width:620px">Pick a subject and dive in: every topic is packed with interviews, guides and stories from Canada's startup scene.</p></div>
<div class="ex-grid">${explore.map((x) => `<a class="ex-card" href="/section/${x.sec.key}/"><span class="ex-img">${x.latest ? thumbImg(x.latest, x.i) : ''}<span class="ex-arrow" aria-hidden="true">↗</span></span><span class="ex-count">${x.n} ${x.n === 1 ? 'story' : 'stories'}</span><span class="ex-name">${esc(x.sec.label)}</span><span class="ex-desc">${esc(x.sec.intro || '')}</span>${x.latest ? `<span class="ex-latest"><span>Latest</span>${esc(trunc(x.latest.title, 70))}</span>` : ''}</a>`).join('')}</div>
</section>

${PROVINCES.length ? `<section class="band pv-home" aria-labelledby="pv-h"><div class="wrap"><div class="topic-head">${eyebrow('Where you build')}<h2 id="pv-h">Business in your <span style="color:var(--red)">province</span></h2><p class="meta" style="font-size:16px;max-width:620px">Sales tax, workers’ compensation, payroll tax and provincial programs, tracked province by province.</p></div><div class="pv-grid">${pvCards()}</div></div></section>` : ''}

<div class="wrap promo-grid">
<a class="promo red" href="/section/awards/"><span class="kicker" style="color:#fff">Awards</span><span class="t">CanadianSME Startup Growth Awards 2026</span><p>Meet this year's winners, and nominate a company for 2027.</p><span style="font-weight:700;font-size:14px">See the winners →</span></a>
<a class="promo ink" href="/podcast/"><span class="kicker" style="color:var(--red-on-dark)">Podcast</span><span class="t">Founders, in their own words</span><p>Conversations with Canadian builders and investors.</p><span style="font-weight:700;font-size:14px">Listen →</span></a>
<a class="promo paper" href="/latest/"><span class="kicker">Archive</span><span class="t">Every story, newest first</span><p>Browse all ${posts.length} articles from Startup Growth.</p><span class="more">All stories →</span></a>
</div>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Building something in Canada? Tell us.</h2><p>Founders pitch their story, raise or milestone to our editors. We read every one.</p></div><a class="btn btn-ink" href="${esc(C.links.shareYourStory)}">Share your story</a></div></section>`;
  out('/', layout({ title: C.siteName, seoTitle: 'Startup Growth Magazine: Canadian startup news, funding and founder stories', description: 'Canada’s premier startup and scale-up magazine: funding news, founder interviews, provincial guides and free tools for Canadian startups.', url: '/', body,
    jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: C.siteName, url: SITE + '/', potentialAction: { '@type': 'SearchAction', target: SITE + '/search/?q={q}', 'query-input': 'required name=q' } } }));
}

/* ---------- articles ---------- */
const ICON = {
  linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21h-4z"/>',
  x: '<path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78zm-1.08 16.17h1.7L7.4 4.74H5.58z"/>',
  facebook: '<path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46H16.6V4.46A21 21 0 0 0 14.3 4.3c-2.28 0-3.8 1.39-3.8 3.94v2.26H8v3h2.5V21z"/>',
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/>',
  mail: '<path d="M3 5h18v14H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};
const svg = (k) => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">${ICON[k]}</svg>`;
const recent = posts.slice(0, 6);
for (const p of posts) {
  const s = sectionOf(p);
  const text = String(p.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 500).toLowerCase();
  const showDek = p.excerpt && (p.isNew || !text.includes(p.excerpt.slice(0, 60).toLowerCase()));
  const related = posts.filter((q) => q.id !== p.id && s && sectionOf(q) === s).slice(0, 4);
  const fill = related.length < 4 ? posts.filter((q) => q.id !== p.id && !related.includes(q)).slice(0, 4 - related.length) : [];
  const share = encodeURIComponent(SITE + p.path), st = encodeURIComponent(p.title);
  const pc = primaryCat(p);
  const tagLinks = (p.tags || []).map((t) => tagBySlug[t]).filter(Boolean).map((t) => `<a href="/tag/${t.slug}/">${esc(t.name)}</a>`)
    .concat((p.categories || []).map((c) => catBySlug[c]).filter((c) => c && c.slug !== 'uncategorized').map((c) => `<a href="/category/${c.slug}/">${esc(c.name)}</a>`));
  const fig = !p.image && p.graphic ? `<div class="ar-figure">${p.graphic}</div>` : p.image ? `<figure class="ar-figure"><img src="${esc(p.image.large || p.image.full)}" alt="${esc(p.image.alt || '')}"${p.image.width ? ` width="${p.image.width}" height="${p.image.height}"` : ''} fetchpriority="high">${p.image.caption ? `<figcaption>${esc(p.image.caption)}</figcaption>` : ''}</figure>` : '';
  const authorUrl = p.author && p.author.slug && !p.isNew ? `/author/${p.author.slug}/` : null;
  const initials = p.author ? p.author.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() : 'SG';
  const crumbLabel = s ? s.label : pc ? pc.name : 'Stories';
  const crumbHref = s ? `/section/${s.key}/` : pc ? `/category/${pc.slug}/` : '/latest/';
  const body = `<div class="wrap ar">
<nav class="ar-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="${crumbHref}">${esc(crumbLabel)}</a><span aria-hidden="true">/</span><span>${esc(trunc(p.title, 60))}</span></nav>
<div class="ar-grid">
<article class="ar-main">
<header class="ar-head">
<a class="ar-pill" href="${crumbHref}">${esc(crumbLabel)}</a>
<h1>${esc(p.title)}</h1>
<div class="ar-meta">
<div class="ar-by"><span class="avatar ar-av" aria-hidden="true">${esc(initials)}</span><div><span class="ar-author">${p.author ? (authorUrl ? `<a href="${authorUrl}">${esc(p.author.name)}</a>` : esc(p.author.name)) : 'Startup Growth'}</span><span class="meta">Published <time datetime="${esc(p.date)}">${fmtDate(p.date)}</time> · ${mins(p)} min read</span></div></div>
<div class="ar-share"><span>Share</span><a href="https://www.linkedin.com/sharing/share-offsite/?url=${share}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">${svg('linkedin')}</a><a href="https://twitter.com/intent/tweet?url=${share}&amp;text=${st}" target="_blank" rel="noopener" aria-label="Share on X">${svg('x')}</a><a href="https://www.facebook.com/sharer/sharer.php?u=${share}" target="_blank" rel="noopener" aria-label="Share on Facebook">${svg('facebook')}</a><a href="https://wa.me/?text=${st}%20${share}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${svg('whatsapp')}</a><a href="mailto:?subject=${st}&amp;body=${share}" aria-label="Share by email">${svg('mail')}</a><button type="button" class="copy-link" data-url="${esc(SITE + p.path)}" aria-label="Copy link">${svg('link')}</button></div>
</div>
</header>
${fig}
${showDek ? `<p class="ar-dek">${esc(p.excerpt)}</p>` : ''}
${p.keyPoints ? `<div class="box ar-key"><span class="lbl">Key points</span><ul>${p.keyPoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></div>` : ''}
<div class="prose ar-prose">${cleanHtml(p.html)}</div>
${tagLinks.length ? `<div class="tagline-row">${tagLinks.join('')}</div>` : ''}
${p.sources ? `<div class="small ar-sources"><strong>Sources</strong><br>${esc(p.sources)}</div>` : ''}
${p.author ? `<div class="author-box"><span class="avatar" aria-hidden="true">${esc(initials)}</span><div style="display:flex;flex-direction:column;gap:2px"><span class="meta" style="font-size:12px;text-transform:uppercase;letter-spacing:.1em">Written by</span><span style="font-weight:700">${authorUrl ? `<a href="${authorUrl}">${esc(p.author.name)}</a>` : esc(p.author.name)}</span>${p.author.description ? `<span class="meta" style="font-size:14px">${esc(p.author.description)}</span>` : ''}</div></div>` : ''}
</article>
<aside class="ar-side" aria-label="More from Startup Growth">
${STORY_BANNER()}
<div class="side-tools"><span class="lbl">Free founder tools</span><span class="meta" style="font-size:12px;margin-top:-6px">Built for Canadian rules and rates</span>${TOOLS.map((t) => `<a href="${t.href}"><span class="tool-mark" style="width:34px;height:34px;font-size:12px">${esc(t.mark)}</span><span><strong>${esc(t.name)}</strong><small>${esc(trunc(t.desc, 48))}</small></span><span aria-hidden="true">›</span></a>`).join('')}<a class="more" href="/tools/" style="padding:12px 0 0">All tools →</a></div>
<div class="side-brief"><span class="t">Get the Founder Brief</span><p>Practical insight for Canadian founders, every Tuesday.</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div>
<div class="side-latest"><span class="lbl">Latest</span>${recent.filter((q) => q.id !== p.id).slice(0, 4).map((q, i) => `<a href="${q.path}"><span class="tl-thumb sm">${thumbImg(q, i)}</span><span>${esc(trunc(q.title, 80))}</span></a>`).join('')}</div>
</aside>
</div>
</div>
<section class="related" aria-labelledby="rel-h"><div class="wrap"><div class="topic-head">${eyebrow('Keep reading')}<h2 id="rel-h">Related stories</h2></div><div class="rel-grid">${related.concat(fill).map((q, i) => `<article class="rel-card"><a class="cover" href="${q.path}" tabindex="-1" aria-hidden="true">${thumbImg(q, i)}</a><div class="in"><span class="kicker">${esc(labelOf(q))}</span><h3><a href="${q.path}">${esc(q.title)}</a></h3></div></article>`).join('')}</div></div></section>
${newsletter(true)}`;
  out(p.path, layout({
    title: p.seoTitle ? p.seoTitle.replace(/\s*[-|–]\s*Startup Growth.*$/i, '') : p.title,
    description: p.seoDescription || p.excerpt, url: p.path, image: p.image && p.image.large, imageAlt: (p.image && p.image.alt) || p.title, type: 'article', active: s && s.key, body,
    published: p.date, modified: p.modified, crumbs: [[crumbLabel, crumbHref], [p.title, p.path]],
    jsonld: { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: trunc(p.title, 110), description: p.seoDescription || p.excerpt, datePublished: p.date, dateModified: p.modified || p.date,
      inLanguage: 'en-CA', isAccessibleForFree: true, articleSection: crumbLabel, keywords: (p.tags || []).map((t) => tagBySlug[t] && tagBySlug[t].name).filter(Boolean).join(', ') || undefined,
      wordCount: String(p.html || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
      image: p.image ? [/^https?:/.test(p.image.large) ? p.image.large : SITE + p.image.large] : [SITE + '/images/og-default.jpg'],
      author: p.author ? { '@type': p.isNew ? 'Organization' : 'Person', name: p.author.name, url: p.author.slug && !p.isNew ? SITE + `/author/${p.author.slug}/` : SITE + '/' } : { '@type': 'Organization', name: C.siteName, url: SITE + '/' },
      publisher: { '@id': SITE + '/#org' }, mainEntityOfPage: { '@type': 'WebPage', '@id': SITE + p.path } }
  }));
}

/* ---------- archives ---------- */
archive({ base: '/latest/', title: 'All stories', intro: 'Every story from Startup Growth Magazine, newest first.', list: posts, kicker: 'All stories' });
for (const s of C.sections) {
  const list = posts.filter((p) => (p.categories || []).some((c) => s.categories.includes(c)));
  archive({ base: `/section/${s.key}/`, title: s.label, intro: s.intro || '', list, active: s.key, kicker: 'Section' });
}
for (const c of categories) {
  const list = posts.filter((p) => (p.categories || []).includes(c.slug));
  if (!list.length) continue;
  archive({ base: `/category/${c.slug}/`, title: c.name, intro: c.description, list, active: sectionOfCat[c.slug] && sectionOfCat[c.slug].key, kicker: 'Category' });
}
for (const t of tags) {
  const list = posts.filter((p) => (p.tags || []).includes(t.slug));
  if (list.length) archive({ base: `/tag/${t.slug}/`, title: t.name, intro: t.description, list, kicker: 'Tag' });
}
const authors = {};
for (const p of posts) if (p.author && p.author.slug && !p.isNew) (authors[p.author.slug] = authors[p.author.slug] || { ...p.author, list: [] }).list.push(p);
for (const a of Object.values(authors)) archive({ base: `/author/${a.slug}/`, title: a.name, intro: a.description || `Stories by ${a.name} for Startup Growth Magazine.`, list: a.list, kicker: 'Author', head: `<span class="lst-av" aria-hidden="true">${esc(initialsOf(a.name))}</span>` });

/* ---------- pages copied from WordPress ---------- */
const pageHead = (title, intro, crumb) => `<section class="page-head"><div class="wrap">${crumb ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>${esc(crumb)}</span></nav>` : ''}<h1>${esc(title)}</h1>${intro ? `<p>${esc(intro)}</p>` : ''}</div></section>`;
const imported = Object.fromEntries(pages.map((p) => [p.slug, p]));
const prosePage = (p, extra = '') => `<div class="a-body" style="padding-top:40px"><div class="prose">${cleanHtml(p ? p.html : '')}${extra}</div></div>`;
// About us: designed page built from content/about.json (text copied from the old WordPress page).
const about = await readJSON('content/about.json', null);
// Find an image's address as it appears in the imported pages (local path, or the old site when previewing).
const allPageHtml = pages.map((p) => p.html).join(' ');
const imgUrl = (rel) => {
  const re = new RegExp('(?:https?://[^"\'\\s,]*)?' + rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const m = allPageHtml.match(re);
  return m ? m[0] : rel;
};
if (about) {
  const a = about;
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const body = `
<section class="ab-hero"><div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>About us</span></nav>
<span class="kicker" style="color:var(--red-on-dark)">About Startup Growth</span>
<h1>${esc(a.headline)}</h1>
<p class="ab-intro">${esc(a.intro)}</p>
<ul class="ab-channels" aria-label="Where you'll find us">${a.channels.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<div class="ab-ctas"><a class="btn btn-red" href="/subscription/">Subscribe free</a><a class="btn ab-btn-ghost" href="${esc(C.links.shareYourStory)}">Share your story</a></div>
</div></section>

<section class="wrap ab-what" aria-labelledby="ab-what-h">
<div class="ab-what-text"><span class="kicker">Who we are</span><h2 id="ab-what-h">${esc(a.what.heading)}</h2>${a.what.paragraphs.map((t, i) => `<p${i === 0 ? ' class="ab-lead"' : ''}>${esc(t)}</p>`).join('')}
<p class="ab-family">Part of the <strong>CanadianSME</strong> family of publications.</p></div>
<figure class="ab-what-img"><img src="${esc(imgUrl(a.what.image))}" alt="Startup Growth Magazine" loading="lazy"></figure>
</section>

<section class="band" aria-labelledby="ab-aud-h"><div class="wrap ab-sec">
<div class="sec-head"><div><span class="kicker">Our readers</span><h2 id="ab-aud-h">${esc(a.audience.heading)}</h2></div></div>
<div class="ab-aud">${a.audience.items.map(([t, d], i) => `<div class="ab-aud-card"><h3>${esc(t.replace(/^The /, ''))}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="wrap ab-why" aria-labelledby="ab-why-h">
<div class="ab-why-quote"><span class="kicker">${esc(a.why.heading)}</span><blockquote id="ab-why-h">${esc(a.why.quote)}</blockquote></div>
<div class="ab-why-text">${a.why.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
</section>

<section class="band-ink" aria-labelledby="ab-offer-h"><div class="wrap ab-sec">
<div><span class="kicker" style="color:var(--red-on-dark)">For founders</span><h2 id="ab-offer-h" style="font-size:36px;margin-top:6px">${esc(a.offer.heading)}</h2></div>
<div class="ab-offer">${a.offer.items.map(([t, d], i) => `<div class="ab-offer-item"><span class="ab-num" aria-hidden="true">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
<a class="ab-offer-item ab-offer-cta" href="/tools/"><h3>Founder tools</h3><p>Funding Finder, deadlines, SR&amp;ED and runway calculators, free for every founder.</p><span class="more" style="color:#fff">Open the tools →</span></a></div>
</div></section>

<section class="wrap ab-letter" aria-labelledby="ab-letter-h">
<figure class="ab-letter-photo"><img src="${esc(imgUrl(a.letter.image))}" alt="${esc(a.letter.name)}" loading="lazy"><figcaption><strong>${esc(a.letter.name)}</strong><span>${esc(a.letter.role)}</span></figcaption></figure>
<div class="ab-letter-text"><span class="kicker">From the editor</span><h2 id="ab-letter-h">${esc(a.letter.heading)}</h2>
${a.letter.paragraphs.map((t, i) => `<p${i === 0 ? ' class="ab-dear"' : ''}>${esc(t)}</p>`).join('')}
<p class="ab-sign">${esc(a.letter.signoff)}<br><strong>${esc(a.letter.name)}</strong><br><span>${esc(a.letter.role)}</span></p></div>
</section>

<section class="band" aria-labelledby="ab-team-h"><div class="wrap ab-sec">
<div class="sec-head"><div><span class="kicker">The people behind the magazine</span><h2 id="ab-team-h">Meet the team</h2></div><a class="more" href="/our-authors/">Our authors →</a></div>
<div class="ab-team">${a.team.map((m) => `<div class="ab-member"><div class="ab-photo">${m.image ? `<img src="${esc(imgUrl(m.image))}" alt="${esc(m.name)}" loading="lazy">` : `<span class="avatar">${esc(initials(m.name))}</span>`}</div><h3>${esc(m.name)}</h3><span>${esc(m.role)}</span></div>`).join('')}</div>
</div></section>

${newsletter()}
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Building something in Canada? Tell us.</h2><p>Founders pitch their story, raise or milestone to our editors. We read every one.</p></div><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-ink" href="${esc(C.links.shareYourStory)}">Share your story</a><a class="btn btn-line" href="/contact-us/">Contact us</a></div></div></section>`;
  out('/about-us/', layout({ title: 'About us', description: a.intro, url: '/about-us/', body,
    jsonld: { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Startup Growth Magazine', url: SITE + '/about-us/', publisher: { '@type': 'Organization', name: C.siteName, url: SITE + '/' } } }));
}

for (const p of pages) {
  if (['podcast', 'subscription', 'our-authors', 'contact-us'].includes(p.slug)) continue;
  if (p.slug === 'about-us' && about) continue;
  out(p.path, layout({ title: p.title, description: p.seoDescription || p.excerpt, url: p.path, body: pageHead(p.title, '', null) + prosePage(p) }));
}
{
  out('/subscription/', layout({ title: 'Subscribe', description: 'Subscribe free to The Founder Brief: Canadian startup news, funding calls and deadlines in your inbox every Tuesday, plus the Startup Growth digital magazine.', url: '/subscription/',
    body: pageHead('Subscribe', 'Free, every Tuesday: the raises, funding calls and deadlines that matter to Canadian founders.', 'Subscribe') + newsletter(true) + (imported['subscription'] && imported['subscription'].html.trim() ? prosePage(imported['subscription']) : '') }));
  for (const [slug, title] of [['privacy', 'Privacy policy'], ['terms', 'Terms of use']]) {
    if (imported[slug]) continue;
    out(`/${slug}/`, layout({ title, description: title, url: `/${slug}/`, noindex: true, body: pageHead(title, '', null) + `<div class="a-body"><div class="prose"><p>[${title.toUpperCase()} — your lawyer or developer adds the text here. A privacy policy is required for newsletter sign-ups.]</p></div></div>` }));
  }
}

/* ---------- tools ---------- */
const toolHead = (title, intro, owner) => `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/tools/">Founder tools</a><span aria-hidden="true">/</span><span>${esc(title)}</span></nav><h1>${esc(title)}</h1><p>${intro}</p><span class="owner">${esc(owner || C.toolsOwner || 'Checked by [EDITOR NAME] · [DATE]')}</span></div></section>`;
{
  const live = (t, tag = 'Live') => `<a class="tool-card" href="${t.href}"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tool-mark">${esc(t.mark)}</span><span class="pill" style="background:${tag === 'Live' ? 'var(--green-bg);color:var(--green)' : 'var(--paper-2);color:var(--muted)'}">${tag}</span></div><span class="n" style="font-size:24px">${esc(t.name)}</span><span class="x" style="font-size:15px">${esc(t.desc)}</span><span class="more">${tag === 'Live' ? 'Open tool →' : 'Coming soon'}</span></a>`;
  const extra = [
    { href: '/tools/calculators/#runway', mark: 'Mo', name: 'Runway calculator', desc: 'Cash, burn and revenue in; months of runway and your fundraising start date out.' },
    { href: '/tools/checkers/#cgi', mark: '15M', name: 'Growth Incentive checker', desc: 'Could your shares qualify for the proposed $15M capital gains exemption? Five questions.' },
    { href: '/provinces/', mark: 'CA', name: 'Province guides', desc: 'Sales tax, payroll, registration and funding for all 13 provinces and territories.' }
  ];
  const dir = [
    ['NRC IRAP advisers', 'Industrial technology advisers who help innovative SMEs plan R&D projects and, in some cases, fund them.', 'https://nrc.canada.ca/en/support-technology-innovation'],
    ['Innovation Canada', 'Answers a few questions about your business and lists federal and provincial programs that fit.', 'https://innovation.canada.ca/'],
    ['Trade Commissioner Service', 'Market intelligence and introductions abroad for Canadian companies ready to export.', 'https://www.tradecommissioner.gc.ca/'],
    ['BDC', 'The federal development bank: loans, venture capital and advisory services for entrepreneurs.', 'https://www.bdc.ca/'],
    ['CRA SR&ED program', 'Official SR&ED guidance, eligibility self-assessment and filing information.', 'https://www.canada.ca/en/revenue-agency/services/scientific-research-experimental-development-tax-incentive-program.html'],
    ['CIPO', "Canada's IP office, for patents, trademarks and industrial designs.", 'https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en']
  ];
  const body = `<section class="page-head"><div class="wrap"><span class="kicker" style="color:var(--red-on-dark)">Free for every founder</span><h1>Founder tools</h1><p>Find funding, keep track of deadlines and run the numbers that matter, built on the official sources and checked by our editors every month.</p></div></section>
<section class="wrap" style="padding-top:48px"><div class="grid-3">${TOOLS.concat(extra).map((t) => live(t)).join('')}${live({ href: '#', mark: 'VC', name: 'Canadian investor directory', desc: 'Angels, seed funds and VCs by stage, sector and province.' }, 'Coming soon')}${live({ href: '#', mark: 'ESOP', name: 'Stock option tax explainer', desc: 'What employees pay, and when, on options in a Canadian private company.' }, 'Coming soon')}</div></section>
<section class="wrap" style="padding-top:40px"><div class="box" style="padding:36px;flex-direction:row;flex-wrap:wrap;gap:32px"><div style="flex:1 1 360px;display:flex;flex-direction:column;gap:10px"><h2 style="font-size:28px">How we keep these tools accurate</h2><p style="font-size:16px;line-height:1.6;color:var(--body)">Tax rates, credit limits and deadlines change with every budget. Each tool names the editor who maintains it and the date every figure was last checked against the official source.</p></div><ol style="flex:1 1 420px;margin:0;padding-left:20px;display:flex;flex-direction:column;gap:12px;font-size:15px;line-height:1.5"><li><strong>Named owner.</strong> Tools are maintained by [EDITOR NAME], our funding and tax editor.</li><li><strong>Monthly re-check</strong>, plus a same-week update after every federal or provincial budget.</li><li><strong>Proposals are labelled.</strong> Budget measures that are not law yet are marked "Proposed".</li><li><strong>Guidance, not advice.</strong> Every result links to the official page. Talk to an accountant before you file.</li></ol></div></section>
<section class="wrap sec" style="padding-bottom:56px"><div class="sec-head"><div><h2>Free help from public programs</h2><p class="meta" style="font-size:15px;margin-top:6px">Official services most founders never find. All free to use.</p></div></div><div class="grid-3">${dir.map(([n, d, u]) => `<div style="display:flex;flex-direction:column;gap:8px;padding:20px 0;border-top:3px solid var(--ink)"><span style="font-family:var(--head);font-size:18px;font-weight:700">${esc(n)}</span><span style="font-size:14px;line-height:1.5;color:var(--body)">${esc(d)}</span><a class="more" href="${u}" target="_blank" rel="noopener">${esc(new URL(u).host.replace('www.', ''))} ↗</a></div>`).join('')}</div></section>
${newsletter()}`;
  out('/tools/', layout({ title: 'Founder tools', description: 'Free funding finder, deadline calendar, SR&ED and runway calculators and checkers for Canadian founders.', url: '/tools/', active: 'tools', body }));
}
out('/tools/funding-finder/', layout({ title: 'Funding Finder', description: 'Federal grants, loans, tax credits, wage subsidies and equity open to Canadian startups.', url: '/tools/funding-finder/', active: 'tools', scripts: ['/assets/tools.js'],
  body: toolHead('Funding Finder', 'Federal grants, loans, tax credits, wage subsidies and equity open to Canadian startups. Filter by what you need; every listing links to the official program page.') +
`<div class="wrap tool-layout"><aside class="filters" aria-label="Filters">
<div><span class="f-label" id="ff-type-l">Type of support</span><div class="chips" id="ff-type" role="group" aria-labelledby="ff-type-l"></div></div>
<div><span class="f-label" id="ff-use-l">What it's for</span><div class="chips" id="ff-use" role="group" aria-labelledby="ff-use-l"></div></div>
<div><label class="f-label" for="ff-prov">Your province or territory</label><select class="select" id="ff-prov"><option>All of Canada</option><option>Alberta</option><option>British Columbia</option><option>Manitoba</option><option>New Brunswick</option><option>Newfoundland and Labrador</option><option>Nova Scotia</option><option>Ontario</option><option>Prince Edward Island</option><option>Quebec</option><option>Saskatchewan</option><option>Territories</option></select><p class="hint">Federal programs are open everywhere. Provincial programs appear here as each province hub launches.</p></div>
<div class="box"><strong>Doing R&amp;D?</strong><span style="font-size:14px;color:var(--body)">Estimate your SR&amp;ED refund before you plan the year's budget.</span><a class="more" href="/tools/calculators/">Open the SR&amp;ED estimator →</a></div>
</aside>
<section class="results" aria-label="Results"><div class="results-head"><h2 id="ff-count" aria-live="polite">Programs</h2><button type="button" class="linkbtn" id="ff-reset">Clear filters</button></div><div id="ff-results" style="display:flex;flex-direction:column;gap:16px"></div><p class="small">Amounts are summarised from the official program pages. Programs change between intakes, so always read the current guide before applying.</p></section></div>` }));
out('/tools/deadlines/', layout({ title: 'Founder Deadlines', description: 'Federal tax, payroll, SR&ED and funding deadlines for Canadian startups, worked out for your fiscal year-end.', url: '/tools/deadlines/', active: 'tools', scripts: ['/assets/tools.js'],
  body: toolHead('Founder Deadlines', "Federal tax, payroll, SR&amp;ED and funding dates in one place. Pick your fiscal year-end and we work out your company's own filing dates.") +
`<div class="wrap tool-layout"><aside class="filters" aria-label="Settings">
<div><span class="f-label" id="dl-ye-l">Your fiscal year-end (2026)</span><div class="chips" id="dl-ye" role="group" aria-labelledby="dl-ye-l"></div></div>
<div><span class="f-label" id="dl-topic-l">Topic</span><div class="chips" id="dl-topic" role="group" aria-labelledby="dl-topic-l"></div></div>
<div class="box" style="font-size:14px;line-height:1.5"><strong>Assumptions</strong><span style="color:var(--body)">Company dates assume a Canadian-controlled private corporation that claims the small business deduction (3-month balance-due date) and files GST/HST annually. Quebec companies also file with Revenu Québec.</span></div>
</aside>
<section class="results" aria-label="Deadlines"><div class="results-head"><h2 id="dl-count" aria-live="polite">Dates</h2></div><div id="dl-results" style="display:flex;flex-direction:column;gap:14px"></div>
<h2 style="font-size:22px;margin-top:20px">Recently changed, already in force</h2>
<ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.5"><li style="padding:14px 16px;border-left:3px solid var(--ink);background:var(--paper)"><strong>SR&amp;ED enhanced limit now $6M</strong> (Bill C-15, royal assent March 2026), for tax years beginning on or after December 16, 2024.</li><li style="padding:14px 16px;border-left:3px solid var(--ink);background:var(--paper)"><strong>Ontario small business rate cut</strong> from 3.2% to 2.2% on July 1, 2026.</li><li style="padding:14px 16px;border-left:3px solid var(--ink);background:var(--paper)"><strong>Canada Growth Incentive (proposed)</strong> would apply to qualifying shares issued from November 5, 2026.</li></ul>
<p class="small">Weekend and holiday due dates move to the next business day. General guidance only: confirm your dates with your accountant or the CRA.</p></section></div>` }));
out('/tools/calculators/', layout({ title: 'SR&ED and runway calculators', description: 'Estimate your SR&ED refundable tax credit under the new $6M limit, and how many months of runway you have.', url: '/tools/calculators/', active: 'tools', scripts: ['/assets/tools.js'],
  body: toolHead('SR&ED and runway calculators', 'Two numbers every founder should know: how much R&amp;D money could come back, and how long your cash will last.') +
`<div class="wrap calc-grid">
<section class="panel" aria-labelledby="sred-h"><div><h2 id="sred-h">SR&amp;ED credit estimator</h2><p class="meta" style="font-size:15px;margin-top:6px">Federal credit only. Your province may add its own on top.</p></div>
<div class="field"><label for="sred-amt">Qualifying SR&amp;ED spending this year ($)</label><input class="input" id="sred-amt" type="number" min="0" step="1000" value="800000" inputmode="numeric"></div>
<div class="field"><span class="label" id="sred-type-l">Your company</span><div class="seg" id="sred-type" role="group" aria-labelledby="sred-type-l"><button type="button" data-k="ccpc" aria-pressed="true">Canadian-controlled private (CCPC)</button><button type="button" data-k="other" aria-pressed="false">Other corporation</button></div></div>
<div class="out-dark" aria-live="polite"><span style="font-size:13px;font-weight:700;color:var(--on-dark)">Estimated federal credit</span><span class="big" id="sred-total">$0</span><dl><div><dt>Enhanced 35%, refundable</dt><dd id="sred-enh">$0</dd></div><div><dt>Basic 15%</dt><dd id="sred-basic">$0</dd></div></dl><span class="note" id="sred-note"></span></div>
<p class="small">Assumes the full $6M expenditure limit, which shrinks when prior-year taxable capital is between $15M and $75M, and is shared by associated companies. Eligible Canadian public corporations can also earn the enhanced rate. Estimate only.</p></section>
<section class="panel" id="runway" aria-labelledby="run-h"><div><h2 id="run-h">Runway calculator</h2><p class="meta" style="font-size:15px;margin-top:6px">Most rounds take six months or more to close. Start before you need to.</p></div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px"><div class="field"><label for="rw-cash">Cash in the bank ($)</label><input class="input" id="rw-cash" type="number" min="0" step="1000" value="1200000" inputmode="numeric"></div><div class="field"><label for="rw-exp">Monthly expenses ($)</label><input class="input" id="rw-exp" type="number" min="0" step="1000" value="140000" inputmode="numeric"></div><div class="field"><label for="rw-rev">Monthly revenue ($)</label><input class="input" id="rw-rev" type="number" min="0" step="1000" value="35000" inputmode="numeric"></div></div>
<label style="display:flex;gap:10px;align-items:center;font-size:15px"><input type="checkbox" id="rw-sred" checked style="width:20px;height:20px;accent-color:var(--red)">Add my SR&amp;ED refund from the estimator (<span id="sred-addlabel">$0</span>)</label>
<div class="out-paper" aria-live="polite"><dl><div><dt>Net burn / month</dt><dd id="rw-burn">–</dd></div><div><dt>Runway</dt><dd id="rw-runway">–</dd></div><div><dt>Cash runs out</dt><dd id="rw-out">–</dd></div></dl><div style="border-top:1px solid var(--line);padding-top:14px;font-size:15px;line-height:1.5"><strong>Start fundraising by <span id="rw-raise">–</span>.</strong> <span id="rw-advice"></span></div></div></section>
</div><div class="wrap" style="padding-bottom:64px"><p class="small">General guidance, not tax or financial advice. SR&amp;ED rates from the Income Tax Act as amended by Bill C-15 (royal assent March 26, 2026). <a href="/sred-just-doubled/">Read our SR&amp;ED explainer →</a></p></div>` }));
out('/tools/checkers/', layout({ title: 'GST/HST and Growth Incentive checkers', description: 'Do you need to charge GST/HST? Could your shares qualify for the proposed $15M Canada Growth Incentive?', url: '/tools/checkers/', active: 'tools', scripts: ['/assets/tools.js'],
  body: toolHead('Checkers', 'Quick answers to two questions founders ask us most. Each result links to the official rules.') +
`<div class="wrap calc-grid" style="padding-bottom:64px">
<section class="panel" aria-labelledby="gst-h"><div><h2 id="gst-h">Do I need to charge GST/HST?</h2><p class="meta" style="font-size:15px;margin-top:6px">Small suppliers under $30,000 don't have to register. Above that, you must.</p></div>
<div class="field"><label for="gst-rev">Taxable sales in the last four calendar quarters ($)</label><input class="input" id="gst-rev" type="number" min="0" step="1000" value="42000" inputmode="numeric"></div>
<div class="field"><label for="gst-prov">Where is your customer?</label><select class="select" id="gst-prov"></select></div>
<div class="verdict" id="gst-verdict" aria-live="polite"></div>
<div class="out-paper" style="gap:6px"><span style="font-size:13px;font-weight:700;color:var(--muted)">Rate on sales to <span id="gst-prov-name"></span></span><span style="font-family:var(--head);font-size:36px;font-weight:700" id="gst-rate"></span><span style="font-size:14px;color:var(--body)" id="gst-note"></span></div>
<p class="small">The test uses worldwide taxable sales of you and your associates, and also applies within a single quarter. Provincial sales taxes (BC, Manitoba, Saskatchewan, Quebec) are registered for separately. Source: CRA.</p></section>
<section class="panel" id="cgi" aria-labelledby="cgi-h"><span class="badge">Proposed · not yet law</span><div><h2 id="cgi-h">Could my shares qualify for the Growth Incentive?</h2><p class="meta" style="font-size:15px;margin-top:6px">Budget 2026's $15M capital gains exemption. Answer five questions.</p></div>
<ol class="qs" id="cgi-qs"></ol><div class="verdict" id="cgi-verdict" aria-live="polite"></div>
<p class="small">Based on Budget 2026 as tabled on November 5, 2026. The final law may differ, and there are further conditions on the company's business. <a href="/canada-growth-incentive-explained/">Read our explainer →</a></p></section>
</div>` }));
const ONTARIO_HUB = `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/tools/">Founder tools</a><span aria-hidden="true">/</span><span>Provinces</span></nav><h1>Ontario</h1><p>Tax rates, provincial credits, and where to plug into Ontario's startup scene, alongside every federal program open to you.</p><span class="owner">Checked by [EDITOR NAME] · [DATE]. More provinces coming soon.</span></div></section>
<section class="wrap" style="padding-top:40px"><div class="stat-grid">
<div class="stat"><span class="l">Small business tax rate</span><span class="v">11.2%</span><span class="x">Combined (9% federal + 2.2% Ontario) on the first $500K, since July 1, 2026</span></div>
<div class="stat"><span class="l">General corporate rate</span><span class="v">26.5%</span><span class="x">Combined (15% + 11.5%) above the small business limit</span></div>
<div class="stat"><span class="l">Sales tax</span><span class="v">13% HST</span><span class="x">One harmonized tax, filed with the CRA</span></div>
<div class="stat dark"><span class="l">Federal + Ontario R&amp;D credits</span><span class="v">35% + 8%</span><span class="x">Enhanced SR&amp;ED plus the Ontario Innovation Tax Credit, both refundable</span></div>
</div></section>
<div class="wrap tool-layout" style="padding-top:32px">
<section class="results"><h2 style="font-size:28px">Ontario credits and programs</h2>
${[['Ontario Innovation Tax Credit', 'Refundable credit', 'Stacks on top of federal SR&ED for Canadian-controlled private corporations doing R&D in Ontario.', '8% of eligible Ontario R&D spending, up to [LIMIT]'], ['Ontario Made Manufacturing Investment Tax Credit', 'Refundable credit', 'For CCPC manufacturers investing in buildings, machinery and equipment used in Ontario.', '15% since May 15, 2025, up to $3M a year'], ['Ontario Research and Development Tax Credit', 'Non-refundable credit', 'Reduces Ontario tax for corporations of any size doing eligible R&D in the province.', '3.5% of eligible spending']].map(([n, t, d, a]) => `<article class="prog"><div class="top"><h3 style="font-size:21px">${esc(n)}</h3><span class="pill">${esc(t)}</span></div><p>${esc(d)}</p><strong style="font-size:14px">${esc(a)}</strong><span class="small">Source: ontario.ca · checked [DATE]</span></article>`).join('')}
<div class="box" style="background:var(--red-soft);flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center"><strong style="font-weight:600">Plus every federal program, from IRAP to Canada Summer Jobs.</strong><a class="more" href="/tools/funding-finder/">Open the Funding Finder →</a></div>
</section>
<aside class="filters" aria-label="Ontario ecosystem"><div style="border-top:3px solid var(--ink);padding-top:14px;display:flex;flex-direction:column;gap:14px"><h2 style="font-size:22px">Where to plug in</h2>
${[['MaRS Discovery District', 'Toronto innovation hub for health, climate, fintech and enterprise startups.'], ['Communitech', "Waterloo Region's tech hub, supporting founders and scaleups."], ['Invest Ottawa', "Ottawa's economic development agency and startup accelerator."]].map(([n, d]) => `<div style="padding-bottom:14px;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:4px"><strong>${esc(n)}</strong><span style="font-size:14px;color:var(--body)">${esc(d)}</span></div>`).join('')}</div></aside>
</div>`;

/* ---------- provinces (content/provinces.json, copied from canadiansme.ca by scripts/import-provinces.mjs) ---------- */
function pvSide(cur) {
  return `<aside class="pv-side" aria-label="Provinces and territories"><div class="pv-side-in"><span class="lbl">Provinces &amp; territories</span>${REGIONS.map((r) => {
    const list = PROVINCES.filter((P) => P.region === r);
    return list.length ? `<span class="rg">${r}</span>${list.map((P) => `<a href="/provinces/${P.slug}/"${P.slug === cur ? ' class="on" aria-current="page"' : ''}><span>${esc(P.name)}</span><small>${esc(P.code)}</small></a>`).join('')}` : '';
  }).join('')}</div></aside>`;
}
const PV_FACT_ICON = ['%', '⛑', '$', '✎', '•', '•'];
if (PROVINCES.length) {
  for (const P of PROVINCES) if (P.region === 'North') P.kind = 'Territory';
  for (const P of PROVINCES) {
    const nm = P.name;
    const re = new RegExp('\\b' + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
    const local = posts.filter((p) => re.test(p.title) || re.test(p.excerpt || '')).slice(0, 4);
    const ext = (u) => /^https?:/.test(u || '') ? ' target="_blank" rel="noopener"' : '';
    const ontarioExtra = P.slug === 'ontario' ? (ONTARIO_HUB.match(/<section class="results">[\s\S]*?<\/section>/) || [''])[0].replace(/ · checked \[DATE\]/g, '').replace('<section class="results">', '<section class="pv-block pv-extra" aria-label="Ontario credits for startups"><span class="eyebrow">For startups</span>') : '';
    const fundingGroup = (P.groups || []).findIndex((g) => /funding/i.test(g.title));
    const body = `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/provinces/">Provinces</a><span aria-hidden="true">/</span><span>${esc(nm)}</span></nav></div></div>
<div class="wrap pv">${pvSide(P.slug)}<div class="pv-main">
<section class="pv-hero"${P.cityPhoto ? ` style="background-image:linear-gradient(90deg,rgba(17,17,20,.94) 0%,rgba(17,17,20,.78) 45%,rgba(17,17,20,.35) 100%),url('${esc((P.cityPhoto.startsWith('/') ? BASE : '') + P.cityPhoto)}')"` : ''}>
<span class="pv-chip">${pvIcon(P, 'pv-chip-ic')}${esc(P.kind)} guide · ${esc(P.code)}</span>
<h1><span>Doing business in</span>${esc(nm)}</h1>
<p class="pv-tag">${esc(P.tagline)}</p>
<div class="pv-btns"><a class="btn btn-red" href="#start-guide">Start a business here →</a><a class="btn pv-ghost" href="#funding">Grants &amp; funding</a><a class="btn pv-ghost" href="#what-to-watch">What to watch in ${esc(nm)}</a></div>
<div class="pv-facts">${(P.facts || []).map((f, i) => `<div class="pv-fact"><span class="pv-fi" aria-hidden="true">${PV_FACT_ICON[i]}</span><span class="l">${esc(f.label)}</span><span class="v">${esc(f.value)}</span><span class="x">${esc(f.note)}</span></div>`).join('')}</div>
${P.photoCredit ? `<span class="pv-credit">Photo: ${esc(P.photoCredit.place)} by ${P.photoCredit.url ? `<a href="${esc(P.photoCredit.url)}" target="_blank" rel="noopener">${esc(P.photoCredit.by)}</a>` : esc(P.photoCredit.by)}, ${esc(P.photoCredit.license)}</span>` : ''}
</section>

<section class="pv-block pv-glance" aria-labelledby="pv-gl">
<div class="pv-gl-l">${eyebrow('About the ' + P.kind.toLowerCase())}<h2 id="pv-gl">${esc(nm)} at a glance</h2>
<dl><div><dt>Capital</dt><dd>${esc(P.capital || '')}</dd></div><div><dt>Largest city</dt><dd>${esc(P.largestCity || '')}</dd></div><div class="full"><dt>Key industries</dt><dd class="chips-row">${(P.industries || []).map((x) => `<span class="pv-pill">${esc(x)}</span>`).join('')}</dd></div>
${P.network ? `<div class="full"><dt>Local business network</dt><dd>${P.network.url ? `<a href="${esc(P.network.url)}" target="_blank" rel="noopener">${esc(P.network.name)} ↗</a>` : esc(P.network.name)}</dd></div>` : ''}</dl></div>
<div class="pv-gl-r"><div class="pv-who-h"><span class="lbl">Who’s who for small business</span>${P.cabinetUrl ? `<a href="${esc(P.cabinetUrl)}" target="_blank" rel="noopener">Full cabinet ↗</a>` : ''}</div>
${(P.people || []).map((x) => `<a class="pv-person" href="${esc(x.url || '#')}"${ext(x.url)}><span class="avatar" aria-hidden="true">${esc(initialsOf(x.name))}</span><span><small>${esc(x.role)}</small><strong>${esc(x.name)}</strong><span>${esc(x.title)}</span></span></a>`).join('')}</div>
</section>

${(P.stats || []).length ? `<section class="pv-stats" aria-label="${esc(nm)} small business statistics">${P.stats.map((x) => `<div><span class="v">${esc(x.value)}</span><span class="l">${esc(x.label)}</span><span class="x">${esc(x.note)}</span></div>`).join('')}</section>
<p class="pv-src">Source: ${P.statsSource && P.statsSource.url ? `<a href="${esc(P.statsSource.url)}" target="_blank" rel="noopener">${esc(P.statsSource.text)}</a>` : 'Innovation, Science and Economic Development Canada'}.</p>` : ''}

<section class="pv-block prose pv-about">${(P.about || []).map((x) => x.h ? `<h${x.h}>${esc(x.text)}</h${x.h}>` : `<p>${esc(x.p)}</p>`).join('')}</section>

<section class="pv-block" id="start-guide" aria-labelledby="pv-st">${eyebrow('Step-by-step guide')}<h2 id="pv-st">How to start a business in ${esc(nm)}</h2>
<ol class="pv-steps">${(P.steps || []).map((x) => `<li><span class="n" aria-hidden="true">${x.n}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.linkText || 'Official site')} ↗</a>` : ''}</div></li>`).join('')}</ol></section>

${(P.watch || []).length ? `<section class="pv-watch" id="what-to-watch" aria-labelledby="pv-w"><h2 id="pv-w">What to watch in ${esc(nm)}</h2><ol>${P.watch.map((w, i) => `<li><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><p>${esc(w)}</p></li>`).join('')}</ol></section>` : ''}

<div class="pv-groups">${(P.groups || []).map((g, gi) => `<section class="pv-group"${gi === fundingGroup ? ' id="funding"' : ''} aria-label="${esc(g.title)}"><h2>${esc(g.title)}</h2>${g.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener"><span><strong>${esc(l.name)}</strong><small>${esc(l.desc || '')}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</section>`).join('')}</div>
${fundingGroup < 0 ? '<span id="funding"></span>' : ''}
${ontarioExtra}
${local.length ? `<section class="pv-block" aria-labelledby="pv-ls">${eyebrow('From the magazine')}<h2 id="pv-ls">Startup Growth stories from ${esc(nm)}</h2><div class="lst-grid">${local.map(lcard).join('')}</div></section>` : ''}
<p class="pv-rev">${esc(P.reviewed || '')}</p>
<div class="pv-cta"><a class="pv-cta-a" href="/tools/funding-finder/"><span class="lbl">Funding finder</span><strong>Grants and financing for ${esc(nm)}</strong><span class="more">See programs →</span></a>
<div class="pv-cta-b"><strong>${esc(nm)} deadlines in your inbox</strong><p>The Founder Brief flags CRA and provincial dates for where you operate.</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div></div>
</div></div>`;
    out(`/provinces/${P.slug}/`, layout({ title: P.seoTitle || `${nm}: startup and small business guide`, seoTitle: `Start a business in ${nm}: taxes, grants and registration | Startup Growth`, description: `${P.tagline} A guide for founders starting and growing a business in ${nm}.`, crumbs: [['Provinces', '/provinces/'], [nm, `/provinces/${P.slug}/`]], url: `/provinces/${P.slug}/`, active: 'provinces', image: P.cityPhoto || undefined, body,
      jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: `Doing business in ${nm}`, description: P.tagline, url: SITE + `/provinces/${P.slug}/` } }));
  }
  const nat = ((PROVINCES[0].stats || [])[1] || {}).note || '';
  const natNum = (nat.match(/[\d,]+/) || [''])[0];
  const pimg = (P) => P.cityPhoto ? `<img src="${esc(P.cityPhoto)}" alt="" loading="lazy">` : '';
  const fv = (P, i) => ((P.facts || [])[i] || {}).value || '—';
  out('/provinces/', layout({ title: 'Provinces and territories: startup and small business guides', seoTitle: 'Start a business in Canada: guides for every province and territory | Startup Growth', crumbs: [['Provinces', '/provinces/']], description: 'Sales tax, workers’ compensation, payroll tax, registration and funding for every Canadian province and territory.', url: '/provinces/', active: 'provinces',
    body: `<section class="pvx-hero"><div class="wrap pvx-hero-in">
<div class="pvx-hero-txt"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Provinces</span></nav>${eyebrow('Where you build', true)}
<h1>Business in your <span>province</span></h1>
<p>Sales tax, workers’ compensation, payroll tax, registration and funding: what founders need to know, tracked for all 13 provinces and territories.</p>
<div class="pvx-jump">${REGIONS.map((r) => `<a href="#rg-${r.toLowerCase()}">${r}</a>`).join('')}</div>
<ul class="pvx-stats"><li><strong>13</strong><span>provinces &amp; territories</span></li>${natNum ? `<li><strong>${esc(natNum)}</strong><span>small employer businesses in Canada</span></li>` : ''}</ul></div>
<div class="pvx-mosaic" aria-hidden="true">${PROVINCES.filter((P) => P.cityPhoto).slice(0, 5).map((P) => `<span>${pimg(P)}<b>${esc(P.name)}</b></span>`).join('')}</div>
</div></section>

${REGIONS.map((r, ri) => { const list = PROVINCES.filter((P) => P.region === r); return list.length ? `<section class="pvx-region${ri % 2 ? ' band' : ''}" id="rg-${r.toLowerCase()}" aria-labelledby="rgh-${r.toLowerCase()}"><div class="wrap">
<div class="pvx-rh">${eyebrow(r === 'North' ? 'The territories' : 'Region')}<h2 id="rgh-${r.toLowerCase()}">${esc(r === 'Central' ? 'Central Canada' : r === 'West' ? 'West Coast' : r === 'North' ? 'The North' : r)}</h2><span class="pvx-count">${list.length} ${list.length === 1 ? 'guide' : 'guides'}</span></div>
<div class="pvx-grid">${list.map((P) => `<a class="pvx-card" href="/provinces/${P.slug}/"><span class="pvx-img">${pimg(P)}<span class="pvx-code">${esc(P.code)}</span></span><span class="pvx-body"><span class="pvx-name">${pvIcon(P)}<strong>${esc(P.name)}</strong></span><span class="pvx-tag">${esc(trunc(P.tagline || '', 120))}</span><span class="pvx-facts"><span><small>Sales tax</small>${esc(fv(P, 0))}</span><span><small>Workers’ comp</small>${esc(fv(P, 1))}</span></span><span class="pvx-go">Read the guide <span aria-hidden="true">→</span></span></span></a>`).join('')}</div>
</div></section>` : ''; }).join('')}

<section class="wrap pvx-compare" aria-labelledby="cmp-h">${eyebrow('Compare')}<h2 id="cmp-h">Taxes and registration at a glance</h2>
<div class="pvx-table-wrap"><table class="pvx-table"><thead><tr><th scope="col">Province or territory</th><th scope="col">Sales tax</th><th scope="col">Workers’ comp</th><th scope="col">Payroll tax</th><th scope="col">Register with</th></tr></thead><tbody>
${PROVINCES.map((P) => `<tr><th scope="row"><a href="/provinces/${P.slug}/">${esc(P.name)}</a></th><td>${esc(fv(P, 0))}</td><td>${esc(fv(P, 1))}</td><td>${esc(fv(P, 2))}</td><td>${esc(fv(P, 3))}</td></tr>`).join('')}
</tbody></table></div>
<p class="meta" style="margin-top:12px">Rates and programs change. Each guide links to the official source; confirm before you file or apply.</p></section>

<section class="wrap pv-cta" style="padding-bottom:72px"><a class="pv-cta-a" href="/tools/funding-finder/"><span class="lbl">Funding finder</span><strong>Grants and financing for Canadian startups</strong><span class="more">See programs →</span></a>
<div class="pv-cta-b"><strong>Provincial deadlines in your inbox</strong><p>The Founder Brief flags CRA and provincial dates for where you operate.</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div></section>` }));
} else {
  out('/provinces/ontario/', layout({ title: 'Ontario startup hub', description: 'Ontario tax rates and credits.', url: '/provinces/ontario/', active: 'provinces', body: ONTARIO_HUB }));
}

/* ---------- team, contact, authors, podcast ---------- */
const TEAM = await readJSON('content/team.json', null);
const personAv = (x, cls = 'tm-av') => x.photo ? `<img class="${cls}" src="${esc(/^\/wp-content\//.test(x.photo) ? imgUrl(x.photo) : x.photo)}" alt="${esc(x.name)}" loading="lazy">` : `<span class="${cls}" aria-hidden="true">${esc(initialsOf(x.name))}</span>`;
const tel = (n) => 'tel:' + String(n).replace(/[^\d+]/g, '');
const authorList = Object.values(authors).sort((a, b) => b.list.length - a.list.length);
if (TEAM) {
  const T = TEAM, L = T.leader;
  const teamNames = new Set([L.name, ...T.members.map((m) => m.name)].map((n) => n.toLowerCase()));
  const contributors = authorList.filter((a) => !teamNames.has(a.name.toLowerCase())).slice(0, 8);
  out('/our-team/', layout({ title: 'Our team', description: 'Meet the team behind Startup Growth Magazine, Canada’s premier startup and scale-up magazine: editors, writers and the people behind our podcast and awards.', url: '/our-team/',
    body: `<section class="tm-hero"><div class="wrap tm-hero-in"><div class="tm-hero-txt"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/about-us/">About</a><span aria-hidden="true">/</span><span>Our team</span></nav>${eyebrow('Our team', true)}<h1>The people behind <span>Startup Growth</span></h1><p>Meet the team that publishes Startup Growth Magazine, hosts the Startup Growth Podcast and celebrates Canada’s founders at the CanadianSME Startup Growth Awards.</p><div class="tm-btns"><a class="btn btn-red" href="/contact-us/">Contact the team →</a><a class="btn pv-ghost" href="/about-us/">About Startup Growth</a></div></div>
<div class="tm-tiles" aria-hidden="true"><span class="t1"><img src="/assets/logo-white.png" alt="" width="150" height="58"><b>Magazine</b></span><span class="t2"><b>Podcast</b><i>Founders, in their own words</i></span><span class="t3"><b>Awards</b><i>Startup Growth Awards</i></span></div></div></section>
<section class="wrap tm-lead" aria-labelledby="tm-l">${personAv(L, 'tm-lead-av')}<div>${eyebrow(L.role)}<h2 id="tm-l">${esc(L.name)}</h2><p>${esc(L.bio)}</p><div class="tm-links"><a href="mailto:${esc(L.email)}">✉ ${esc(L.email)}</a><a href="${tel(L.phone)}">☏ ${esc(L.phone)}</a></div></div></section>
<section class="band" aria-labelledby="tm-m"><div class="wrap" style="padding-top:64px;padding-bottom:64px"><div class="topic-head">${eyebrow('Meet the team')}<h2 id="tm-m">Here to help Canadian founders grow</h2></div>
<div class="tm-grid">${T.members.map((m) => { const au = Object.values(authors).find((a) => a.name.toLowerCase() === m.name.toLowerCase()); return `<div class="tm-card">${personAv(m)}<strong>${esc(m.name)}</strong><span class="meta">${esc(m.role || 'Startup Growth team')}</span>${m.email ? `<a href="mailto:${esc(m.email)}">${esc(m.email)}</a>` : ''}${m.phone ? `<a href="${tel(m.phone)}">${esc(m.phone)}</a>` : ''}${au ? `<a href="/author/${au.slug}/">${au.list.length} ${au.list.length === 1 ? 'story' : 'stories'} →</a>` : ''}</div>`; }).join('')}</div></div></section>
<section class="wrap" style="padding-top:64px;padding-bottom:24px" aria-labelledby="tm-r"><div class="topic-head">${eyebrow('Get in touch')}<h2 id="tm-r">Reach the right team</h2><p class="meta" style="font-size:16px">Tell us what you need and we will connect you with the right person.</p></div>
<div class="tm-routes">${T.routes.map((r) => `<div class="tm-route"><span class="kicker">${esc(r.kicker)}</span><strong>${esc(r.title)}</strong><p>${esc(r.text)}</p><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></div>`).join('')}</div></section>
${contributors.length ? `<section class="wrap" style="padding-top:48px;padding-bottom:24px" aria-labelledby="tm-c"><div class="sec-head"><div>${eyebrow('Contributors')}<h2 id="tm-c" style="font-size:34px;margin-top:6px">Writers who cover Canada’s startups</h2></div><a class="more" href="/our-authors/">All authors →</a></div>
<div class="tm-contrib">${contributors.map((a) => `<a href="/author/${a.slug}/"><span class="avatar" aria-hidden="true">${esc(initialsOf(a.name))}</span><span><strong>${esc(a.name)}</strong><small>${a.list.length} ${a.list.length === 1 ? 'story' : 'stories'}</small></span></a>`).join('')}</div></section>` : ''}
<section class="wrap" style="padding-top:48px;padding-bottom:64px" aria-labelledby="tm-e"><div class="topic-head">${eyebrow('Meet us in person')}<h2 id="tm-e">Where to find the team</h2></div>
<div class="tm-events">${T.events.map((e) => `<a class="tm-event" href="${esc(e.url)}"${/^https?:/.test(e.url) ? ' target="_blank" rel="noopener"' : ''}><span class="kicker">${esc(e.kicker)}</span><span class="meta">${esc(e.where)}</span><strong>${esc(e.name)}</strong><p>${esc(e.text)}</p><span class="more">${esc(e.label)} ${/^https?:/.test(e.url) ? '↗' : '→'}</span></a>`).join('')}</div></section>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Want to work with us?</h2><p>Write for Startup Growth, be a podcast guest, or reach Canada’s founders with your brand.</p></div><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-ink" href="/contact-us/">Contact the team →</a><a class="btn btn-line" href="mailto:${esc(T.routes[1].email)}">Advertise with us</a></div></div></section>` }));

  const K = T.contact;
  out('/contact-us/', layout({ title: 'Contact us', description: 'Contact Startup Growth Magazine: advertising, story pitches, podcast guests and general enquiries.', url: '/contact-us/',
    body: `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Contact</span></nav></div></div>
<div class="wrap ct"><div class="ct-info"><h1>Contact Startup Growth</h1><p class="ct-intro">${esc(K.intro)}</p>
<dl>${K.rows.map((r) => `<div><dt>${esc(r.label)}</dt><dd><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></dd></div>`).join('')}
<div><dt>Phone</dt><dd>${K.phones.map((n) => `<a href="${tel(n)}">${esc(n)}</a>`).join('<br>')}</dd></div>
<div><dt>Office</dt><dd>${K.office.map(esc).join('<br>')}</dd></div></dl>
<div class="ct-more"><a href="/our-team/">Meet the team →</a><a href="${esc(C.links.shareYourStory)}">Share your story →</a></div></div>
<div class="ct-form" aria-label="Contact form"><span class="lbl">Send us a message</span><div data-fillout-id="${esc(K.filloutId)}" data-fillout-embed-type="standard" data-fillout-inherit-parameters data-fillout-dynamic-resize data-fillout-domain="${esc(K.filloutDomain)}" style="width:100%;min-height:560px"></div>
<noscript><p>Our form needs JavaScript. Email <a href="mailto:${esc(K.rows[2].email)}">${esc(K.rows[2].email)}</a> instead.</p></noscript></div></div>`,
    scripts: ['https://server.fillout.com/embed/v1/'] }));
}

{
  const top = authorList.slice(0, 3), rest = authorList.slice(3);
  const latestOf = (a) => a.list[0];
  out('/our-authors/', layout({ title: 'Our authors', description: 'Meet the editors, reporters, founders and experts who write about Canadian startups, funding and growth for Startup Growth Magazine.', url: '/our-authors/',
    body: `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/about-us/">About</a><span aria-hidden="true">/</span><span>Our authors</span></nav></div></div>
<section class="wrap lst-head"><div class="lst-head-txt">${eyebrow('Contributors')}<h1>Our authors</h1><p>The editors, reporters and founders who write for Startup Growth: ${authorList.length} contributors and ${posts.filter((p) => !p.isNew).length} stories about Canada’s startups.</p></div><div class="au-head-btns"><a class="btn btn-ink" href="mailto:info@startupgrowth.ca?subject=Writing%20for%20Startup%20Growth">Write for us</a><a class="btn btn-line" href="/our-team/">Meet the team</a></div></section>
<section class="wrap au-top" aria-label="Most published">${top.map((a, i) => { const l = latestOf(a); return `<article class="au-feat"><a class="au-feat-h" href="/author/${a.slug}/"><span class="au-av au-av-lg" aria-hidden="true">${esc(initialsOf(a.name))}</span><span><span class="kicker">${TEAM && TEAM.leader && TEAM.leader.name === a.name ? esc(TEAM.leader.role) : 'Contributor'}</span><strong>${esc(a.name)}</strong><span class="meta">${a.list.length} stories</span></span></a>${l ? `<div class="au-latest"><span class="lbl">Latest</span><a href="${l.path}">${esc(l.title)}</a><span class="meta">${fmtDate(l.date)}</span></div>` : ''}<a class="more" href="/author/${a.slug}/">All stories by ${esc(a.name.split(' ')[0])} →</a></article>`; }).join('')}</section>
<section class="wrap au-all" aria-labelledby="au-h"><h2 id="au-h">All contributors</h2><div class="au-grid">${rest.map((a) => { const l = latestOf(a); return `<a class="au-card" href="/author/${a.slug}/"><span class="au-av" aria-hidden="true">${esc(initialsOf(a.name))}</span><span class="au-txt"><strong>${esc(a.name)}</strong><span class="meta">${a.list.length} ${a.list.length === 1 ? 'story' : 'stories'}</span>${l ? `<span class="au-l">${esc(trunc(l.title, 80))}</span>` : ''}</span></a>`; }).join('')}</div></section>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Have expertise founders need?</h2><p>We publish practical, first-hand writing on funding, growth, hiring and building in Canada.</p></div><a class="btn btn-ink" href="mailto:info@startupgrowth.ca?subject=Writing%20for%20Startup%20Growth">Pitch an article</a></div></section>` }));
}

{
  const pod = posts.filter((p) => (p.categories || []).includes('podcast'));
  const ph = (imported['podcast'] && imported['podcast'].html) || '';
  const vids = [...new Set([...ph.matchAll(/youtube\.com\/embed\/([\w-]{6,})/g)].map((m) => m[1]))];
  const yt = (C.social && C.social.youtube && !C.social.youtube.startsWith('[') ? C.social.youtube : null) || (ph.match(/https:\/\/www\.youtube\.com\/c\/[\w-]+/) || [null])[0];
  const hero = imgUrl('/wp-content/uploads/2026/06/Untitled-design-14-1.jpg');
  const [f, ...more] = pod;
  out('/podcast/', layout({ title: 'Startup Growth Podcast', description: 'Conversations with Canadian founders, investors and ecosystem leaders who are building and scaling companies.', url: '/podcast/', active: 'podcast',
    body: `<section class="pd-hero"><div class="wrap pd-hero-in"><div class="pd-hero-txt"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Podcast</span></nav>${eyebrow('Startup Growth Podcast', true)}<h1>Founders, in their own words</h1><p>Conversations with startup founders, investors, innovators and ecosystem leaders building and scaling companies in Canada. Real experiences and practical lessons on launching, raising capital, entering new markets and building high-performing teams.</p>
<div class="pd-btns">${f ? `<a class="btn btn-red" href="${f.path}">▶ Latest episode</a>` : ''}${yt ? `<a class="btn pv-ghost" href="${esc(yt)}" target="_blank" rel="noopener">Watch on YouTube ↗</a>` : ''}<a class="btn pv-ghost" href="mailto:info@startupgrowth.ca?subject=Podcast%20guest">Be a guest</a></div>
<ul class="pd-facts"><li><strong>${pod.length}</strong><span>episodes</span></li><li><strong>${vids.length}</strong><span>video interviews</span></li><li><strong>Free</strong><span>to watch and read</span></li></ul></div>
<div class="pd-art"><img src="${esc(hero)}" alt="Studio microphone" loading="eager"></div></div></section>
${f ? `<section class="wrap pd-feat" aria-labelledby="pd-f"><a class="pd-feat-img" href="${f.path}" tabindex="-1" aria-hidden="true">${cardImg(f, 0)}<span class="pd-play" aria-hidden="true">▶</span></a><div>${eyebrow('Latest episode')}<h2 id="pd-f"><a href="${f.path}">${esc(f.title)}</a></h2>${f.excerpt ? `<p>${esc(trunc(f.excerpt, 260))}</p>` : ''}<span class="meta">${f.author ? 'Hosted by ' + esc(f.author.name) + ' · ' : ''}${fmtDate(f.date)}</span><a class="btn btn-ink" href="${f.path}" style="align-self:flex-start">Listen and read →</a></div></section>` : ''}
${more.length ? `<section class="band"><div class="wrap" style="padding-top:56px;padding-bottom:56px"><div class="topic-head">${eyebrow('Podcast series')}<h2>More episodes</h2></div><div class="lst-grid lst-grid-4">${more.map(lcard).join('')}</div></div></section>` : ''}
${vids.length ? `<section class="wrap" style="padding-top:56px;padding-bottom:56px" aria-labelledby="pd-v"><div class="sec-head"><div>${eyebrow('Video series')}<h2 id="pd-v" style="font-size:34px;margin-top:6px">Watch the interviews</h2></div>${yt ? `<a class="more" href="${esc(yt)}" target="_blank" rel="noopener">YouTube channel ↗</a>` : ''}</div>
<div class="pd-vids">${vids.map((v) => `<button type="button" class="pd-vid" data-yt="${esc(v)}" aria-label="Play video"><img src="https://i.ytimg.com/vi/${esc(v)}/hqdefault.jpg" alt="" loading="lazy"><span class="pd-play" aria-hidden="true">▶</span></button>`).join('')}</div></section>` : ''}
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Building something worth talking about?</h2><p>We’re always looking for Canadian founders and investors with a story to tell.</p></div><a class="btn btn-ink" href="mailto:info@startupgrowth.ca?subject=Podcast%20guest">Pitch yourself as a guest</a></div></section>` }));
}

/* ---------- search, 404 ---------- */
out('/search/', layout({ title: 'Search', description: 'Search every Startup Growth story.', url: '/search/', noindex: true,
  body: `<section class="page-head"><div class="wrap"><h1>Search</h1><form class="search-box" role="search" onsubmit="return false"><label for="q" class="skip">Search articles</label><input id="q" type="search" placeholder="Search stories, founders, topics…" autofocus autocomplete="off"></form><span class="owner" id="search-count" aria-live="polite">Loading…</span></div></section><div class="wrap archive"><div class="list" id="search-results"></div></div>` }));
files.set('404.html', layout({ title: 'Page not found', description: 'Page not found', url: '/404.html', noindex: true,
  body: `<section class="page-head"><div class="wrap"><h1>Page not found</h1><p>That page has moved or no longer exists. Try a search, or start from the latest stories.</p><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px"><a class="btn btn-red" href="/search/">Search</a><a class="btn btn-line" href="/latest/">Latest stories</a></div></div></section><div class="wrap archive"><div class="list">${posts.slice(0, 5).map(rowItem).join('')}</div></div>` }));

/* ---------- machine files ---------- */
files.set('search-index.json', JSON.stringify(posts.map((p) => ({ t: p.title, e: trunc(p.excerpt, 200), c: labelOf(p), u: BASE + p.path, d: p.date, dl: fmtDate(p.date), i: p.image ? (p.image.thumb.startsWith('/') ? BASE + p.image.thumb : p.image.thumb) : '' }))));
const urls = [...files.keys()].filter((f) => f.endsWith('index.html') && !f.startsWith('search/')).map((f) => '/' + f.replace(/index\.html$/, ''));
const lastmod = Object.fromEntries(posts.map((p) => [p.path, (p.modified || p.date).slice(0, 10)]));
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(SITE + u)}</loc><lastmod>${lastmod[u] || BUILD_DATE.toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
files.set('robots.txt', PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /search/\n\nSitemap: ${SITE}/sitemap.xml\n`);
const rssDate = (d) => new Date(d).toUTCString();
files.set('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>${esc(C.siteName)}</title><link>${SITE}/</link><description>${esc(C.tagline)}</description><language>${C.language || 'en-CA'}</language>\n<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${p.path}</link><guid isPermaLink="true">${SITE}${p.path}</guid><pubDate>${rssDate(p.date)}</pubDate>${p.author ? `<dc:creator xmlns:dc="http://purl.org/dc/elements/1.1/">${esc(p.author.name)}</dc:creator>` : ''}<description>${esc(p.excerpt)}</description><content:encoded><![CDATA[${String(p.html).replace(/\]\]>/g, ']]&gt;').replace(/(src|href)="\//g, `$1="${SITE}/`)}]]></content:encoded></item>`).join('\n')}\n</channel></rss>\n`);
files.set('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#111114"/><circle cx="32" cy="32" r="20" fill="#D7262E"/><path d="M32 18.5l3.6 8.2 8.9.8-6.7 5.8 2 8.7L32 37.4l-7.8 4.6 2-8.7-6.7-5.8 8.9-.8z" fill="#fff"/></svg>');
// Old WordPress addresses that need sending somewhere new. Article, category, tag and author URLs are unchanged.
const redirects = [
  ['/feed', '/feed.xml', 301], ['/feed/', '/feed.xml', 301], ['/comments/feed/', '/feed.xml', 301],
  ['/page/:n/', '/latest/page/:n/', 301], ['/page/:n', '/latest/page/:n/', 301],
  ['/wp-admin/*', '/', 301], ['/wp-login.php', '/', 301], ['/xmlrpc.php', '/', 301],
  ['/category/:slug/feed/', '/feed.xml', 301], ['/contact/', '/contact-us/', 301], ['/our-authors/page/:n/', '/our-authors/', 301], ['/sitemap_index.xml', '/sitemap.xml', 301], ['/post-sitemap.xml', '/sitemap.xml', 301], ['/wp-sitemap.xml', '/sitemap.xml', 301]
].concat(C.extraRedirects || []);
files.set('_redirects', redirects.map((r) => r.join('  ')).join('\n') + '\n/*  /404.html  404\n');
files.set('_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/wp-content/uploads/*\n  Cache-Control: public, max-age=2592000\n/images/*\n  Cache-Control: public, max-age=2592000\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
files.set('vercel.json', JSON.stringify({ cleanUrls: false, trailingSlash: true,
  redirects: redirects.filter((r) => !r[0].includes('*')).map(([source, destination]) => ({ source: source.replace(/\/$/, '') || '/', destination, permanent: true })).filter((r, i, a) => a.findIndex((x) => x.source === r.source) === i)
    .concat([{ source: '/wp-admin/:path*', destination: '/', permanent: true }]),
  headers: [{ source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }] }, null, 2));

/* ---------- write ---------- */
await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });
async function copyDir(src, dest) {
  if (!fss.existsSync(src)) return 0;
  let n = 0;
  await fs.mkdir(dest, { recursive: true });
  for (const e of await fs.readdir(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    if (e.isDirectory()) n += await copyDir(s, d); else { await fs.copyFile(s, d); n++; }
  }
  return n;
}
const assetCount = await copyDir(path.join(ROOT, 'src/assets'), path.join(DIST, 'assets'));
const publicCount = await copyDir(path.join(ROOT, 'public'), DIST);
const withBase = (html) => !BASE ? html : html
  .replace(/(\s(?:href|src|action)=")\/(?!\/)/g, `$1${BASE}/`)
  .replace(/(\ssrcset=")([^"]*)"/g, (m, a, v) => a + v.replace(/(^|,\s*)\/(?!\/)/g, `$1${BASE}/`) + '"');
for (const [rel, raw] of files) {
  const content = rel.endsWith('.html') ? withBase(raw) : raw;
  const f = path.join(DIST, rel);
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, content);
}
const htmlCount = [...files.keys()].filter((f) => f.endsWith('.html')).length;
console.log(`Built ${htmlCount} pages (${posts.length} articles), ${publicCount} images and ${assetCount} assets into dist/`);
