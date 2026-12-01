#!/usr/bin/env node
/**
 * One-time import of all content from the old WordPress site.
 *
 *   node scripts/import-wordpress.mjs
 *
 * Reads the public WordPress REST API (no login needed) and writes:
 *   content/posts.json       every published post
 *   content/pages.json       every published page
 *   content/categories.json  categories (with post counts)
 *   content/tags.json        tags
 *   content/authors.json     authors (from post data)
 *   public/wp-content/uploads/...  every image used by a post or page
 *
 * After this runs, the new site no longer needs WordPress. Run it once more just
 * before switching DNS to pick up anything published in the meantime.
 *
 * Needs Node 18+. Behind a proxy on Node 22.21+, run with NODE_USE_ENV_PROXY=1.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await fs.readFile(path.join(ROOT, 'site.config.json'), 'utf8'));
const SOURCE = (process.env.WP_SOURCE || config.wordpressSource).replace(/\/$/, '');
const SOURCE_HOST = new URL(SOURCE).host;
const API = SOURCE + '/wp-json/wp/v2';
const CONTENT = path.join(ROOT, 'content');
const PUBLIC = path.join(ROOT, 'public');
const SKIP_IMAGES = process.argv.includes('--no-images') || !!process.env.REMOTE_IMAGES;
// REMOTE_IMAGES=1 keeps image addresses pointing at the old site (used for quick previews only).
const REMOTE_IMAGES = !!process.env.REMOTE_IMAGES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJSON(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'StartupGrowth-migration/1.0' } });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
      return { data: await res.json(), headers: res.headers };
    } catch (err) {
      if (i >= tries) throw err;
      await sleep(1000 * i);
    }
  }
}

async function getAll(endpoint, params = '') {
  const out = [];
  for (let page = 1; ; page++) {
    const url = `${API}/${endpoint}?per_page=100&page=${page}${params}`;
    const { data, headers } = await getJSON(url);
    out.push(...data);
    const totalPages = Number(headers.get('x-wp-totalpages') || 1);
    process.stdout.write(`\r  ${endpoint}: ${out.length} of ${headers.get('x-wp-total') || '?'}   `);
    if (page >= totalPages || data.length === 0) break;
  }
  process.stdout.write('\n');
  return out;
}

const decode = (s) => String(s || '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&hellip;/g, '…')
  .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
  .replace(/&rdquo;/g, '”').replace(/&ldquo;/g, '“');
const plain = (html) => decode(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// Every image URL on the old domain that lives in wp-content/uploads.
const UPLOAD_RE = new RegExp('https?://(?:www\\.)?' + SOURCE_HOST.replace(/^www\./, '').replace(/\./g, '\\.') + '(/wp-content/uploads/[^"\'\\s<>)?#,]+)', 'gi');
const images = new Set();
function collectImages(html) {
  for (const m of String(html || '').matchAll(UPLOAD_RE)) images.add(decodeURI(m[1]));
}

// Point links and images at the new site: same paths, no domain.
function localize(html) {
  let out = String(html || '');
  out = out.replace(UPLOAD_RE, (_, p) => (REMOTE_IMAGES ? SOURCE + p : p));
  const linkRe = new RegExp('href="https?://(?:www\\.)?' + SOURCE_HOST.replace(/^www\./, '').replace(/\./g, '\\.') + '(/[^"]*)?"', 'gi');
  out = out.replace(linkRe, (_, p) => 'href="' + (p || '/') + '"');
  // Strip things that only make sense inside WordPress.
  out = out.replace(/<script[\s\S]*?<\/script>/gi, '');
  out = out.replace(/<style[\s\S]*?<\/style>/gi, '');
  // Lazy-load plugins put the real image in data-src; make it the real src.
  out = out.replace(/<img\b[^>]*>/gi, (tag) => {
    let t = tag;
    for (const a of ['src', 'srcset']) {
      const lazy = t.match(new RegExp('\\sdata-(?:lazy-)?' + a + '="([^"]*)"', 'i'));
      if (lazy) {
        t = t.replace(new RegExp('\\s' + a + '="[^"]*"', 'i'), '');
        t = t.replace(lazy[0], ' ' + a + '="' + lazy[1] + '"');
      }
    }
    t = t.replace(/\s(?:data-lazy-[a-z-]+|data-src|data-srcset|loading|decoding)="[^"]*"/gi, '');
    return t.replace(/^<img\b/i, '<img loading="lazy" decoding="async"');
  });
  return out;
}

function mapPost(p) {
  const emb = p._embedded || {};
  const media = (emb['wp:featuredmedia'] || [])[0] || null;
  const terms = (emb['wp:term'] || []).flat();
  const yoast = p.yoast_head_json || {};
  // Many sites hide the public author list; fall back to the author name in the SEO (Yoast) data.
  let author = (emb.author || [])[0] || {};
  if (!author.name) {
    const graph = (yoast.schema && yoast.schema['@graph']) || [];
    const person = graph.find((g) => g['@type'] === 'Person' || (Array.isArray(g['@type']) && g['@type'].includes('Person')));
    const name = yoast.author || (yoast.twitter_misc && yoast.twitter_misc['Written by']) || (person && person.name) || '';
    if (name) author = { name, slug: plain(name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), description: person && person.description ? person.description : '' };
  }
  const contentHtml = p.content && p.content.rendered;
  collectImages(contentHtml);
  let image = null;
  if (media && media.source_url) {
    const sizes = (media.media_details && media.media_details.sizes) || {};
    const pick = (names) => { for (const n of names) if (sizes[n]) return sizes[n]; return null; };
    const large = pick(['large', 'medium_large', 'full']) || { source_url: media.source_url };
    const thumb = pick(['medium_large', 'medium', 'large']) || large;
    collectImages(media.source_url); collectImages(large.source_url); collectImages(thumb.source_url);
    image = {
      full: localize(media.source_url),
      large: localize(large.source_url),
      thumb: localize(thumb.source_url),
      width: (media.media_details && media.media_details.width) || null,
      height: (media.media_details && media.media_details.height) || null,
      alt: plain(media.alt_text) || plain(p.title && p.title.rendered),
      caption: plain(media.caption && media.caption.rendered)
    };
  }
  const text = plain(contentHtml);
  return {
    id: p.id,
    type: p.type,
    slug: decodeURIComponent(p.slug),
    path: new URL(p.link).pathname,
    date: p.date,
    modified: p.modified,
    title: plain(p.title && p.title.rendered),
    excerpt: plain(p.excerpt && p.excerpt.rendered).replace(/\s*(\[…\]|…|\[\.\.\.\])\s*$/, '').trim(),
    seoTitle: yoast.title ? plain(yoast.title) : null,
    seoDescription: yoast.description ? plain(yoast.description) : null,
    author: author.name ? { name: plain(author.name), slug: author.slug || null, description: plain(author.description) } : null,
    categories: terms.filter((t) => t.taxonomy === 'category').map((t) => t.slug),
    tags: terms.filter((t) => t.taxonomy === 'post_tag').map((t) => t.slug),
    image,
    words: (text.match(/\S+/g) || []).length,
    html: localize(contentHtml)
  };
}

async function download(rel) {
  const dest = path.join(PUBLIC, rel);
  try { await fs.access(dest); return 'skip'; } catch {}
  const url = SOURCE + encodeURI(rel);
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await fetch(url);
      if (res.status === 404) return 'missing';
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, buf);
      return 'ok';
    } catch (err) {
      if (i === 3) return 'error';
      await sleep(800 * i);
    }
  }
}

async function main() {
  console.log('Importing from ' + SOURCE);
  await fs.mkdir(CONTENT, { recursive: true });

  const categories = (await getAll('categories', '&_fields=id,slug,name,description,count,parent'))
    .map((c) => ({ id: c.id, slug: c.slug, name: plain(c.name), description: plain(c.description), count: c.count, parent: c.parent }));
  const tags = (await getAll('tags', '&_fields=id,slug,name,description,count'))
    .map((t) => ({ id: t.id, slug: t.slug, name: plain(t.name), description: plain(t.description), count: t.count }));

  const embed = '&_embed=wp:featuredmedia,wp:term,author&status=publish';
  const posts = (await getAll('posts', embed)).map(mapPost).sort((a, b) => b.date.localeCompare(a.date));
  const skip = new Set(config.skipPages || []);
  const pages = (await getAll('pages', embed)).map(mapPost).filter((p) => !skip.has(p.slug));

  // Author names and SEO tags: read them from each published article page when the API doesn't expose them.
  function decodeEntities(t) { return String(t).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&hellip;/g, '…'); }
  const needMeta = posts.filter((p) => !p.author || !p.seoDescription);
  if (needMeta.length && !process.env.SKIP_PAGE_META) {
    let done = 0, idx = 0;
    const attr = (html, re) => { const m = html.match(re); return m ? plain(m[1]) : ''; };
    async function metaWorker() {
      while (idx < needMeta.length) {
        const p = needMeta[idx++];
        try {
          const res = await fetch(SOURCE + p.path, { headers: { 'User-Agent': 'StartupGrowth-migration/1.0' } });
          if (res.ok) {
            const html = await res.text();
            const head = html.slice(0, html.indexOf('</head>') > 0 ? html.indexOf('</head>') : 200000);
            if (!p.seoDescription) {
              const metas = head.match(/<meta\b[^>]*>/gi) || [];
              const pick = (key) => { for (const m of metas) { const k = (m.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i) || [])[1]; if (k && k.toLowerCase() === key) { const c = (m.match(/\bcontent\s*=\s*"([^"]*)"/i) || m.match(/\bcontent\s*=\s*'([^']*)'/i) || [])[1]; if (c) return decodeEntities(c).trim(); } } return null; };
              p.seoDescription = pick('description') || pick('og:description') || null;
            }
            if (!p.seoTitle) { const t = attr(head, /<title[^>]*>([^<]*)<\/title>/i); if (t) p.seoTitle = t; }
            if (!p.author) {
              const a = html.match(/<a[^>]+href=["'][^"']*\/author\/([^\/"']+)\/?["'][^>]*>([\s\S]*?)<\/a>/i);
              const metaName = attr(head, /<meta[^>]+name=["']author["'][^>]+content=["']([^"']*)["']/i);
              const name = metaName || (a ? plain(a[2]) : '');
              if (name) p.author = { name, slug: a ? decodeURIComponent(a[1]) : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), description: '' };
            }
          }
        } catch {}
        process.stdout.write(`\r  article pages read for author/SEO: ${++done} of ${needMeta.length}   `);
      }
    }
    await Promise.all(Array.from({ length: 6 }, metaWorker));
    process.stdout.write('\n');
  }

  const authors = {};
  for (const p of posts) if (p.author && p.author.slug) {
    authors[p.author.slug] = authors[p.author.slug] || { ...p.author, count: 0 };
    authors[p.author.slug].count++;
  }

  await fs.writeFile(path.join(CONTENT, 'posts.json'), JSON.stringify(posts, null, 1));
  await fs.writeFile(path.join(CONTENT, 'pages.json'), JSON.stringify(pages, null, 1));
  await fs.writeFile(path.join(CONTENT, 'categories.json'), JSON.stringify(categories, null, 1));
  await fs.writeFile(path.join(CONTENT, 'tags.json'), JSON.stringify(tags, null, 1));
  await fs.writeFile(path.join(CONTENT, 'authors.json'), JSON.stringify(Object.values(authors), null, 1));
  console.log(`Saved ${posts.length} posts, ${pages.length} pages, ${categories.length} categories, ${tags.length} tags, ${Object.keys(authors).length} authors.`);

  if (SKIP_IMAGES) { console.log('Skipping images (--no-images).'); return; }
  const list = [...images];
  const tally = { ok: 0, skip: 0, missing: 0, error: 0 };
  const failed = [];
  let next = 0;
  async function worker() {
    while (next < list.length) {
      const rel = list[next++];
      const r = await download(rel);
      tally[r]++;
      if (r === 'missing' || r === 'error') failed.push(rel + ' (' + r + ')');
      process.stdout.write(`\r  images: ${tally.ok + tally.skip + tally.missing + tally.error} of ${list.length}   `);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  process.stdout.write('\n');
  await fs.writeFile(path.join(CONTENT, 'image-report.txt'), failed.join('\n') + '\n');
  console.log(`Images: ${tally.ok} downloaded, ${tally.skip} already here, ${tally.missing} missing on the old site, ${tally.error} failed (see content/image-report.txt).`);
}

main().catch((err) => { console.error('\nImport failed: ' + err.message); process.exit(1); });
