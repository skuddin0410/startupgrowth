import type { Seo } from '@startupgrowth/shared'
import type { Metadata } from 'next'

export const SITE_URL = (process.env.SITE_URL || 'https://startupgrowth.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'Startup Growth Magazine'
export const DEFAULT_IMAGE = '/assets/og-default.jpg'

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

/** The CMS builds canonicals with its own idea of the site address; always use this site's address. */
const canonicalOf = (seo: Seo, path: string) => {
  try {
    const u = new URL(seo.canonical)
    return /(^|\.)startupgrowth\.ca$/.test(u.hostname) || u.hostname === 'localhost' ? absolute(u.pathname) : seo.canonical
  } catch {
    return absolute(path)
  }
}

/** "<Title> | Startup Growth", unless the title already names the magazine or is long enough by itself. */
const fullTitle = (t: string) => (/startup growth/i.test(t) || t.length > 52 ? t : `${t} | Startup Growth`)

/** Page metadata. */
export function meta(seo: Seo, path: string, opts: { type?: 'website' | 'article'; published?: string; modified?: string } = {}): Metadata {
  const url = canonicalOf(seo, path)
  const image = seo.image || absolute(DEFAULT_IMAGE)
  return {
    title: { absolute: fullTitle(seo.title) },
    description: seo.description || undefined,
    alternates: { canonical: url, languages: { 'en-CA': url, 'x-default': url }, types: { 'application/rss+xml': `${SITE_URL}/feed.xml` } },
    robots: NOINDEX || seo.noIndex ? { index: false, follow: !NOINDEX } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      type: opts.type || 'website',
      url,
      title: seo.title,
      description: seo.description || undefined,
      siteName: SITE_NAME,
      locale: 'en_CA',
      images: [{ url: image }],
      ...(opts.published ? { publishedTime: opts.published } : {}),
      ...(opts.modified ? { modifiedTime: opts.modified } : {}),
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description || undefined, images: [image] },
  }
}

/** Metadata of a page that has no CMS entry of its own. */
export const simpleMeta = (title: string, path: string, description = '', noIndex = false): Metadata => meta({ title, description, canonical: absolute(path), noIndex, image: '' }, path)

/** JSON for a <script type="application/ld+json">, safe against "</script>" in content. */
export const ld = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })

/** Breadcrumb for Google. */
export const breadcrumb = (...items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: ([['Home', '/'], ...items] as [string, string][]).map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })),
})
