import type { ListKind } from '@startupgrowth/shared'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Shell } from '@/components/Shell'
import { list } from '@/templates/pages'
import { getList } from './cms'
import { absolute, breadcrumb, meta, SITE_NAME, SITE_URL } from './seo'

/** ['page', '3'] → 3; [] → 1; anything else is not a page of this list. */
export const pageOf = (rest: string[] | undefined): number => {
  if (!rest?.length) return 1
  return rest.length === 2 && rest[0] === 'page' && /^[1-9]\d{0,3}$/.test(rest[1]) ? Number(rest[1]) : 0
}
export async function listMeta(kind: ListKind, slug: string, page: number): Promise<Metadata> {
  const d = page ? await getList(kind, slug, page) : null
  return d ? meta(d.seo, d.basePath) : {}
}
export async function ListPage({ kind, slug, page }: { kind: ListKind; slug: string; page: number }) {
  const d = page ? await getList(kind, slug, page) : null
  if (!d) notFound()
  const collection = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: d.title, url: absolute(d.basePath), inLanguage: 'en-CA', isPartOf: { '@type': 'WebSite', url: `${SITE_URL}/`, name: SITE_NAME } }
  return <Shell html={list(d)} active={kind === 'section' ? d.basePath : undefined} jsonld={[collection, breadcrumb([d.title, d.basePath])]} />
}
