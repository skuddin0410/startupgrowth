import { CopyObjectCommand, S3Client } from '@aws-sdk/client-s3'
import type { CollectionAfterChangeHook } from 'payload'

/**
 * Browsers may keep media files for a year: every upload gets its own filename (a replaced file is
 * renamed), so a cached copy can never be out of date. Uploads go straight from the browser to
 * Supabase with a signed URL, which can't carry this header, so it is set right after the upload by
 * copying each file onto itself with the new header (fast, server-side, nothing re-downloaded).
 */
export const LONG_CACHE = 'public, max-age=31536000, immutable'

let client: S3Client | null = null
const s3 = () =>
  (client ||= new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION || 'ca-central-1',
    forcePathStyle: true,
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID || '', secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '' },
  }))

type Sized = { filename?: string | null; mimeType?: string | null }

export const longCacheAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const bucket = process.env.S3_BUCKET
  if (!bucket || !doc?.filename) return doc
  if (previousDoc?.filename === doc.filename) return doc // no new file in this save
  const prefix = doc.prefix ? `${String(doc.prefix).replace(/\/$/, '')}/` : ''
  const files: Sized[] = [{ filename: doc.filename, mimeType: doc.mimeType }, ...Object.values((doc.sizes || {}) as Record<string, Sized>)]
  await Promise.all(
    files
      .filter((f) => f?.filename)
      .map(async (f) => {
        const key = prefix + f.filename
        try {
          await s3().send(
            new CopyObjectCommand({
              Bucket: bucket,
              Key: key,
              CopySource: `${bucket}/${key.split('/').map(encodeURIComponent).join('/')}`,
              MetadataDirective: 'REPLACE',
              CacheControl: LONG_CACHE,
              ContentType: f.mimeType || undefined,
            }),
          )
        } catch (err) {
          req.payload.logger.warn(`long cache not set on ${key}: ${(err as Error).message}`)
        }
      }),
  )
  return doc
}
