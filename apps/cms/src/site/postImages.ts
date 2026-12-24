/**
 * Images inside an article's text point at the full-size original from WordPress (often 200-400 KB).
 * Before the article is sent to the site, each one is switched to the WebP sizes the CMS already made
 * (640 / 1280 / 1920 px wide), the browser picks the one that fits, and images further down the
 * article load as the reader scrolls. An image without WebP sizes is left exactly as it was.
 */
import type { Payload } from 'payload'

import { obj, str, type Doc } from './common'

const STORAGE = /\/storage\/v1\/object\/public\/[^/"']+\/([^"'?#\s]+)/

export async function optimizeArticleImages(html: string, payload: Payload, absolute: (u: string) => string): Promise<string> {
  if (!html || !html.includes('<img')) return html
  const tags = html.match(/<img\b[^>]*>/gi) || []
  const names = [...new Set(tags.map((t) => decodeURIComponent((STORAGE.exec(/\ssrc="([^"]+)"/i.exec(t)?.[1] || '') || [])[1] || '')).filter(Boolean))]
  if (!names.length) return html
  let docs: Doc[] = []
  try {
    const r = await payload.find({ collection: 'media', where: { filename: { in: names.slice(0, 60) } }, limit: 60, depth: 0, pagination: false, overrideAccess: true })
    docs = r.docs as Doc[]
  } catch {
    return html
  }
  const byName = new Map(docs.map((d) => [str(d.filename), d]))
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = /\ssrc="([^"]+)"/i.exec(tag)?.[1] || ''
    const name = decodeURIComponent((STORAGE.exec(src) || [])[1] || '')
    const d = name ? byName.get(name) : undefined
    const sizes = obj(d?.sizes) || {}
    const set = (['card', 'large', 'xlarge'] as const)
      .map((k) => obj(sizes[k]))
      .filter((s): s is Doc => Boolean(s?.url && /\.webp$/i.test(str(s.filename))))
      .map((s) => ({ url: absolute(str(s.url)), w: Number(s.width) || 0 }))
      .filter((s) => s.w > 0)
    let out = tag
    if (set.length) {
      // Smallest WebP that still covers the article column (760 px; 1280 on high-density screens via srcset).
      const pick = set.find((s) => s.w >= 760) || set[set.length - 1]
      out = out.replace(/\ssrc="[^"]+"/i, ` src="${pick.url}"`).replace(/\s(srcset|sizes)="[^"]*"/gi, '')
      out = out.replace(/<img\b/i, `<img srcset="${set.map((s) => `${s.url} ${s.w}w`).join(', ')}" sizes="(max-width: 860px) 100vw, 760px"`)
    }
    if (!/\sloading=/i.test(out)) out = out.replace(/<img\b/i, '<img loading="lazy"')
    if (!/\sdecoding=/i.test(out)) out = out.replace(/<img\b/i, '<img decoding="async"')
    return out
  })
}
