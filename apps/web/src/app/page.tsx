import type { Metadata } from 'next'

import { Shell } from '@/components/Shell'
import { getChrome, getHome } from '@/lib/cms'
import { meta, SITE_NAME, SITE_URL } from '@/lib/seo'
import { home } from '@/templates/home'

export const generateMetadata = async (): Promise<Metadata> => meta((await getHome()).seo, '/')

export default async function Home() {
  const [h, c] = await Promise.all([getHome(), getChrome()])
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: 'en-CA', potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search/?q={q}`, 'query-input': 'required name=q' } }
  return <Shell html={home(h, c)} jsonld={[site]} />
}
