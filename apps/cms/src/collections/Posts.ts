import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  CollectionConfig,
} from 'payload'
import { APIError, ValidationError } from 'payload'
import type { Field } from 'payload'

import {
  authenticatedField,
  canCreateContent,
  canDeleteOwnOrAll,
  canUpdateOwnOrAll,
  isAutomationOnly,
  publishedOrAuthenticated,
} from '../access'
import { auditAfterChange, auditAfterDelete } from './AuditLogs'
import { labelOf, missingMustHaves, MUST_HAVES_FROM } from '../admin/mustHaves'
import { articleAudioFields, articleExtrasField } from '../fields/articleExtras'
import { legacyHtmlFields } from '../fields/legacyHtml'
import { lexicalPlainText, summaryField } from '../fields/summary'
import { articleEditor } from '../fields/richText'
import { slug, toSlug } from '../fields/slug'
import { wpId } from '../fields/wordpress'
import { getWebsiteURL, notifyFrontend, paths } from '../utilities/revalidate'
import { htmlToText, lexicalToText, readingMinutes } from '../utilities/text'

/**
 * When a published article's URL slug changes, the old address keeps working: a 301 redirect from
 * /old-slug/ to /new-slug/ is added to Redirects (unless one already exists for that address).
 */
const redirectOldSlug: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const before = String(previousDoc?.slug || '')
  const after = String(doc?.slug || '')
  if (!before || !after || before === after || doc?._status !== 'published') return doc
  try {
    const from = `/${before}/`
    const found = await req.payload.find({ collection: 'redirects' as any, where: { from: { equals: from } }, limit: 1, depth: 0, overrideAccess: true, req })
    if (!found.docs.length) {
      await req.payload.create({ collection: 'redirects' as any, data: { from, to: { type: 'custom', url: `/${after}/` }, type: '301' } as any, overrideAccess: true, req })
    }
  } catch (err) {
    req.payload.logger.warn(`Could not add a redirect for the old slug ${before}: ${(err as Error).message}`)
  }
  return doc
}

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: unknown }).id : v)

/** A field that sits in the sidebar elsewhere, shown in the main column (inside a step tab) here. */
const inMain = (f: Field): Field => ('admin' in f && f.admin ? ({ ...f, admin: { ...f.admin, position: undefined } } as Field) : f)

/**
 * Blocks publishing until the must-haves are done (headline, summary, featured image, article text,
 * section; see admin/mustHaves.ts). Checked for every publish of articles created from MUST_HAVES_FROM
 * on, and for the first publish of older ones. Imports and API bots are not checked (bots only save
 * drafts anyway). Each missing item is marked on its field, like any other required field.
 */
const requireMustHaves: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  if (data?._status !== 'published') return data
  if (req.context?.fromImport || req.context?.skipMustHaves) return data
  if (!req.user || isAutomationOnly(req.user as never)) return data
  const created = String(originalDoc?.createdAt || new Date().toISOString())
  const firstPublish = originalDoc?._status !== 'published'
  if (!firstPublish && created < MUST_HAVES_FROM) return data
  const missing = missingMustHaves({ ...(originalDoc || {}), ...data })
  if (!missing.length) return data
  throw new ValidationError({
    collection: 'posts',
    errors: missing.map((key) => ({ path: key, message: `${labelOf(key)} is needed before publishing.` })),
  })
}

/**
 * The date picker saves a day with its time left at 12:00 a.m. where the editor is. Midnight in India is
 * still the previous afternoon in Toronto, where the website shows dates, so a story dated 9 Nov showed
 * "November 8" (Nov 2026). A publish date at exactly midnight in India or Toronto is therefore read as
 * that calendar day and saved as midday Toronto time, or the current time when that day is today.
 * Any other time an editor sets is kept exactly as chosen.
 */
const dayPicked = (value: string): string => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime()) || d.getUTCSeconds() || d.getUTCMilliseconds()) return value
  const partsIn = (tz: string, at: Date) =>
    Object.fromEntries(
      new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(at)
        .map((p) => [p.type, p.value]),
    ) as Record<string, string>
  const tz = ['Asia/Kolkata', 'America/Toronto'].find((z) => {
    const p = partsIn(z, d)
    return p.hour === '00' && p.minute === '00'
  })
  if (!tz) return value
  const p = partsIn(tz, d)
  const [y, m, day] = [Number(p.year), Number(p.month), Number(p.day)]
  // Midday in Toronto: 17:00 UTC in winter (EST), 16:00 UTC in summer (EDT).
  let noon = new Date(Date.UTC(y, m - 1, day, 17, 0, 0))
  if (partsIn('America/Toronto', noon).hour === '13') noon = new Date(Date.UTC(y, m - 1, day, 16, 0, 0))
  const now = new Date()
  const today = partsIn('America/Toronto', now)
  if (`${today.year}-${today.month}-${today.day}` === `${p.year}-${p.month}-${p.day}` && noon > now) return now.toISOString()
  return noon.toISOString()
}

