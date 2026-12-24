import type { Metadata } from 'next'

import { Shell } from '@/components/Shell'
import { getList } from '@/lib/cms'
import { simpleMeta } from '@/lib/seo'
import { search } from '@/templates/pages'

export const metadata: Metadata = simpleMeta('Search', '/search/', 'Search every Startup Growth story.', true)

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const q = (typeof sp.q === 'string' ? sp.q : '').trim().slice(0, 120)
  const page = Math.min(50, Math.max(1, Math.floor(Number(sp.page)) || 1))
  return <Shell html={search(q ? await getList('search', '', page, q) : null, q)} />
}
