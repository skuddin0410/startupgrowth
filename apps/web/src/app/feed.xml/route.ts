import { getList } from '@/lib/cms'
import { SITE_NAME, SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** RSS feed of the newest articles. WordPress's /feed/ redirects here. */
export async function GET() {
  const pages = await Promise.all([1, 2, 3].map((n) => getList('latest', '', n)))
  const items = pages
    .flatMap((d) => d?.posts || [])
    .slice(0, 30)
    .map((p) => `<item><title>${esc(p.title)}</title><link>${SITE_URL}${p.path}</link><guid isPermaLink="true">${SITE_URL}${p.path}</guid><pubDate>${new Date(p.iso).toUTCString()}</pubDate>${p.author ? `<dc:creator>${esc(p.author.name)}</dc:creator>` : ''}${p.cat ? `<category>${esc(p.cat.name)}</category>` : ''}<description>${esc(p.excerpt)}</description></item>`)
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>Canada's magazine for founders</description><language>en-CA</language><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=600' } })
}
