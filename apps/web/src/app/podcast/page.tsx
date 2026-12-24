import { Shell } from '@/components/Shell'
import { getPodcast } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { podcast } from '@/templates/pages'

export const generateMetadata = async () => meta((await getPodcast()).seo, '/podcast/')
export default async function Page() {
  const d = await getPodcast()
  return <Shell html={podcast(d)} active="/section/podcast/" jsonld={[breadcrumb(['Podcast', '/podcast/'])]} />
}