/** Fills in defaults and derived values before every save. */
/** Share of the address's words that appear in the headline (0 to 1). */
const slugMatchesTitle = (slugValue: string, title: string): number => {
  const words = slugValue.split('-').filter((w) => w.length > 2)
  if (!words.length) return 1
  const inTitle = new Set(toSlug(title).split('-'))
  return words.filter((w) => inTitle.has(w)).length / words.length
}

/** `base`, or `base-2`, `base-3`… if another article already uses it. */
const freeSlug = async (req: Parameters<CollectionBeforeChangeHook>[0]['req'], base: string, id: unknown): Promise<string> => {
  for (let n = 1; n < 20; n++) {
    const candidate = n === 1 ? base : `${base.slice(0, 190)}-${n}`
    const taken = await req.payload.find({
      collection: 'posts',
      where: { and: [{ slug: { equals: candidate } }, ...(id != null ? [{ id: { not_equals: id } }] : [])] },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
      select: { slug: true },
    })
    if (!taken.docs.length) return candidate
  }
  return `${base.slice(0, 180)}-${Date.now()}`
}

const prepare: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  const user = req.user as { id: number | string; author?: unknown } | null

  // Bots can only save drafts for a person to review, unless explicitly allowed.
  if (isAutomationOnly(user as never) && process.env.AUTOMATION_CAN_PUBLISH !== 'true') {
    // ...and can't edit (and so silently unpublish) an article that is already live.
    if (operation === 'update' && originalDoc?._status === 'published') {
      throw new APIError('Automation accounts cannot change published articles.', 403, undefined, true)
    }
    data._status = 'draft'
  }

  if (operation === 'create') {
    if (user) data.createdBy = user.id
    // New articles get the logged-in person's byline by default.
    if ((!data.authors || data.authors.length === 0) && user?.author) {
      data.authors = [idOf(user.author)]
    }
  }

  // First time this article goes live (it has never been published before).
  const firstPublish =
    data._status === 'published' && originalDoc?._status !== 'published' && !originalDoc?.publishedAt && operation === 'update'

  // Web address: an article that was started for one story and then reused for another kept the first
  // story's address ("excelras-…" for a Harrison Staffing article). At first publish, an address that has
  // little in common with the headline is replaced by one made from the headline. Addresses that were
  // shortened or edited by hand still share most words with the headline and are kept. Published
  // articles never change address here.
  if (firstPublish && !req.context?.preserveSlug && !req.context?.fromImport) {
    const title = typeof data.title === 'string' ? data.title : String(originalDoc?.title ?? '')
    const current = String(data.slug ?? originalDoc?.slug ?? '')
    const fresh = toSlug(title)
    if (fresh && current && current !== fresh && slugMatchesTitle(current, title) < 0.5) {
      data.slug = await freeSlug(req, fresh, originalDoc?.id)
    }
  }

  // When the content was last really changed (each publish), for the sitemap's <lastmod>. Saving a draft
  // or a bulk update doesn't count, so Google sees honest dates.
  if (data._status === 'published' && !req.context?.fromImport) {
    data.contentUpdatedAt = new Date().toISOString()
  }

  // Set the publish date the first time an article goes live.
  if (data._status === 'published' && !data.publishedAt) {
    data.publishedAt = new Date().toISOString()
  }
  // A publish date picked in the CMS with its time left at midnight means "that day" (see dayPicked).
  if (!req.context?.fromImport && data.publishedAt && data.publishedAt !== originalDoc?.publishedAt) {
    data.publishedAt = dayPicked(data.publishedAt)
  }

  // Summary: the plain-text summary (excerpt) follows the Summary box whenever it is edited.
  // Tools that send only a plain excerpt (imports, automation) keep working: their excerpt is used and
  // an older Summary is cleared, so the editor shows the new text.
  const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
  if (data.summary !== undefined && !same(data.summary, originalDoc?.summary)) {
    data.excerpt = lexicalPlainText(data.summary)
  } else if (typeof data.excerpt === 'string' && data.excerpt !== (originalDoc?.excerpt ?? '') && originalDoc?.summary) {
    data.summary = null
  }

  // Primary category defaults to the first selected category.
  if (!data.primaryCategory && Array.isArray(data.categories) && data.categories.length > 0) {
    data.primaryCategory = idOf(data.categories[0])
  }

  // Once an editor edits an imported article in the rich-text editor, use that content.
  if (
    operation === 'update' &&
    !req.context?.fromImport &&
    originalDoc?.useLegacyHtml &&
    data.content !== undefined &&
    JSON.stringify(data.content) !== JSON.stringify(originalDoc.content)
  ) {
    data.useLegacyHtml = false
  }

  const useLegacy = data.useLegacyHtml ?? originalDoc?.useLegacyHtml
  const text = useLegacy
    ? htmlToText(data.legacyHtml ?? originalDoc?.legacyHtml)
    : lexicalToText(data.content ?? originalDoc?.content)
  if (text) data.readingTime = readingMinutes(text)

  return data
}

