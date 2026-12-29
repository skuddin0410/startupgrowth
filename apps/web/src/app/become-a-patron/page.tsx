import { Shell } from '@/components/Shell'
import { getChrome, getPatron } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { patron } from '@/templates/pages'

export const generateMetadata = async () => meta((await getPatron()).seo, '/become-a-patron/')
export default async function Page() {
  const [d, c] = await Promise.all([getPatron(), getChrome()])
  return <Shell html={patron(d, c)} jsonld={[breadcrumb(['Become a Patron', '/become-a-patron/'])]} />
}
