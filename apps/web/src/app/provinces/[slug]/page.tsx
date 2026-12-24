import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Shell } from '@/components/Shell'
import { getProvince } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { province } from '@/templates/provinces'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const d = await getProvince(slug)
  return d ? meta(d.seo, `/provinces/${slug}/`) : {}
}
export default async function Page({ params }: Props) {
  const { slug } = await params
  const d = await getProvince(slug)
  if (!d) notFound()
  return <Shell html={province(d)} active="/provinces/" jsonld={[breadcrumb(['Provinces', '/provinces/'], [d.province.name, `/provinces/${slug}/`])]} />
}