const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const wasPublished = previousDoc?._status === 'published'
  const isPublished = doc._status === 'published'
  if (!wasPublished && !isPublished) return doc // draft-only edits don't affect the website
  // Autosaves and "Save draft" on a published article only change the draft, not the live page.
  const q = (req.query || {}) as Record<string, unknown>
  if (!isPublished && (q.autosave === 'true' || q.draft === 'true')) return doc

  const pathList = new Set<string>()
  if (isPublished) pathList.add(paths.post(doc.slug)!)
  if (wasPublished && previousDoc?.slug !== doc.slug) pathList.add(paths.post(previousDoc.slug)!)
  if (wasPublished && !isPublished) pathList.add(paths.post(previousDoc.slug)!)
  pathList.add('/')

  await notifyFrontend(req, {
    collection: 'posts',
    event: 'change',
    id: doc.id,
    slug: doc.slug,
    paths: [...pathList].filter(Boolean),
    tags: ['posts', `post:${doc.slug}`],
  })
  return doc
}

const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await notifyFrontend(req, {
    collection: 'posts',
    event: 'delete',
    id: doc.id,
    slug: doc.slug,
    paths: [paths.post(doc.slug), '/'].filter(Boolean) as string[],
    tags: ['posts', `post:${doc.slug}`],
  })
  return doc
}

