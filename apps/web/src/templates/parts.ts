import type { Card, ChromeData, Tool } from '@startupgrowth/shared'

import { MENU, type MenuItem } from '@/lib/menu'
import { count, dateRead, esc, ext, fmtDate, fmtShort, href, pic, trunc } from '@/lib/html'

export const ICON_SEARCH = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const ICON_MENU = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

const tone = (i: number) => `tone-${Math.abs(i) % 4}`

export const eyebrow = (t: string, dark = false) => `<span class="eyebrow${dark ? ' on-dark' : ''}">${esc(t)}</span>`
export const crumbs = (...items: [string, string?][]) =>
  `<a href="/">Home</a>${items.map(([n, u]) => `<span aria-hidden="true">/</span>${u ? `<a href="${href(u)}">${esc(n)}</a>` : `<span>${esc(n)}</span>`}`).join('')}`
export const crumbBar = (...items: [string, string?][]) => `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb">${crumbs(...items)}</nav></div></div>`
export const pageHead = (title: string, intro = '', crumb = '', after = '') =>
  `<section class="page-head"><div class="wrap">${crumb ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs([crumb])}</nav>` : ''}<h1>${esc(title)}</h1>${intro ? `<p>${esc(intro)}</p>` : ''}${after}</div></section>`

/* ---------- articles in lists ---------- */
export const labelOf = (p: Card) => p.section?.label || p.cat?.name || 'Story'
export const kickerOf = (p: Card) =>
  p.kicker ? esc(p.kicker) : p.section ? `<a href="/section/${esc(p.section.key)}/">${esc(p.section.label)}</a>` : p.cat ? `<a href="/category/${esc(p.cat.path)}/">${esc(p.cat.name)}</a>` : 'Startup Growth'
/** The article's picture, or a coloured tile with the section name when it has none. */
export const thumb = (p: Card, i: number, size: 'thumb' | 'large' = 'thumb') => (p[size] ? pic(p[size], '') : `<span class="ph ${tone(i)}">${esc(labelOf(p).split(/[ &]/)[0])}</span>`)
export const cover = (p: Card, i: number) => `<a class="cover" href="${href(p.path)}" tabindex="-1" aria-hidden="true">${thumb(p, i)}</a>`
export const rowItem = (p: Card, i: number) =>
  `<article class="row">${cover(p, i)}<div class="body"><span class="kicker">${kickerOf(p)}</span><h2><a href="${href(p.path)}">${esc(p.title)}</a></h2>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 220))}</p>` : ''}<span class="meta">${p.author ? esc(p.author.name) + ' · ' : ''}${fmtDate(p.iso)} · ${p.minutes} min read</span></div></article>`
