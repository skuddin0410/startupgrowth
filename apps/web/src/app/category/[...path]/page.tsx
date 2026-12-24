import { listMeta, ListPage, pageOf } from '@/lib/listPage'

type Props = { params: Promise<{ path: string[] }> }
/** /category/funding/, /category/parent/child/, /category/funding/page/2/ */
const read = async ({ params }: Props) => {
  const { path } = await params
  const at = path.length > 2 ? path.lastIndexOf('page') : -1
  const [names, rest] = at === path.length - 2 && at > 0 ? [path.slice(0, at), path.slice(at)] : [path, []]
  return { slug: names[names.length - 1], page: pageOf(rest) }
}
export const generateMetadata = async (props: Props) => {
  const { slug, page } = await read(props)
  return listMeta('category', slug, page)
}
export default async function Page(props: Props) {
  const { slug, page } = await read(props)
  return <ListPage kind="category" slug={slug} page={page} />
}
