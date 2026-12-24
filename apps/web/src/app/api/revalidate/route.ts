/** The CMS calls this after a publish. Pages are rendered on request and cached ~30 s by the CDN, so nothing to do. */
export async function POST() {
  return Response.json({ ok: true })
}
