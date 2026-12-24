import { getUpload } from '@/lib/cms'

export const dynamic = 'force-dynamic'

/** Picture addresses of the static version (/images/covers/october-2026.jpg) go to the picture in Supabase. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const d = await getUpload('images/' + (await params).path.map(decodeURIComponent).join('/'))
  if (!d) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, s-maxage=300' } })
  return new Response(null, { status: 301, headers: { Location: d.url, 'Cache-Control': 'public, s-maxage=86400' } })
}
