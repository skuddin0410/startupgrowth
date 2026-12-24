import type { Card, ChromeData, Img } from '@startupgrowth/shared'

/**
 * Helpers for the page templates in src/templates. The templates return HTML strings, exactly the markup the
 * design was approved with. RULE: every value that comes from the CMS goes through esc() (or href() for links);
 * the only exceptions are article, page and province texts, which the CMS sanitizes before sending them.
 */
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** A link from the CMS: only http(s), mailto, tel, site paths and #anchors; anything else becomes "#". */
export const href = (u: unknown) => {
  const s = String(u ?? '').trim()
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(s) ? esc(s) : '#'
}
export const isExternal = (u: string) => /^https?:/i.test(u || '')
/** Attributes that open other websites in a new tab. */
export const ext = (u: string) => (isExternal(u) ? ' target="_blank" rel="noopener"' : '')
/** Buttons can point at "#issue" (latest issue) or "#story" (Share your story form). */
export const special = (u: string, c: ChromeData) => (u === '#issue' ? c.issue.url : u === '#story' ? c.shareStoryUrl : u)

const TZ = 'America/Toronto'
const when = (d: string, o: Intl.DateTimeFormatOptions) => {
  const x = new Date(d)
  return Number.isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-CA', { ...o, timeZone: TZ })
}
/** "November 17, 2026" */
export const fmtDate = (d: string) => when(d, { month: 'long', day: 'numeric', year: 'numeric' })
/** "Nov 17, 2026" */
export const fmtShort = (d: string) => when(d, { month: 'short', day: 'numeric', year: 'numeric' })
export const dateRead = (p: Card) => `${fmtShort(p.iso)} · ${p.minutes} min read`

export const trunc = (v: unknown, n: number) => {
  const s = String(v || '')
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s
}
export const initials = (n: string) =>
  String(n || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
export const tel = (n: string) => esc('tel:' + String(n).replace(/[^\d+]/g, ''))
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** <img> of a CMS picture, with its real size so the page does not jump while it loads. */
export const pic = (i: Img | null, alt?: string, attrs = 'loading="lazy" decoding="async"') =>
  i ? `<img src="${esc(i.src)}" alt="${esc(alt ?? i.alt)}"${i.w && i.h ? ` width="${Number(i.w)}" height="${Number(i.h)}"` : ''}${attrs ? ` ${attrs}` : ''}>` : ''