export const lcard = (p: Card, i: number) =>
  `<article class="lcard"><a class="lc-img" href="${href(p.path)}" tabindex="-1" aria-hidden="true">${thumb(p, i)}</a><div class="lc-body"><span class="kicker">${esc(labelOf(p))}</span><h2><a href="${href(p.path)}">${esc(p.title)}</a></h2>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 150))}</p>` : ''}<span class="meta">${dateRead(p)}</span></div></article>`

export function pager(base: string, page: number, total: number, query = '') {
  if (total <= 1) return ''
  const link = (n: number) => (query ? `${href(base)}?${n === 1 ? '' : `page=${n}&amp;`}${query}` : n === 1 ? href(base) : `${href(base)}page/${n}/`)
  const out: string[] = []
  if (page > 1) out.push(`<a class="pg-txt" href="${link(page - 1)}" rel="prev">← Prev</a>`)
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= 1) out.push(n === page ? `<span class="cur" aria-current="page">${n}</span>` : `<a href="${link(n)}">${n}</a>`)
    else if (out[out.length - 1] !== '<span class="gap">…</span>') out.push('<span class="gap">…</span>')
  }
  if (page < total) out.push(`<a class="pg-txt" href="${link(page + 1)}" rel="next">Next →</a>`)
  return `<nav class="pager2" aria-label="Pages">${out.join('')}</nav>`
}

/* ---------- founder tools ---------- */
export const TOOLS: Tool[] = [
  { href: '/tools/funding-finder/', mark: '$', name: 'Federal Funding Finder', desc: 'Federal grants, loans, tax credits and wage subsidies, filtered by what you need.' },
  { href: '/tools/deadlines/', mark: '31', name: 'Founder Deadlines', desc: 'Tax filings, SR&ED, payroll and funding-call dates in one calendar.' },
  { href: '/tools/calculators/', mark: '%', name: 'SR&ED & runway calculators', desc: 'Estimate your refundable credit and how many months of cash you have left.' },
  { href: '/tools/checkers/', mark: '✓', name: 'Checkers', desc: 'Do I need to charge GST/HST? Could my shares qualify for the Growth Incentive?' }
];
export const toolCards = (list = TOOLS) =>
  list.map((t) => `<a class="tool-card" href="${href(t.href)}"><span class="tool-mark">${esc(t.mark)}</span><span class="n">${esc(t.name)}</span><span class="x">${esc(t.desc)}</span><span class="more">Open →</span></a>`).join('')

/* ---------- sidebar boxes ---------- */
export const storyBanner = (c: ChromeData) =>
  c.storyBanner ? `<a class="side-banner" href="${href(c.shareStoryUrl)}"${ext(c.shareStoryUrl)}><img src="${esc(c.storyBanner.src)}" alt="${esc(c.storyBanner.alt)}" width="336" height="280" loading="lazy"></a>` : ''
export const sideBrief = (text: string) => `<div class="side-brief"><span class="t">Get the Founder Brief</span><p>${esc(text)}</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div>`
export const sideTools = (note = '') =>
  `<div class="side-tools"><span class="lbl">Free founder tools</span>${note ? `<span class="meta" style="font-size:12px;margin-top:-6px">${esc(note)}</span>` : ''}${TOOLS.map((t) => `<a href="${href(t.href)}"><span class="tool-mark" style="width:34px;height:34px;font-size:12px">${esc(t.mark)}</span><span><strong>${esc(t.name)}</strong><small>${esc(trunc(t.desc, 50))}</small></span><span aria-hidden="true">›</span></a>`).join('')}<a class="more" href="/tools/" style="padding:12px 0 0">All tools →</a></div>`

/* ---------- newsletter ---------- */
export function newsletter(c: ChromeData, light = false) {
  const n = c.newsletter
  const id = light ? 'nl-email2' : 'nl-email'
  return `<section id="newsletter" aria-labelledby="nl-h" class="${light ? 'band on-light' : 'band-ink'}"><div class="wrap newsletter">
<div class="copy"><span class="kicker" style="color:${light ? 'var(--red-text)' : 'var(--red-on-dark)'}">${esc(n.kicker)}</span><h2 id="nl-h">${esc(n.title)}</h2><p${light ? ' style="color:var(--body)"' : ''}>${esc(n.text)}</p></div>
<form class="nl-form" method="post">
<label for="${id}">Work email</label>
<div class="nl-row"><input id="${id}" type="email" name="email" required placeholder="you@company.ca" autocomplete="email"><button type="submit" class="btn btn-red" style="height:52px">Subscribe</button></div>
<div class="nl-hp" aria-hidden="true"><label>Company website <input type="text" name="company_website" tabindex="-1" autocomplete="off"></label></div>
<label class="nl-check"><input type="checkbox" name="fundingAlerts" value="yes">Also send me Funding Alerts</label>
<span class="nl-note">${esc(n.note)} By subscribing you agree to receive The Founder Brief and related emails from Cmarketing Inc., Mississauga, Ontario.</span><span class="nl-msg" role="status"></span>
</form></div></section>`
}

/* ---------- partners ---------- */
/** Partner logos side by side. Without a logo the name is shown. */
export const partners = (c: ChromeData) =>
  c.partners.items.length
    ? `<section class="wrap hm-sec hm-partners" aria-labelledby="pt-h"><h2 id="pt-h">${esc(c.partners.title)}</h2><div class="pt-row">${c.partners.items.map((x) => `<a class="pt" href="${href(x.url)}"${ext(x.url)}>${x.logo ? `<img src="${esc(x.logo.src)}" alt="${esc(x.name)}" loading="lazy">` : `<strong>${esc(x.name)}</strong>`}${x.note ? `<span>${esc(x.note)}</span>` : ''}</a>`).join('')}</div></section>`
    : ''

/* ---------- header and footer ---------- */
const LOGO = (w: number, h: number, style = '') => `<img src="/assets/logo-white.png" alt="Startup Growth" width="${w}" height="${h}"${style}>`
const CARET = '<svg class="mn-caret" aria-hidden="true" width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l4 4 4-4"/></svg>'
function menuCard(kind: MenuItem['card'], c: ChromeData) {
  if (kind === 'issue' && c.issue.url)
    return `<a class="mn-card mn-issue" href="${href(c.issue.url)}"${ext(c.issue.url)}>${c.issue.cover ? `<img src="${esc(c.issue.cover)}" alt="" loading="lazy">` : ''}<span><strong>Read the latest issue</strong>${c.issue.month ? `<small>${esc(c.issue.month)}</small>` : ''}</span></a>`
  if (kind === 'tool') return `<a class="mn-card mn-tool" href="/tools/funding-finder/"><strong>Federal Funding Finder</strong><small>Grants, loans and tax credits, filtered by what you need.</small><span>Find funding →</span></a>`
  return ''
}
/** The main menu. A panel opens on click (and on hover with a mouse); on phones it unfolds in place. */
function mainMenu(c: ChromeData, active: string) {
  return MENU.map((m, i) => {
    if (m.href) return `<a class="mn-top${m.href === active ? ' on' : ''}" href="${href(m.href)}"${m.href === active ? ' aria-current="page"' : ''}>${esc(m.label)}</a>`
    const cols = m.columns || []
    const here = active !== '' && cols.some((k) => k.links.some((l) => l.href === active))
    return `<div class="mn-item"><button type="button" class="mn-top${here ? ' on' : ''}" aria-expanded="false" aria-controls="mn-${i}">${esc(m.label)}${CARET}</button>
