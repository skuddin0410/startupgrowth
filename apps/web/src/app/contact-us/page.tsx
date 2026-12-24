import { Shell } from '@/components/Shell'
import { getChrome, getContact } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { contact } from '@/templates/pages'

export const generateMetadata = async () => meta((await getContact()).seo, '/contact-us/')
export default async function Page() {
  const [d, c] = await Promise.all([getContact(), getChrome()])
  return <Shell html={contact(d, c)} jsonld={[breadcrumb(['Contact us', '/contact-us/'])]} scripts={d.filloutId ? ['https://server.fillout.com/embed/v1/'] : undefined} />
}
