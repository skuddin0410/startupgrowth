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
const pages = await readJSON('content/pages.json', []);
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
  .replace(/<p>\s*(&nbsp;|\u00a0)?\s*<\/p>/gi, '');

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
<nav class="mainnav" id="mainnav" aria-label="Sections"><div class="wrap">${links}<a class="tools-link${active === 'tools' ? ' on' : ''}" href="/tools/">Founder tools</a></div></nav>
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
<nav aria-label="Founder tools"><span class="h">Founder tools</span><a href="/tools/funding-finder/">Funding Finder</a><a href="/tools/deadlines/">Founder Deadlines</a><a href="/tools/calculators/">SR&amp;ED and runway calculators</a><a href="/tools/checkers/">GST/HST and growth-incentive checkers</a><a href="/provinces/ontario/">Ontario hub</a></nav>
<nav aria-label="Magazine"><span class="h">Magazine</span><a href="/about-us/">About us</a><a href="/our-authors/">Our authors</a><a href="/podcast/">Podcast</a><a href="/editorial-calender/">Editorial calendar</a><a href="/contact-us/">Contact</a>${soc}</nav>
</div>
<div class="foot-legal"><span>© ${BUILD_DATE.getFullYear()} Startup Growth Magazine · General information, not tax, legal or investment advice.</span><div><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/feed.xml">RSS</a><a href="/sitemap.xml">Sitemap</a></div></div>
</div></footer>`;
}

function layout({ title, description, url, image, type = 'website', active, body, jsonld, scripts = [], noindex = false, published, modified }) {
  const full = title === C.siteName ? title : title + ' | Startup Growth';
  const canon = SITE + url;
  const og = image ? (image.startsWith('http') ? image : SITE + image) : SITE + '/images/og-default.jpg';
  return `<!doctype html>
<html lang="${C.language || 'en-CA'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(trunc(description || C.tagline, 160))}">
<link rel="canonical" href="${esc(canon)}">
${noindex || PREVIEW ? '<meta name="robots" content="noindex">' : ''}
<script>window.SG_BASE=${JSON.stringify(BASE)}</script>
<meta property="og:site_name" content="${esc(C.siteName)}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(trunc(description || C.tagline, 200))}">
<meta property="og:url" content="${esc(canon)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
${published ? `<meta property="article:published_time" content="${esc(published)}">` : ''}${modified ? `\n<meta property="article:modified_time" content="${esc(modified)}">` : ''}
<link rel="preload" href="/assets/fonts/archivo-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSION}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Startup Growth Magazine" href="/feed.xml">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
${PREVIEW ? '<div style="background:#FFE08A;color:#111114;font:600 13px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;text-align:center">Preview of the new startupgrowth.ca · articles copied from the current site · not yet live</div>' : ''}
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/site.js?v=${VERSION}" defer></script>
${scripts.map((s) => `<script src="${s}?v=${VERSION}" defer></script>`).join('\n')}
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

