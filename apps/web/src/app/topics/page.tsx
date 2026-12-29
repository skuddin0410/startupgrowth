import { Shell } from '@/components/Shell'
import { getTopics } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { topics } from '@/templates/pages'

export const generateMetadata = async () => meta((await getTopics()).seo, '/topics/')
export default async function Page() {
  const d = await getTopics()
  return <Shell html={topics(d)} jsonld={[breadcrumb(['Topics', '/topics/'])]} />
}
