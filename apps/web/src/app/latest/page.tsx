import { listMeta, ListPage } from '@/lib/listPage'

export const generateMetadata = () => listMeta('latest', '', 1)
export default function Page() {
  return <ListPage kind="latest" slug="" page={1} />
}
