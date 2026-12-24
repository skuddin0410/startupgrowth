/**
 * What an article needs before it can be published. One list, used in three places:
 *   - the "Ready to publish?" checklist in the article editor (components/ReadyChecklist.tsx),
 *   - the server check that blocks publishing until they are done (collections/Posts.ts),
 *   - the Today screen (drafts that still miss something).
 * Pure functions only (no server imports), so the browser can use them too.
 */

export type MustHave = { key: string; label: string; where: string }

export const MUST_HAVES: MustHave[] = [
  { key: 'title', label: 'Headline', where: 'top of the page' },
  { key: 'excerpt', label: 'Summary', where: 'under the headline' },
  { key: 'featuredImage', label: 'Featured image', where: 'right column' },
  { key: 'content', label: 'Article text', where: 'main page' },
  { key: 'categories', label: 'Section (category)', where: 'right column' },
]

/** True when a Lexical rich-text value has any visible text. */
export const lexicalHasText = (value: unknown): boolean => {
  const walk = (node: any): boolean => {
    if (!node || typeof node !== 'object') return false
    if (typeof node.text === 'string' && node.text.trim()) return true
    if (node.type === 'upload' || node.type === 'block' || node.type === 'relationship') return true
    return Array.isArray(node.children) && node.children.some(walk)
  }
  return walk((value as any)?.root)
}

const filled = (v: unknown) => (typeof v === 'string' ? v.trim().length > 0 : v !== null && v !== undefined && v !== '')

/** Keys from MUST_HAVES that this article (form data or saved document) is missing. */
export const missingMustHaves = (doc: Record<string, any> | null | undefined): string[] => {
  const d = doc || {}
  const missing: string[] = []
  if (!filled(d.title)) missing.push('title')
  // The Summary box (rich text) or, for older articles and imports, the plain summary.
  if (!filled(d.excerpt) && !lexicalHasText(d.summary)) missing.push('excerpt')
  if (!filled(d.featuredImage)) missing.push('featuredImage')
  const legacy = d.useLegacyHtml && filled(d.legacyHtml)
  if (!legacy && !lexicalHasText(d.content)) missing.push('content')
  const cats = Array.isArray(d.categories) ? d.categories.filter(Boolean) : []
  if (!cats.length && !filled(d.primaryCategory)) missing.push('categories')
  return missing
}

export const labelOf = (key: string) => MUST_HAVES.find((m) => m.key === key)?.label || key

/**
 * Articles created from this date on are checked every time they are published. Older articles
 * (the WordPress archive) are checked only when they go live for the first time, so fixing a typo in
 * an old article never gets blocked by something the archive never had.
 */
export const MUST_HAVES_FROM = '2026-11-08T00:00:00.000Z'
