import { Shell } from '@/components/Shell'
import { notFoundPage } from '@/templates/pages'

export const metadata = { title: 'Page not found', robots: { index: false } }
export default function NotFound() {
  return <Shell html={notFoundPage()} />
}
