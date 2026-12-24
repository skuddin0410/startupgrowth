import { Shell } from '@/components/Shell'
import { getChrome, getTools } from '@/lib/cms'
import { breadcrumb, simpleMeta } from '@/lib/seo'
import { toolsHub } from '@/templates/tools'

export const metadata = simpleMeta('Founder tools', '/tools/', 'Free funding finder, deadline calendar, SR&ED and runway calculators and checkers for Canadian founders.')
export default async function Page() {
  const [d, c] = await Promise.all([getTools(), getChrome()])
  return <Shell html={toolsHub(d, c)} active="/tools/" jsonld={[breadcrumb(['Founder tools', '/tools/'])]} />
}
