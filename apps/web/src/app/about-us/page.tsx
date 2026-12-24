import { Shell } from '@/components/Shell'
import { getChrome, getAbout } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { about } from '@/templates/pages'

export const generateMetadata = async () => meta((await getAbout()).seo, '/about-us/')
export default async function Page() {
  const [d, c] = await Promise.all([getAbout(), getChrome()])
  return <Shell html={about(d, c)} jsonld={[breadcrumb(['About us', '/about-us/'])]} />
}