/**
 * Articles. Public URL: https://startupgrowth.ca/<slug>/ (same as WordPress today).
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Article', plural: 'Articles' },
  defaultSort: '-publishedAt',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'featuredImage', 'primaryCategory', 'authors', '_status', 'publishedAt'],
    listSearchableFields: ['title', 'slug', 'excerpt'],
    group: 'Publish',
    pagination: { defaultLimit: 25 },
    // Quick filters above the list (My drafts, Scheduled, News only…).
    components: { beforeListTable: ['/components/ArticleFilters#ArticleFilters'] },
  },
  // What a post looks like when it's referenced from another document (e.g. related posts).
  defaultPopulate: {
    title: true,
    slug: true,
    excerpt: true,
    featuredImage: true,
    publishedAt: true,
    primaryCategory: true,
  },
  access: {
    read: publishedOrAuthenticated,
    create: canCreateContent,
    update: canUpdateOwnOrAll,
    delete: canDeleteOwnOrAll,
    readVersions: ({ req }) => Boolean(req.user),
  },
  // One writing page ("Write") plus "Google & social" (the SEO plugin adds that tab; admin/layout.ts names
  // it). Publishing and placement sit in the right-hand column. Tabs, collapsibles and the sidebar are
  // presentation only: every field keeps its name, so the stored data and the API are as before.
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Write',
          fields: [
            {
              name: 'articleType',
              type: 'ui',
              admin: { components: { Field: '/components/ArticleType#ArticleType' } },
            },
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Headline',
              admin: { description: 'Shown everywhere the article appears. Aim for 70 characters or fewer.' },
            },
            summaryField(),
            {
              // Plain text of the Summary, filled automatically (Google, cards, search, newsletter).
              name: 'excerpt',
              type: 'textarea',
              label: 'Summary (plain text)',
              admin: { hidden: true },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Article text',
              editor: articleEditor,
            },
            ...legacyHtmlFields(),
            {
              type: 'collapsible',
              label: 'Extras (optional): Quick Read, audio, related articles, press release link',
              admin: { initCollapsed: true },
              fields: [
                { name: 'kicker', type: 'text', label: 'Label above the headline', admin: { description: 'Optional, e.g. "Budget 2026 · Explainer". Empty: the section name.' } },
                {
                  type: 'collapsible',
                  label: 'Podcast episode',
                  admin: { initCollapsed: true, description: 'Shown with the latest episode on the homepage. Empty: taken from the excerpt ("hosted by …", "Joining us is …").' },
                  fields: [
                    { type: 'row', fields: [{ name: 'guestName', type: 'text', label: 'Guest' }, { name: 'guestRole', type: 'text', label: 'Guest’s role and company' }] },
                    { name: 'hostName', type: 'text', label: 'Host' },
                  ],
                },
                { name: 'sources', type: 'textarea', label: 'Sources', admin: { description: 'Optional. Shown under the article.' } },
                {
                  name: 'sourceUrl',
                  type: 'text',
                  label: 'Original press release link',
                  validate: (v: unknown) =>
                    !v || (typeof v === 'string' && /^https?:\/\//i.test(v)) ? true : 'Must start with http:// or https://',
                  admin: { description: 'Optional. For news, the newswire.ca (or other) link it came from.' },
                },
                {
                  name: 'relatedPosts',
                  type: 'relationship',
                  relationTo: 'posts',
                  hasMany: true,
                  label: 'Related articles',
                  admin: { description: 'Optional. Leave empty and the website picks related articles for you.' },
                  filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
                },
                articleExtrasField(),
                ...articleAudioFields().map(inMain),
              ],
            },
          ],
        },
      ],
    },

    // ----- Right-hand column: publish, where it appears, image, details -----
    {
      // AI assist (demo): summary, one section and tags filled in from the article (components/AiAssist.tsx).
      name: 'aiAssist',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/components/AiAssist#AiAssist' } },
    },
    {
      // AI assist (demo): paste a document, a document link or a PDF link (components/DocImport.tsx).
      name: 'docImport',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/components/DocImport#DocImport' } },
    },
    {
      name: 'readyChecklist',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/components/ReadyChecklist#ReadyChecklist' } },
    },
    {
      name: 'viewOnWebsite',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: { path: '/components/ViewOnSite#ViewOnSite', clientProps: { siteURL: getWebsiteURL() } },
        },
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Featured image',
      admin: {
        position: 'sidebar',
        description: 'Landscape, at least 1200 × 675. Fill in its alt text and "Image courtesy" in the boxes below.',
      },
    },
    {
      // Alt text + Image courtesy of the picked featured image, edited here and saved onto the image itself.
      name: 'featuredImageDetails',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/components/FeaturedImageDetails#FeaturedImageDetails' } },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      index: true,
      label: 'Sections',
      admin: { position: 'sidebar', description: 'Pick at least one. News goes in Latest News (the Article / News switch does this for you).' },
    },
    {
      name: 'primaryCategory',
      type: 'relationship',
      relationTo: 'categories',
      index: true,
      label: 'Main section',
      admin: {
        position: 'sidebar',
        description: 'Shown on cards and in the breadcrumb. Leave empty to use the first section above.',
      },
      filterOptions: ({ data }) => {
        const ids = Array.isArray(data?.categories) ? data.categories.map(idOf).filter(Boolean) : []
        return ids.length ? { id: { in: ids } } : true
      },
    },
    {
      name: 'authors',
      type: 'relationship',
      relationTo: 'authors',
      hasMany: true,
      label: 'Written by',
      admin: { position: 'sidebar', description: 'Your own byline is added automatically on new articles.' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      index: true,
      admin: { position: 'sidebar', description: 'Optional.' },
    },
    { name: 'isFeatured', type: 'checkbox', label: 'Featured', index: true, admin: { position: 'sidebar', hidden: true } },
    { name: 'isEditorsPick', type: 'checkbox', label: "Editor's pick", index: true, admin: { position: 'sidebar', description: 'Shown first under Featured stories on the homepage.' } },
    { name: 'isSponsored', type: 'checkbox', label: 'Sponsored (paid partner content)', admin: { position: 'sidebar' } },
    slug(),
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Set automatically when first published. The website shows this date in Toronto time; a date picked without a time counts as that day. To schedule, use "Schedule Publish".',
      },
    },
    {
      // Last real change (set on each publish). Used for the sitemap's <lastmod>.
      name: 'contentUpdatedAt',
      type: 'date',
      admin: { hidden: true },
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Minutes (calculated).' },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
      // Hidden from the public API and can't be changed after creation.
      access: { read: authenticatedField, update: () => false },
    },
    wpId(),
  ],
  hooks: {
    beforeChange: [prepare, requireMustHaves],
    afterChange: [redirectOldSlug, revalidateAfterChange, auditAfterChange],
    afterDelete: [revalidateAfterDelete, auditAfterDelete],
  },
  versions: {
    drafts: {
      autosave: { interval: 2000 },
      schedulePublish: true,
    },
    maxPerDoc: 25,
  },
}
