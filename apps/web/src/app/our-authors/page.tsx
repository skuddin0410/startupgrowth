import { Shell } from '@/components/Shell'
import { getAuthors } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { ourAuthors } from '@/templates/pages'

export const generateMetadata = async () => meta((await getAuthors()).seo, '/our-authors/')
export default async function Page() {
  const d = await getAuthors()
  return <Shell html={ourAuthors(d)} jsonld={[breadcrumb(['Our authors', '/our-authors/'])]} />
}
