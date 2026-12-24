import { Shell } from '@/components/Shell'
import { getTeam } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { team } from '@/templates/pages'

export const generateMetadata = async () => meta((await getTeam()).seo, '/our-team/')
export default async function Page() {
  const d = await getTeam()
  return <Shell html={team(d)} jsonld={[breadcrumb(['Our team', '/our-team/'])]} />
}
