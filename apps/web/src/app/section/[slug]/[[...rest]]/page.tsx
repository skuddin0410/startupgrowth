import { listMeta, ListPage, pageOf } from '@/lib/listPage'

type Props = { params: Promise<{ slug: string; rest?: string[] }> }
export const generateMetadata = async ({ params }: Props) => {
  const { slug, rest } = await params
  return listMeta('section', slug, pageOf(rest))
}
export default async function Page({ params }: Props) {
  const { slug, rest } = await params
  return <ListPage kind="section" slug={slug} page={pageOf(rest)} />
}
