import { Shell } from '@/components/Shell'
import { getChrome, getPage } from '@/lib/cms'
import { meta, simpleMeta } from '@/lib/seo'
import { subscribe } from '@/templates/pages'

export const generateMetadata = async () => {
  const d = await getPage('subscription')
  return d ? meta(d.seo, '/subscription/') : simpleMeta('Subscribe', '/subscription/')
}
/** The newsletter form, with the intro and text of the "Subscribe" page in the CMS. */
export default async function Page() {
  const [d, c] = await Promise.all([getPage('subscription'), getChrome()])
  return <Shell html={subscribe(d, c)} />
}
