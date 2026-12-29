import { Shell } from '@/components/Shell'
import { getChrome, getPodcast } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { podcast } from '@/templates/pages'

export const generateMetadata = async () => meta((await getPodcast()).seo, '/podcast/')
export default async function Page() {
  const [d, c] = await Promise.all([getPodcast(), getChrome()])
  return <Shell html={podcast(d, c)} active="/podcast/" jsonld={[breadcrumb(['Podcast', '/podcast/'])]} />
}
