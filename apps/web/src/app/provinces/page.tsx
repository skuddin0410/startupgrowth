import { Shell } from '@/components/Shell'
import { getProvinces } from '@/lib/cms'
import { breadcrumb, meta } from '@/lib/seo'
import { provinces } from '@/templates/provinces'

export const generateMetadata = async () => meta((await getProvinces()).seo, '/provinces/')
export default async function Page() {
  const d = await getProvinces()
  return <Shell html={provinces(d)} active="/provinces/" jsonld={[breadcrumb(['Provinces', '/provinces/'])]} />
}
