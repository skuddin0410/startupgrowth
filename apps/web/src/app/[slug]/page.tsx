import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { Shell } from '@/components/Shell'
import { getChrome, getPage, getPost, resolve } from '@/lib/cms'
import { absolute, breadcrumb, meta, SITE_NAME, SITE_URL } from '@/lib/seo'
import { article, crumbOf } from '@/templates/article'
import { textPage } from '@/templates/pages'

type Props = { params: Promise<{ slug: string }> }
/** Addresses with special characters (co₂) are stored the way WordPress wrote them: co%e2%82%82. */
const slugOf = async (p: Props) => {
  const raw = (await p.params).slug
  try {
    return encodeURIComponent(decodeURIComponent(raw)).toLowerCase()
  } catch {
    return ''
  }
}

/** Every top-level address, as on WordPress: articles and text pages. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const slug = await slugOf(props)
  const r = await resolve(slug)
  if (r.type === 'post') {
    const d = await getPost(slug)
    if (d) return meta(d.seo, d.post.path, { type: 'article', published: d.post.iso, modified: d.post.modifiedIso })
  }
  const d = r.type === 'page' ? await getPage(slug) : null
  return d ? meta(d.seo, `/${slug}/`) : {}
}

export default async function SlugPage(props: Props) {
  const slug = await slugOf(props)
  const r = await resolve(slug)
  if (r.type === 'redirect') {
    if (r.permanent) permanentRedirect(r.to)
    redirect(r.to)
  }
  if (r.type === 'post') {
    const [d, c] = await Promise.all([getPost(slug), getChrome()])
    if (d) {
      const p = d.post
      const crumb = crumbOf(p)
      const news = {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: p.title.slice(0, 110),
        description: d.seo.description,
        datePublished: p.iso,
        dateModified: p.modifiedIso || p.iso,
        inLanguage: 'en-CA',
        isAccessibleForFree: true,
        articleSection: crumb.label,
        image: [d.seo.image || absolute('/assets/og-default.jpg')],
        author: !p.author || p.author.slug === 'editorial-team' ? { '@type': 'Organization', name: p.author?.name || SITE_NAME, url: `${SITE_URL}/` } : { '@type': 'Person', name: p.author.name, url: absolute(`/author/${p.author.slug}/`) },
        publisher: { '@id': `${SITE_URL}/#org` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(p.path) },
      }
      return <Shell html={article(d, c)} active={crumb.href} jsonld={[news, breadcrumb([crumb.label, crumb.href], [p.title, p.path])]} />
    }
  }
  if (r.type === 'page') {
    const d = await getPage(slug)
    if (d) return <Shell html={textPage(d)} jsonld={[breadcrumb([d.page.title, `/${slug}/`])]} />
  }
  notFound()
}