<div class="mn-panel" id="mn-${i}"><div class="mn-in">${cols.map((k) => `<div class="mn-col"><span class="mn-h">${esc(k.title)}</span>${k.links.map((l) => `<a href="${href(l.href)}"${l.href === active ? ' aria-current="page"' : ''}><strong>${esc(l.label)}</strong>${l.note ? `<small>${esc(l.note)}</small>` : ''}</a>`).join('')}</div>`).join('')}${menuCard(m.card, c)}</div></div></div>`
  }).join('')
}
export function header(c: ChromeData, active = '') {
  // The bar ends at midnight Pacific time on its last day.
  const a = c.alert && (!c.alert.until || new Date(`${c.alert.until}T23:59:59-08:00`) >= new Date()) ? c.alert : null
  return `<div class="topbar"><div class="wrap"><a class="logo" href="/" aria-label="Startup Growth home">${LOGO(115, 44)}</a>
<div class="topbar-right"><span class="tagline">${esc(c.tagline)}</span>
<a class="icon-btn" href="/search/" aria-label="Search">${ICON_SEARCH}</a>
<a class="btn btn-red" href="/subscription/">Subscribe free</a>
<button type="button" class="icon-btn menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="mainnav">${ICON_MENU}</button></div>
</div></div>
<nav class="mainnav" id="mainnav" aria-label="Sections"><div class="wrap">${mainMenu(c, active)}</div></nav>
${a ? `<a class="deadline-bar" href="${href(a.href)}"><div class="wrap"><span class="tag">${esc(a.label)}</span><strong>${esc(a.text)}</strong><span class="more">${esc(a.cta || 'Details →')}</span></div></a>` : ''}`
}

const SOCIAL: [keyof ChromeData['social'], string][] = [['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['x', 'X'], ['youtube', 'YouTube']]
export function footer(c: ChromeData) {
  const social = SOCIAL.filter(([k]) => c.social[k]).map(([k, n]) => `<a href="${href(c.social[k])}" target="_blank" rel="noopener">${n}</a>`).join('')
  return `<div class="wrap">
<div class="foot-cols">
<div style="display:flex;flex-direction:column;gap:12px">${LOGO(110, 42, ' style="display:block"')}<span style="font-size:14px;line-height:1.55">${esc(c.footerText)}</span></div>
${c.footer.map((col, i) => `<nav aria-label="${esc(col.title)}"><span class="h">${esc(col.title)}</span>${col.links.map((l) => `<a href="${href(l.href)}"${ext(l.href)}>${esc(l.label)}</a>`).join('')}${i === c.footer.length - 1 ? social : ''}</nav>`).join('\n')}
</div>
${c.partners.items.length ? `<div class="foot-partners"><span class="h">${esc(c.partners.title)}</span>${c.partners.items.map((x) => `<a href="${href(x.url)}"${ext(x.url)}>${x.logoDark ? `<img src="${esc(x.logoDark.src)}" alt="${esc(x.name)}" loading="lazy">` : `<strong>${esc(x.name)}</strong>`}${x.note ? `<small>${esc(x.note)}</small>` : ''}</a>`).join('')}</div>` : ''}
<div class="foot-legal"><span>© ${new Date().getFullYear()} ${esc(c.siteName)} · ${esc(c.legal)}</span><div>${c.legalLinks.map((l) => `<a href="${href(l.href)}">${esc(l.label)}</a>`).join('')}<a href="/feed.xml">RSS</a><a href="/sitemap.xml">Sitemap</a></div></div>
</div>`
}
export const ctaStrip = (title: string, text: string, buttons: string) =>
  `<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>${esc(title)}</h2><p>${esc(text)}</p></div>${buttons}</div></section>`
export { count, fmtShort }