function archive({ base, title, intro, list, active, kicker }) {
  const per = C.postsPerPage || 12;
  const total = Math.max(1, Math.ceil(list.length / per));
  for (let page = 1; page <= total; page++) {
    const slice = list.slice((page - 1) * per, page * per);
    const url = page === 1 ? base : `${base}page/${page}/`;
    const body = `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>${esc(kicker || 'Section')}</span></nav><h1>${esc(title)}</h1>${intro ? `<p>${esc(intro)}</p>` : ''}<span class="owner">${list.length} ${list.length === 1 ? 'story' : 'stories'}${page > 1 ? ` · page ${page} of ${total}` : ''}</span></div></section>
<div class="wrap archive"><div class="list">${slice.map(rowItem).join('') || '<div class="empty">No stories here yet.</div>'}</div>${pager(base, page, total)}</div>`;
    out(url, layout({ title: page > 1 ? `${title} (page ${page})` : title, description: intro || `${title} — stories from Startup Growth Magazine.`, url, active, body }));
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
<img class="hs-logo" src="/assets/logo-white.png" alt="Startup Growth" width="146" height="56">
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

/* ---------- homepage ---------- */
{
  const used = new Set();
  const take = (arr, n) => { const r = []; for (const p of arr) { if (r.length >= n) break; if (!used.has(p.id)) { used.add(p.id); r.push(p); } } return r; };
  const featured = (C.featured || []).map((s) => posts.find((p) => p.slug === s)).filter(Boolean);
  const lead = take(featured.length ? featured : posts, 1)[0] || posts[0];
  used.add(lead.id);
  const seconds = take(featured.slice(1).concat(posts), 2);
  const latest = take(posts, 6);
  const rows = (C.homeRows || []).map((k) => sectionByKey[k]).filter(Boolean).map((s) => ({ s, items: take(posts.filter((p) => sectionOf(p) === s), 3) })).filter((r) => r.items.length);
  const leadImg = lead.image ? `<a class="cover" href="${lead.path}" tabindex="-1" aria-hidden="true"><img src="${esc(lead.image.large)}" alt="" fetchpriority="high"></a>` : lead.graphic ? `<a href="${lead.path}" style="display:block">${lead.graphic}</a>` : cover(lead, 0);
  const hs = sliderHtml();
  const body = `${hs}
<section class="wrap hero" aria-label="Top stories">
<article class="hero-main">${leadImg}<span class="kicker">${kickerOf(lead)}</span>${hs ? '<h2 class="lead-h">' : '<h1>'}<a href="${lead.path}">${esc(lead.title)}</a>${hs ? '</h2>' : '</h1>'}${lead.excerpt ? `<p class="dek">${esc(trunc(lead.excerpt, 240))}</p>` : ''}<span class="meta">${lead.author ? esc(lead.author.name) + ' · ' : ''}${fmtDate(lead.date)} · ${mins(lead)} min read</span></article>
<div class="hero-side">${seconds.map((p, i) => `<article class="card">${cover(p, i + 1)}<span class="kicker">${kickerOf(p)}</span><h2><a href="${p.path}">${esc(p.title)}</a></h2><span class="meta">${fmtDate(p.date)} · ${mins(p)} min read</span></article>`).join('')}</div>
</section>
<section class="band" aria-labelledby="latest-h"><div class="wrap sec" style="padding-bottom:40px">
<div class="sec-head"><h2 id="latest-h">Latest</h2><a class="more" href="/latest/">All stories →</a></div>
<ol class="latest">${latest.map((p) => `<li><span class="d">${fmtShort(p.date)}</span><div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="kicker" style="font-size:11px">${esc(labelOf(p))}</span><a class="t" href="${p.path}">${esc(p.title)}</a></div></li>`).join('')}</ol>
</div></section>
${newsletter()}
<section class="wrap sec" aria-labelledby="tools-h" style="padding-top:56px"><div class="sec-head"><div><h2 id="tools-h">Founder tools</h2><p class="meta" style="font-size:15px;margin-top:6px">Free, kept up to date by our editors, built for Canadian companies.</p></div><a class="more" href="/tools/">All tools →</a></div><div class="grid-4">${toolCards()}</div></section>
${rows.map((r, ri) => `<section class="wrap sec" aria-label="${esc(r.s.label)}"><div class="sec-head rule"><h2>${esc(r.s.label)}</h2><a class="more" href="/section/${r.s.key}/">More →</a></div><div class="grid-3">${r.items.map((p, i) => card(p, ri + i)).join('')}</div></section>`).join('\n')}
<div class="wrap promo-grid">
<a class="promo paper" href="${esc(C.links.latestIssue)}"><span class="kicker">Digital edition</span><span class="t">Read the latest issue</span><p>The full magazine, page by page.</p><span class="more">Open the issue ↗</span></a>
<a class="promo red" href="/section/awards/"><span class="kicker" style="color:#fff">Awards</span><span class="t">CanadianSME Startup Growth Awards 2026</span><p>Meet this year's winners, and nominate a company for 2027.</p><span style="font-weight:700;font-size:14px">See the winners →</span></a>
<a class="promo ink" href="/podcast/"><span class="kicker" style="color:var(--red-on-dark)">Podcast</span><span class="t">Founders, in their own words</span><p>Conversations with Canadian builders and investors.</p><span style="font-weight:700;font-size:14px">Listen →</span></a>
</div>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Building something in Canada? Tell us.</h2><p>Founders pitch their story, raise or milestone to our editors. We read every one.</p></div><a class="btn btn-ink" href="${esc(C.links.shareYourStory)}">Share your story</a></div></section>`;
  out('/', layout({ title: C.siteName, description: 'News, funding and tools for Canadian founders, startups and scaleups.', url: '/', body,
    jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: C.siteName, url: SITE + '/', potentialAction: { '@type': 'SearchAction', target: SITE + '/search/?q={q}', 'query-input': 'required name=q' } } }));
}

/* ---------- articles ---------- */
const recent = posts.slice(0, 6);
for (const p of posts) {
  const s = sectionOf(p);
  const text = String(p.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 500).toLowerCase();
  const showDek = p.excerpt && (p.isNew || !text.includes(p.excerpt.slice(0, 60).toLowerCase()));
  const tool = (p.categories || []).includes('tax') ? TOOLS[2] : s && s.key === 'funding' ? TOOLS[0] : { href: '/tools/', name: 'Founder tools', desc: 'Funding, deadlines and calculators →' };
  const related = posts.filter((q) => q.id !== p.id && s && sectionOf(q) === s).slice(0, 3);
  const fill = related.length < 3 ? posts.filter((q) => q.id !== p.id && !related.includes(q)).slice(0, 3 - related.length) : [];
  const share = encodeURIComponent(SITE + p.path), st = encodeURIComponent(p.title);
  const tagLinks = (p.tags || []).map((t) => tagBySlug[t]).filter(Boolean).map((t) => `<a href="/tag/${t.slug}/">${esc(t.name)}</a>`)
    .concat((p.categories || []).map((c) => catBySlug[c]).filter((c) => c && c.slug !== 'uncategorized').map((c) => `<a href="/category/${c.slug}/">${esc(c.name)}</a>`));
  const fig = !p.image && p.graphic ? `<div class="a-figure">${p.graphic}</div>` : p.image ? `<figure class="a-figure"><img src="${esc(p.image.large || p.image.full)}" alt="${esc(p.image.alt || '')}"${p.image.width ? ` width="${p.image.width}" height="${p.image.height}"` : ''} fetchpriority="high">${p.image.caption ? `<figcaption>${esc(p.image.caption)}</figcaption>` : ''}</figure>` : '';
  const authorUrl = p.author && p.author.slug ? `/author/${p.author.slug}/` : null;
  const body = `<article>
<header class="a-head"><span class="kicker">${kickerOf(p)}</span><h1>${esc(p.title)}</h1>${showDek ? `<p class="dek">${esc(p.excerpt)}</p>` : ''}
<div class="byline">${p.author ? (authorUrl && !p.isNew ? `<strong><a href="${authorUrl}">${esc(p.author.name)}</a></strong>` : `<strong>${esc(p.author.name)}</strong>`) : ''}<time datetime="${esc(p.date)}">${fmtDate(p.date)}</time><span>${mins(p)} min read</span></div></header>
${fig}
<div class="a-body">
<div class="prose">${cleanHtml(p.html)}
${tagLinks.length ? `<div class="tagline-row">${tagLinks.join('')}</div>` : ''}
<div class="share"><span>Share:</span><a href="https://www.linkedin.com/sharing/share-offsite/?url=${share}" target="_blank" rel="noopener">LinkedIn</a><a href="https://twitter.com/intent/tweet?url=${share}&amp;text=${st}" target="_blank" rel="noopener">X</a><a href="https://www.facebook.com/sharer/sharer.php?u=${share}" target="_blank" rel="noopener">Facebook</a><a href="mailto:?subject=${st}&amp;body=${share}">Email</a></div>
</div>
<aside class="a-side" aria-label="More">
${p.keyPoints ? `<div class="box"><span class="lbl">Key points</span><ul>${p.keyPoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></div>` : ''}
<a class="side-tool" href="${tool.href}"><span class="lbl">Tool</span><span class="t">${esc(tool.name)}</span><span class="x">${esc(tool.desc)}</span></a>
<div class="box"><span class="lbl">Latest</span><ol class="mini">${recent.filter((q) => q.id !== p.id).slice(0, 5).map((q) => `<li><a href="${q.path}">${esc(q.title)}</a></li>`).join('')}</ol></div>
</aside>
</div>
<footer class="wrap" style="max-width:1100px;padding-bottom:40px;display:flex;flex-direction:column;gap:24px">
${p.sources ? `<div style="max-width:700px" class="small"><strong style="color:var(--ink);letter-spacing:.12em;text-transform:uppercase;font-size:12px">Sources</strong><br>${esc(p.sources)}</div>` : ''}
${p.author ? `<div class="author-box"><span class="avatar" aria-hidden="true">${esc(p.author.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</span><div style="display:flex;flex-direction:column;gap:2px"><span style="font-weight:700">${esc(p.author.name)}</span>${p.author.description ? `<span class="meta" style="font-size:14px">${esc(p.author.description)}</span>` : ''}</div></div>` : ''}
</footer>
</article>
<section class="next" aria-labelledby="next-h"><div class="wrap"><h2 id="next-h">Read next</h2><div class="grid-3">${related.concat(fill).map((q, i) => `<article class="card">${cover(q, i)}<div class="in"><span class="kicker">${esc(labelOf(q))}</span><h3><a href="${q.path}">${esc(q.title)}</a></h3></div></article>`).join('')}</div></div></section>
${newsletter(true)}`;
  out(p.path, layout({
    title: p.seoTitle ? p.seoTitle.replace(/\s*[-|–]\s*Startup Growth.*$/i, '') : p.title,
    description: p.seoDescription || p.excerpt, url: p.path, image: p.image && p.image.large, type: 'article', active: s && s.key, body,
    published: p.date, modified: p.modified,
    jsonld: { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.modified,
      image: p.image ? [SITE + p.image.large] : undefined, author: p.author ? { '@type': p.isNew ? 'Organization' : 'Person', name: p.author.name } : undefined,
      publisher: { '@type': 'Organization', name: C.siteName, logo: { '@type': 'ImageObject', url: SITE + '/favicon.svg' } }, mainEntityOfPage: SITE + p.path }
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
for (const a of Object.values(authors)) archive({ base: `/author/${a.slug}/`, title: a.name, intro: a.description, list: a.list, kicker: 'Author' });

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
  if (['podcast', 'subscription', 'our-authors'].includes(p.slug)) continue;
  if (p.slug === 'about-us' && about) continue;
  out(p.path, layout({ title: p.title, description: p.seoDescription || p.excerpt, url: p.path, body: pageHead(p.title, '', null) + prosePage(p) }));
}
{
  const pod = posts.filter((p) => (p.categories || []).includes('podcast'));
  const p = imported['podcast'];
  out('/podcast/', layout({ title: 'Podcast', description: 'Conversations with Canadian founders and investors.', url: '/podcast/', active: 'podcast',
    body: pageHead('Podcast', 'Founders, in their own words: conversations with Canadian builders and investors.', 'Podcast') +
      (p && p.html && p.html.trim() ? prosePage(p) : '') + `<div class="wrap archive"><div class="list">${pod.map(rowItem).join('') || '<div class="empty">Episodes coming soon.</div>'}</div></div>` }));
  out('/subscription/', layout({ title: 'Subscribe', description: 'Get The Founder Brief, free every Tuesday.', url: '/subscription/',
    body: pageHead('Subscribe', 'Free, every Tuesday: the raises, funding calls and deadlines that matter to Canadian founders.', 'Subscribe') + newsletter(true) + (imported['subscription'] && imported['subscription'].html.trim() ? prosePage(imported['subscription']) : '') }));
  const list = Object.values(authors).sort((a, b) => b.list.length - a.list.length);
  out('/our-authors/', layout({ title: 'Our authors', description: 'The writers and editors behind Startup Growth Magazine.', url: '/our-authors/',
    body: pageHead('Our authors', 'The writers and editors behind Startup Growth Magazine.', 'Our authors') + (imported['our-authors'] && imported['our-authors'].html.trim() ? prosePage(imported['our-authors']) : '') +
      `<div class="wrap archive"><div class="grid-3">${list.map((a) => `<a class="tool-card" href="/author/${a.slug}/"><span class="avatar" aria-hidden="true">${esc(a.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())}</span><span class="n">${esc(a.name)}</span>${a.description ? `<span class="x">${esc(trunc(a.description, 160))}</span>` : ''}<span class="more">${a.list.length} ${a.list.length === 1 ? 'story' : 'stories'} →</span></a>`).join('')}</div></div>` }));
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
    { href: '/provinces/ontario/', mark: 'ON', name: 'Ontario hub', desc: 'Tax rates, provincial credits and where to plug into the Ontario startup scene.' }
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
<section class="wrap sec" style="padding-bottom:56px"><div class="sec-head"><div><h2>Free help from public programs</h2><p class="meta" style="font-size:15px;margin-top:6px">Official services most founders never find. All free to use.</p></div></div><div class="grid-3">${dir.map(([n, d, u]) => `<div style="display:flex;flex-direction:column;gap:8px;padding:20px 0;border-top:3px solid var(--ink)"><span style="font-family:var(--head);font-size:18px;font-weight:800">${esc(n)}</span><span style="font-size:14px;line-height:1.5;color:var(--body)">${esc(d)}</span><a class="more" href="${u}" target="_blank" rel="noopener">${esc(new URL(u).host.replace('www.', ''))} ↗</a></div>`).join('')}</div></section>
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
<div class="out-paper" style="gap:6px"><span style="font-size:13px;font-weight:700;color:var(--muted)">Rate on sales to <span id="gst-prov-name"></span></span><span style="font-family:var(--head);font-size:36px;font-weight:900" id="gst-rate"></span><span style="font-size:14px;color:var(--body)" id="gst-note"></span></div>
<p class="small">The test uses worldwide taxable sales of you and your associates, and also applies within a single quarter. Provincial sales taxes (BC, Manitoba, Saskatchewan, Quebec) are registered for separately. Source: CRA.</p></section>
<section class="panel" id="cgi" aria-labelledby="cgi-h"><span class="badge">Proposed · not yet law</span><div><h2 id="cgi-h">Could my shares qualify for the Growth Incentive?</h2><p class="meta" style="font-size:15px;margin-top:6px">Budget 2026's $15M capital gains exemption. Answer five questions.</p></div>
<ol class="qs" id="cgi-qs"></ol><div class="verdict" id="cgi-verdict" aria-live="polite"></div>
<p class="small">Based on Budget 2026 as tabled on November 5, 2026. The final law may differ, and there are further conditions on the company's business. <a href="/canada-growth-incentive-explained/">Read our explainer →</a></p></section>
</div>` }));
out('/provinces/ontario/', layout({ title: 'Ontario startup hub', description: 'Ontario tax rates, provincial R&D and manufacturing credits, and where to plug into the startup scene.', url: '/provinces/ontario/', active: 'tools',
  body: `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/tools/">Founder tools</a><span aria-hidden="true">/</span><span>Provinces</span></nav><h1>Ontario</h1><p>Tax rates, provincial credits, and where to plug into Ontario's startup scene, alongside every federal program open to you.</p><span class="owner">Checked by [EDITOR NAME] · [DATE]. More provinces coming soon.</span></div></section>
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
</div>` }));

/* ---------- search, 404 ---------- */
out('/search/', layout({ title: 'Search', description: 'Search every Startup Growth story.', url: '/search/', noindex: true,
  body: `<section class="page-head"><div class="wrap"><h1>Search</h1><form class="search-box" role="search" onsubmit="return false"><label for="q" class="skip">Search articles</label><input id="q" type="search" placeholder="Search stories, founders, topics…" autofocus autocomplete="off"></form><span class="owner" id="search-count" aria-live="polite">Loading…</span></div></section><div class="wrap archive"><div class="list" id="search-results"></div></div>` }));
files.set('404.html', layout({ title: 'Page not found', description: 'Page not found', url: '/404.html', noindex: true,
  body: `<section class="page-head"><div class="wrap"><h1>Page not found</h1><p>That page has moved or no longer exists. Try a search, or start from the latest stories.</p><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px"><a class="btn btn-red" href="/search/">Search</a><a class="btn btn-line" href="/latest/">Latest stories</a></div></div></section><div class="wrap archive"><div class="list">${posts.slice(0, 5).map(rowItem).join('')}</div></div>` }));

/* ---------- machine files ---------- */
files.set('search-index.json', JSON.stringify(posts.map((p) => ({ t: p.title, e: trunc(p.excerpt, 200), c: labelOf(p), u: BASE + p.path, d: p.date, dl: fmtDate(p.date), i: p.image ? (p.image.thumb.startsWith('/') ? BASE + p.image.thumb : p.image.thumb) : '' }))));
const urls = [...files.keys()].filter((f) => f.endsWith('index.html') && !f.startsWith('search/')).map((f) => '/' + f.replace(/index\.html$/, ''));
const lastmod = Object.fromEntries(posts.map((p) => [p.path, (p.modified || p.date).slice(0, 10)]));
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(SITE + u)}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
files.set('robots.txt', PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /search/\n\nSitemap: ${SITE}/sitemap.xml\n`);
const rssDate = (d) => new Date(d).toUTCString();
files.set('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>${esc(C.siteName)}</title><link>${SITE}/</link><description>${esc(C.tagline)}</description><language>${C.language || 'en-CA'}</language>\n<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${p.path}</link><guid isPermaLink="true">${SITE}${p.path}</guid><pubDate>${rssDate(p.date)}</pubDate>${p.author ? `<dc:creator xmlns:dc="http://purl.org/dc/elements/1.1/">${esc(p.author.name)}</dc:creator>` : ''}<description>${esc(p.excerpt)}</description><content:encoded><![CDATA[${String(p.html).replace(/\]\]>/g, ']]&gt;').replace(/(src|href)="\//g, `$1="${SITE}/`)}]]></content:encoded></item>`).join('\n')}\n</channel></rss>\n`);
files.set('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#111114"/><circle cx="32" cy="32" r="20" fill="#D7262E"/><path d="M32 18.5l3.6 8.2 8.9.8-6.7 5.8 2 8.7L32 37.4l-7.8 4.6 2-8.7-6.7-5.8 8.9-.8z" fill="#fff"/></svg>');
// Old WordPress addresses that need sending somewhere new. Article, category, tag and author URLs are unchanged.
const redirects = [
  ['/feed', '/feed.xml', 301], ['/feed/', '/feed.xml', 301], ['/comments/feed/', '/feed.xml', 301],
  ['/page/:n/', '/latest/page/:n/', 301], ['/page/:n', '/latest/page/:n/', 301],
  ['/wp-admin/*', '/', 301], ['/wp-login.php', '/', 301], ['/xmlrpc.php', '/', 301],
  ['/category/:slug/feed/', '/feed.xml', 301], ['/sitemap_index.xml', '/sitemap.xml', 301], ['/post-sitemap.xml', '/sitemap.xml', 301], ['/wp-sitemap.xml', '/sitemap.xml', 301]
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
