import type { Config, Endpoint, PayloadRequest } from 'payload'

/**
 * File names Supabase Storage accepts. Its object keys allow plain ASCII only, so a name like
 * "Marriott Bonvoy® Card.webp" or "Café Montréal.jpg" made the browser upload fail with
 * "Upload failed with status 400". Accents become plain letters, symbols and spaces become "-":
 *   "American Express and Marriott Bonvoy® Expand….webp" → "American-Express-and-Marriott-Bonvoy-Expand….webp"
 */
export function storageSafeName(name: string): string {
  const raw = String(name || '').split(/[\\/]/).pop() || ''
  const dot = raw.lastIndexOf('.')
  const base = dot > 0 ? raw.slice(0, dot) : raw
  const ext = dot > 0 ? raw.slice(dot + 1) : ''
  const clean = (s: string) =>
    s
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '') // accents: é → e
      .replace(/[^A-Za-z0-9._-]+/g, '-') // everything else (spaces, ®, ™, emoji…) → -
      .replace(/-{2,}/g, '-')
      .replace(/^[-.]+|[-.]+$/g, '')
  const safeBase = clean(base).slice(0, 120).replace(/[-.]+$/, '') || 'file'
  // Only the letters/digits right after the dot: "photo.jpg?id=o" → "jpg" (was "jpg-id-o").
  const safeExt = (ext.match(/^[A-Za-z0-9]+/)?.[0] ?? '').toLowerCase().slice(0, 8)
  return safeExt ? `${safeBase}.${safeExt}` : safeBase
}

/** The storage plugin's signed-URL endpoint (browser uploads straight to Supabase). */
const SIGNED_URL_PATH = /^\/storage-s3-generate-signed-url(-\d+)?$/

/**
 * Plugin (add after s3Storage): cleans the file name before the storage plugin signs the upload.
 * The plugin then returns the cleaned name and the admin saves the file under it.
 */
export const safeUploadNamesPlugin = (config: Config): Config => ({
  ...config,
  endpoints: (config.endpoints ?? []).map((endpoint: Endpoint) => {
    if (!SIGNED_URL_PATH.test(endpoint.path) || String(endpoint.method).toLowerCase() !== 'post') return endpoint
    const original = endpoint.handler
    return {
      ...endpoint,
      handler: async (req: PayloadRequest) => {
        const read = req.json?.bind(req)
        if (read) {
          const body = (await read()) as Record<string, unknown>
          const cleaned = typeof body?.filename === 'string' ? { ...body, filename: storageSafeName(body.filename) } : body
          req.json = async () => cleaned
        }
        return original(req)
      },
    }
  }),
})
