// Copies the 13 province and territory guides from canadiansme.ca (same publisher)
// into content/provinces.json, and their city photos and icons into public/images/provinces/.
// Run: node scripts/import-provinces.mjs   (needs Node 18+, no dependencies)
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const SRC = 'https://canadiansme.ca';
const LIST = [
  ['british-columbia', 'West'], ['alberta', 'Prairies'], ['saskatchewan', 'Prairies'], ['manitoba', 'Prairies'],
  ['ontario', 'Central'], ['quebec', 'Central'], ['new-brunswick', 'Atlantic'], ['nova-scotia', 'Atlantic'],
  ['prince-edward-island', 'Atlantic'], ['newfoundland-and-labrador', 'Atlantic'], ['yukon', 'North'],
  ['northwest-territories', 'North'], ['nunavut', 'North']
];
const UA = { 'user-agent': 'Mozilla/5.0 (StartupGrowth site build)' };

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', hellip: '…', rarr: '→', nearr: '↗', eacute: 'é', Eacute: 'É', egrave: 'è', ccedil: 'ç', ocirc: 'ô', middot: '·' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m));
const attr = (a, n) => { const m = a.match(new RegExp('\\s' + n + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i')); return m ? decode(m[2] ?? m[3] ?? '') : null; };

// Flatten <main> into tokens: "#2" heading level, "@href" link, "!src" image, plain text.
function tokens(html) {
  let m = html.match(/<main[\s\S]*?<\/main>/i);
  let h = (m ? m[0] : html).replace(/<(script|style|svg|noscript|template)[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '<x>');
  const out = [];
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let t;
  while ((t = re.exec(h))) {
    if (t[4] !== undefined) { const s = decode(t[4]).replace(/\s+/g, ' ').trim(); if (s) out.push(s); continue; }
    if (t[1]) continue;
    const tag = t[2].toLowerCase(), a = t[3] || '';
    const st = attr(a, 'style') || '';
    const bg = st.match(/url\((['"]?)([^'")]+)\1\)/);
    if (bg) out.push('!' + bg[2]);
    if (tag === 'a') { const hr = attr(a, 'href') || ''; if (!/^\/provinces\//.test(hr)) out.push('@' + hr); }
    else if (/^h[1-6]$/.test(tag)) out.push('#' + tag[1]);
    else if (tag === 'img') { const s = attr(a, 'src') || ''; if (s) out.push('!' + s); }
  }
  return out;
}

const brand = (s) => String(s).replace(/CanadianSME/g, 'Startup Growth').replace(/The Tuesday Briefing/g, 'The Founder Brief').replace(/Tuesday Briefing/g, 'Founder Brief');

function parse(tok, slug) {
  const isLink = (x) => typeof x === 'string' && x[0] === '@';
  const isImg = (x) => typeof x === 'string' && x[0] === '!';
  const isH = (x) => /^#\d$/.test(x || '');
  let i = tok.findIndex((x) => /guide$/i.test(x) && /^(Province|Territory)/i.test(x));
  if (i < 0) throw new Error('guide label not found');
  const imgs = tok.slice(Math.max(0, i - 4), i).filter(isImg).map((x) => x.slice(1));
  const P = { slug, kind: /^Territory/i.test(tok[i]) ? 'Territory' : 'Province', code: (tok[i + 1] || '').replace(/[·\s]/g, ''), cityPhoto: imgs.find((s) => /\/cities\//.test(s)) || imgs[0] || null, icon: imgs.find((s) => !/\/cities\//.test(s)) || null };
  // hero
  let j = tok.indexOf('Doing business in', i);
  P.name = tok[j + 1]; P.tagline = tok[j + 2];
  j = tok.indexOf('What to watch in', j);
  j += 2;
  P.facts = [];
  while (j < tok.length && tok[j] !== 'Photo:' && P.facts.length < 6) {
    const [label, value, note] = [tok[j], tok[j + 1], tok[j + 2]];
    if ([label, value, note].some((x) => isLink(x) || isH(x) || isImg(x))) break;
    P.facts.push({ label, value, note }); j += 3;
  }
  // photo credit
  if (tok[j] === 'Photo:') {
    const k = tok.indexOf('About the province', j);
    const seg = tok.slice(j + 1, k);
    const url = (seg.find(isLink) || '').slice(1);
    const words = seg.filter((x) => !isLink(x));
    P.photoCredit = { place: words[0], by: words[2] || '', license: (words[words.length - 1] || '').replace(/^[,\s]+/, ''), url };
    j = k;
  }
  // glance
  j = tok.indexOf('at a glance', j) + 1;
  P.glance = {};
  P.capital = tok[tok.indexOf('Capital', j) + 1];
  P.largestCity = tok[tok.indexOf('Largest city', j) + 1];
  let k = tok.indexOf('Key industries', j) + 1;
  P.industries = [];
  while (k < tok.length && !isLink(tok[k]) && tok[k] !== 'Local business network' && !/^Who/.test(tok[k])) P.industries.push(tok[k++]);
  if (isLink(tok[k]) && tok[k + 1] === 'Local business network') { P.network = { url: tok[k].slice(1), name: tok[k + 2] }; k += 3; }
  else if (tok[k] === 'Local business network') { P.network = { url: '', name: tok[k + 1] }; k += 2; }
  // who's who
  k = tok.findIndex((x, n) => n >= k && /^Who.s who/.test(x));
  P.people = [];
  if (k > 0) {
    k++;
    if (isLink(tok[k]) && /cabinet/i.test(tok[k + 1])) { P.cabinetUrl = tok[k].slice(1); k += 2; }
    while (k < tok.length) {
      let url = '';
      if (isLink(tok[k])) url = tok[k++].slice(1);
      while (isImg(tok[k])) k++;
      if (/^[\d.,%]+$/.test(tok[k] || '')) break;
      const [role, name, title] = [tok[k], tok[k + 1], tok[k + 2]];
      if (!role || !name || [role, name, title].some((x) => isLink(x) || isH(x))) break;
      P.people.push({ role, name, title, url }); k += 3;
    }
  }
  // stats
  P.stats = [];
  while (k < tok.length && !/^Source/.test(tok[k]) && P.stats.length < 6) {
    if (!/^[\d.,%$]+$/.test(tok[k])) { k++; continue; }
    P.stats.push({ value: tok[k], label: tok[k + 1], note: tok[k + 2] }); k += 3;
  }
  const srcLink = tok.slice(k, k + 4).find(isLink);
  P.statsSource = { text: 'Innovation, Science and Economic Development Canada, Key Small Business Statistics 2025 (Statistics Canada Business Register)', url: srcLink ? srcLink.slice(1) : '' };
  // about article: from first "#2" after stats to "Step-by-step guide"
  k = tok.indexOf('#2', k);
  const stepAt = tok.indexOf('Step-by-step guide', k);
  P.about = [];
  for (let n = k; n < stepAt; n++) {
    const x = tok[n];
    if (x === '#2' || x === '#3') { P.about.push({ h: +x[1], text: brand(tok[++n]) }); continue; }
    if (isLink(x) || isImg(x)) continue;
    P.about.push({ p: brand(x) });
  }
  // steps
  k = tok.indexOf('How to start a business in', stepAt) + 2;
  P.steps = [];
  while (k < tok.length && /^\d$/.test(tok[k])) {
    const s = { n: +tok[k] };
    k++; if (tok[k] === '#3') k++;
    s.title = tok[k++]; s.text = brand(tok[k++]);
    if (isLink(tok[k])) { s.url = tok[k].slice(1); s.linkText = tok[k + 1]; k += 2; if (tok[k] === '↗') k++; }
    P.steps.push(s);
  }
  // what to watch
  k = tok.indexOf('What to watch in', k);
  P.watch = [];
  if (k > 0) { k += 2; while (/^\d\d$/.test(tok[k] || '')) { P.watch.push(brand(tok[k + 1])); k += 2; } }
  // link groups until "Reviewed"
  P.groups = [];
  const rev = tok.findIndex((x, n) => n >= k && /^Reviewed /.test(x));
  let g = null;
  for (let n = k; n < (rev > 0 ? rev : tok.length); n++) {
    const x = tok[n];
    if (x === '#2') { g = { title: tok[++n], links: [] }; P.groups.push(g); continue; }
    if (g && isLink(x)) { const l = { url: x.slice(1), name: tok[n + 1] }; n += 2; if (tok[n] === '↗') n++; l.desc = tok[n]; g.links.push(l); }
  }
  P.reviewed = rev > 0 ? brand(tok[rev]) : '';
  return P;
}

const results = [];
await mkdir('public/images/provinces', { recursive: true });
const prev = existsSync('content/provinces.json') ? JSON.parse(await readFile('content/provinces.json', 'utf8')) : [];
for (const [slug, region] of LIST) {
  try {
    const res = await fetch(`${SRC}/provinces/${slug}/`, { headers: UA });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const html = await res.text();
    const tok = tokens(html);
    const P = parse(tok, slug);
    P.region = region;
    P.seoTitle = (html.match(/<title>([^<]*)<\/title>/i) || [])[1];
    P.seoTitle = P.seoTitle ? decode(P.seoTitle).replace(/\s*\|\s*CanadianSME.*$/, '') : '';
    for (const [key, file] of [['cityPhoto', `${slug}.jpg`], ['icon', `${slug}-icon.webp`]]) {
      if (!P[key]) continue;
      const u = new URL(P[key], SRC).href;
      try {
        const r = await fetch(u, { headers: UA });
        if (r.ok) { await writeFile('public/images/provinces/' + file, Buffer.from(await r.arrayBuffer())); P[key] = '/images/provinces/' + file; }
        else P[key] = null;
      } catch { P[key] = null; }
    }
    results.push(P);
    console.log(`✓ ${P.name}: ${P.facts.length} facts, ${P.people.length} people, ${P.stats.length} stats, ${P.steps.length} steps, ${P.watch.length} watch, ${P.groups.length} link groups`);
  } catch (e) {
    console.log(`✗ ${slug}: ${e.message}`);
    const old = prev.find((p) => p.slug === slug);
    if (old) results.push(old);
  }
}
if (results.length) await writeFile('content/provinces.json', JSON.stringify(results, null, 2));
console.log(`Saved ${results.length} province guides to content/provinces.json`);
