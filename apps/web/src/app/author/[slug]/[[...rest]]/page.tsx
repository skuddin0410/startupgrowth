import { listMeta, ListPage, pageOf } from '@/lib/listPage'

type Props = { params: Promise<{ slug: string; rest?: string[] }> }
export const generateMetadata = async ({ params }: Props) => {
  const { slug, rest } = await params
  return listMeta('author', slug, pageOf(rest))
}
export default async function Page({ params }: Props) {
  const { slug, rest } = await params
  return <ListPage kind="author" slug={slug} page={pageOf(rest)} />
}
