/**
 * GET /api/site/*  — the website's data, in the shapes of packages/shared/src/site.ts.
 *
 * Security: every query runs WITHOUT a user (`overrideAccess: false`, no `req`), so only what the
 * public may read comes back — published documents only, never drafts, users, submissions or
 * audit logs. Responses only contain the fields the mappers copy, so createdBy, wpId etc.
 * never leave the CMS.
 */
import { sql } from '@payloadcms/db-postgres'
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'

import type { AboutData, AuthorCard, AuthorsData, Card, ChromeData, ContactData, Episode, HomeData, Issue, Link, ListData, ListKind, PageData, PatronData, Person, PodcastData, PostData, Province, ProvinceCard, ProvinceData, ProvincesData, Resolved, SitemapEntry, TeamData, ToolsData, TopicsData } from '@startupgrowth/shared'
import { lexicalToHtml } from '@startupgrowth/shared'
import { readerIssue, readerIssues, readerLibrary, readerLink, readerMonth, readerSlug, type ReaderIssue } from '../utilities/reader'
import { getServerURL, getSiteURL } from '../utilities/revalidate'
import { sanitizeHtml } from '../utilities/sanitizeHtml'
import { authorsOf, card, clip, episodePeople, img, leadFor, obj, rows, seoFor, str, texts, type Doc, type SectionInfo } from './common'
import { optimizeArticleImages } from './postImages'

const PUBLIC = { overrideAccess: false as const, draft: false as const }
const PER_PAGE = 12
/** Fresh for a minute; the CDN keeps serving (and refreshes in the background) for up to a day. */
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const POST_CACHE = 'public, s-maxage=20, stale-while-revalidate=20'

const CARD_SELECT = { title: true, slug: true, excerpt: true, featuredImage: true, publishedAt: true, primaryCategory: true, categories: true, authors: true, readingTime: true, kicker: true } as const

const published: Where = { _status: { equals: 'published' } }
const and = (...w: (Where | undefined)[]): Where => ({ and: w.filter(Boolean) as Where[] })

const json = (data: unknown, status = 200, cache = CACHE) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? cache : 'public, s-maxage=30', 'Access-Control-Allow-Origin': '*' } })
const notFound = (what: string) => json({ error: `${what} not found` }, 404)

const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()
const slugParam = (req: PayloadRequest) => {
  const s = param(req, 'slug').toLowerCase()
  return /^[a-z0-9%][a-z0-9%_.-]{0,250}$/.test(s) ? s : ''
}
const pageParam = (req: PayloadRequest) => Math.min(1000, Math.max(1, Number(param(req, 'page')) || 1))
const ctx = () => ({ base: getServerURL(), site: getSiteURL() })

async function findOne(payload: Payload, collection: any, where: Where, depth = 1): Promise<Doc | null> {
  const r = await payload.find({ collection, where, limit: 1, depth, pagination: false, ...PUBLIC })
  return (r.docs[0] as Doc) ?? null
}
const findAll = async (payload: Payload, collection: any, opts: { where?: Where; sort?: string; depth?: number; select?: any } = {}): Promise<Doc[]> =>
  (await payload.find({ collection, limit: 5000, pagination: false, depth: 0, ...opts, ...PUBLIC })).docs as Doc[]
const global = (payload: Payload, slug: any, depth = 1) => payload.findGlobal({ slug, depth, ...PUBLIC }) as Promise<Doc>
const idOf = (v: unknown) => (obj(v) ? obj(v)!.id : v)
const idsOf = (v: unknown) => rows(v).map(idOf).filter((x) => x !== null && x !== undefined && x !== '')

/** Remembers a value for some seconds (per server). A failed load is not remembered. */
function remember<T>(seconds: number, load: (p: Payload) => Promise<T>): (p: Payload) => Promise<T> {
  let kept: { at: number; value: Promise<T> } | null = null
  return (p) => {
    if (kept && Date.now() - kept.at < seconds * 1000) return kept.value
    const value = load(p)
    const mine = { at: Date.now(), value }
    kept = mine
    value.catch(() => {
      if (kept === mine) kept = null
    })
    return value
  }
}
type Section = SectionInfo & { id: string; intro: string }
const allSections = remember(15, async (p): Promise<Section[]> =>
  (await findAll(p, 'sections', { sort: 'order' })).map((s) => ({ id: String(s.id), key: str(s.slug), label: str(s.title), intro: str(s.intro), categories: idsOf(s.categories).map(String) })),
)
/** Which categories, tags and authors every published article has: for the counts beside the lists. */
const postIndex = remember(15, async (p) =>
  (await findAll(p, 'posts', { where: published, sort: '-publishedAt', select: { categories: true, tags: true, authors: true, slug: true, title: true, publishedAt: true } })).map((d) => ({
    slug: str(d.slug),
    title: str(d.title),
    iso: str(d.publishedAt),
    cats: idsOf(d.categories).map(String),
    tags: idsOf(d.tags).map(String),
    authors: idsOf(d.authors).map(String),
  })),
)

const postsPage = (payload: Payload, where: Where | undefined, limit: number, page = 1) =>
  payload.find({ collection: 'posts', where: and(published, where), sort: ['-publishedAt', '-id'], limit, page, depth: 1, select: CARD_SELECT, ...PUBLIC })
const cards = async (payload: Payload, where: Where | undefined, limit: number): Promise<Card[]> => {
  const [r, sections] = await Promise.all([postsPage(payload, where, limit), allSections(payload)])
  return (r.docs as Doc[]).map((d) => card(d, ctx().base, sections))
}
const inCats = (ids: unknown[]): Where => ({ categories: { in: ids.length ? ids : [0] } }) as Where
const notIn = (ids: unknown[]): Where | undefined => (ids.length ? ({ id: { not_in: ids } } as Where) : undefined)
/** Hand-picked articles, in the picked order. */
async function picked(payload: Payload, ids: unknown[]): Promise<Card[]> {
  if (!ids.length) return []
  const list = await cards(payload, { id: { in: ids } } as Where, ids.length)
  return ids.map((id) => list.find((c) => String(c.id) === String(id))).filter((c): c is Card => Boolean(c))
}

const handler =
  (fn: (req: PayloadRequest) => Promise<Response>) =>
  async (req: PayloadRequest): Promise<Response> => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`site api ${req.url}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
    }
  }
const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({ path: `/site/${name}`, method: 'get', handler: handler(fn) })

const linksOf = (v: unknown): Link[] => rows<Doc>(v).map((l) => ({ label: str(l.label), href: str(l.href) }))
const buttonOf = (v: unknown): Link | null => (str(obj(v)?.label) && str(obj(v)?.href) ? { label: str(obj(v)!.label), href: str(obj(v)!.href) } : null)
const titleTexts = (v: unknown) => rows<Doc>(v).map((x) => ({ title: str(x.title), text: str(x.text) }))

/** Pictures stored by the CMS itself (local development) get its full address. */
const absolute = (u: string) => (u.startsWith('/') ? `${getServerURL()}${u}` : u)
const localMedia = (html: string) => html.replace(/ src="\/api\/media\//g, ` src="${getServerURL()}/api/media/`)
/** Article or page text as HTML. */
const bodyHtml = (p: Doc) => localMedia(p.useLegacyHtml && p.legacyHtml ? str(p.legacyHtml) : lexicalToHtml(p.content) || str(p.legacyHtml))

const paras = (v: unknown) =>
  str(v)
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)

const issueOf = (i: ReaderIssue): Issue => ({ url: readerLink(i.slug), month: readerMonth(i), cover: str(i.cover_url), title: str(i.cover_story_title || i.title) })
/** The newest issues on read.canadiansme.ca, remembered for 5 minutes; the last good answer is kept while the reader can't be reached. */
let issuesKept: { at: number; list: Issue[] } | null = null
async function recentIssues(): Promise<Issue[]> {
  if (issuesKept && Date.now() - issuesKept.at < 5 * 60_000) return issuesKept.list
  const list = await readerIssues(4).then((l) => l.map(issueOf)).catch(() => null)
  // After a failure, wait a minute before asking again.
  issuesKept = list ? { at: Date.now(), list } : { at: Date.now() - 4 * 60_000, list: issuesKept?.list || [] }
  return issuesKept.list
}
/** The issue to show as "latest": the pinned link, else the newest one. */
async function latestIssue(settings: Doc): Promise<Issue> {
  const pinned = str(settings.issueUrl)
  const slug = readerSlug(pinned)
  if (pinned && !slug) return { url: pinned, month: '', cover: '', title: '' }
  const i = slug ? await readerIssue(slug).catch(() => null) : null
  if (i) return issueOf(i)
  if (slug) return { url: readerLink(slug), month: '', cover: '', title: '' }
  return (await recentIssues())[0] || { url: readerLibrary(), month: '', cover: '', title: '' }
}

const provinceCard = (d: Doc, base: string): ProvinceCard => ({
  slug: str(d.slug),
  code: str(d.code),
  name: str(d.name),
  region: str(d.region),
  tagline: str(d.tagline),
  icon: img(d.icon, base),
  photo: img(d.photo, base, 'large'),
  facts: rows<Doc>(d.facts).map((f) => ({ label: str(f.label), value: str(f.value), note: str(f.note) })),
})
const provinceCards = async (p: Payload) =>
  (await findAll(p, 'provinces', { sort: 'order', depth: 1, select: { slug: true, code: true, name: true, region: true, tagline: true, icon: true, photo: true, facts: true } })).map((d) => provinceCard(d, ctx().base))

/** The newest episode, with guest, host and player. Names not filled in are read from the excerpt the team always writes the same way. */
async function latestEpisode(p: Payload, category: unknown, sections: Section[]): Promise<Episode | null> {
  if (!category) return null
  const r = await p.find({ collection: 'posts', where: and(published, inCats([category])), sort: ['-publishedAt', '-id'], limit: 1, depth: 1, ...PUBLIC })
  const d = r.docs[0] as Doc | undefined
  if (!d) return null
  const said = episodePeople(str(d.excerpt))
  const src = bodyHtml(d).match(/<iframe[^>]*?\ssrc="(https:\/\/[^"]+)"/i)?.[1] || ''
  const guest = str(d.guestName)
  return { ...card(d, ctx().base, sections), guest: guest || said.guest, guestRole: str(d.guestRole) || (guest ? '' : said.role), host: str(d.hostName) || said.host, player: src.replace(/&amp;/g, '&') }
}

/** Authors with at least one article, most stories first. */
async function authorCards(p: Payload): Promise<AuthorCard[]> {
  const [people, index] = await Promise.all([findAll(p, 'authors', { depth: 1 }), postIndex(p)])
  return people
    .map((a) => {
      const own = index.filter((x) => x.authors.includes(String(a.id)))
      return { name: str(a.name), slug: str(a.slug), role: str(a.jobTitle), count: own.length, photo: img(a.avatar, ctx().base, 'thumbnail'), latest: own[0] ? { title: own[0].title, path: `/${own[0].slug}/`, iso: own[0].iso } : null }
    })
    .filter((a) => a.slug && a.count)
    .sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))
}
const personOf = (d: Doc | undefined, authors: AuthorCard[]): Person => {
  const a = authors.find((x) => x.name.toLowerCase() === str(d?.name).toLowerCase())
  return { name: str(d?.name), role: str(d?.role), bio: str(d?.bio), email: str(d?.email), phone: str(d?.phone), photo: img(d?.photo, ctx().base, 'card'), author: a ? { slug: a.slug, count: a.count } : null }
}
const seo = (title: string, description: string, path: string, extra: { meta?: Doc | null; image?: string } = {}) => seoFor({ title, description, path, site: ctx().site, ...extra })

/**
 * Search inside articles (title, summary and full text). Words match by stem and as prefixes.
 * Returns post ids, best first.
 */
async function search(payload: Payload, q: string): Promise<number[]> {
  const terms = q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((t) => t.length > 1)
    .slice(0, 8)
  if (!terms.length) return []
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }).drizzle
  const tsq = terms.map((t) => (t.length <= 2 ? t : `${t}:*`)).join(' & ')
  const r = await db.execute(sql`
    select p.id
    from posts p, to_tsquery('english', ${tsq}) x(q)
    where p._status = 'published' and sg_post_tsv(p.title::text, p.excerpt::text, p.legacy_html::text, p.content) @@ x.q
    order by ts_rank(setweight(to_tsvector('english', coalesce(p.title, '')), 'A') || setweight(to_tsvector('english', coalesce(p.excerpt, '')), 'B'), x.q) desc, p.published_at desc nulls last
    limit 200`)
  return r.rows.map((x) => Number(x.id))
}


export const siteEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const p = req.payload
    const { base } = ctx()
    const [nav, s, legal] = await Promise.all([
      global(p, 'navigation', 0),
      global(p, 'site-settings', 1),
      findAll(p, 'pages', { where: and(published, { slug: { in: ['privacy', 'terms'] } }), select: { slug: true, title: true } }),
    ])
    const social = obj(s.social) || {}
    const data: ChromeData = {
      siteName: str(s.siteName) || 'Startup Growth Magazine',
      tagline: str(s.tagline),
      email: str(s.email),
      menu: linksOf(nav.items),
      footerText: str(nav.footerText),
      footer: rows<Doc>(nav.footer).map((c) => ({ title: str(c.title), links: linksOf(c.links) })),
      legal: str(nav.legal),
      social: { linkedin: str(social.linkedin), instagram: str(social.instagram), facebook: str(social.facebook), x: str(social.x), youtube: str(social.youtube) },
      alert: s.alertOn && str(s.alertText) ? { label: str(s.alertLabel), text: str(s.alertText), cta: str(s.alertCta), href: str(s.alertHref) || '/tools/deadlines/', until: str(s.alertUntil) } : null,
      newsletter: { kicker: str(s.newsletterKicker), title: str(s.newsletterTitle), text: str(s.newsletterText), note: str(s.newsletterNote) },
      shareStoryUrl: str(s.shareStoryUrl) || '/contact-us/',
      guestUrl: str(s.guestUrl) || '/contact-us/',
      partners: { title: str(s.partnersTitle), items: rows<Doc>(s.partners).map((x) => ({ name: str(x.name), note: str(x.note), url: str(x.url), logo: img(x.logo, base, 'card'), logoDark: img(x.logoDark, base, 'card') })) },
      legalLinks: (['privacy', 'terms'] as const).flatMap((slug) => legal.filter((d) => d.slug === slug).map((d) => ({ label: str(d.title), href: `/${slug}/` }))),
      storyBanner: img(s.storyBanner, base),
      issue: await latestIssue(s),
    }
    return json(data)
  }),

  ep('home', async (req) => {
    const p = req.payload
    const { base } = ctx()
    const [h, s, pod, sections] = await Promise.all([global(p, 'homepage', 1), global(p, 'site-settings', 0), global(p, 'podcast-page', 0), allSections(p)])
    // Each story shows once: top stories first, then the episode, then the interviews.
    const top = await picked(p, idsOf(h.featured).slice(0, 3))
    const stories = [...top, ...(top.length < 3 ? await cards(p, notIn(top.map((c) => c.id)), 3 - top.length) : [])]
    const podcast = await latestEpisode(p, idOf(pod.category), sections)
    const talk = sections.find((x) => x.id === String(idOf(h.interviewsSection)))
    const used = [...stories.map((c) => c.id), ...(podcast ? [podcast.id] : [])]
    const interviews = talk ? await cards(p, and(notIn(used), inCats(talk.categories)), 2) : []
    const issue = await latestIssue(s)
    const first = rows<Doc>(h.slides)[0]
    const data: HomeData = {
      seo: seo(str(s.homeTitle) || str(s.siteName), str(s.homeDescription), '/', { image: stories[0]?.large?.src }),
      hero: first
        ? {
            eyebrow: texts(first.eyebrow),
            headline: str(first.title),
            accent: str(first.accent),
            text: str(first.text),
            primary: buttonOf(first.primary),
            secondary: buttonOf(first.secondary),
            cover: first.useLatestCover && issue.cover ? { src: issue.cover, alt: `Startup Growth Magazine cover${issue.month ? `, ${issue.month}` : ''}` } : img(first.cover, base, 'large'),
            background: img(first.background, base, 'xlarge'),
            theme: str(first.theme) || 'red',
          }
        : null,
      stories,
      podcast,
      tools: { title: str(h.toolsTitle), text: str(h.toolsText) },
      visible: { title: str(h.visibleTitle), text: str(h.visibleText), items: titleTexts(h.visibleItems) },
      interviews: { title: str(h.interviewsTitle), href: talk ? `/section/${talk.key}/` : '/latest/', posts: interviews },
    }
    return json(data)
  }),

  ep('topics', async (req) => {
    const p = req.payload
    const [h, sections, index] = await Promise.all([global(p, 'homepage', 0), allSections(p), postIndex(p)])
    const listed = idsOf(h.explore).map((id) => sections.find((x) => x.id === String(id))).filter((x): x is Section => Boolean(x))
    const items = await Promise.all(
      listed.map(async (x) => ({
        key: x.key,
        label: x.label,
        intro: x.intro,
        count: index.filter((d) => d.cats.some((c) => x.categories.includes(c))).length,
        latest: (await cards(p, inCats(x.categories), 1))[0] || null,
      })),
    )
    const data: TopicsData = {
      seo: seo('Topics', 'Startup Growth stories by topic: funding, startups, scaleups, founders, interviews, AI and tech, awards and podcast.', '/topics/'),
      title: str(h.exploreTitle),
      intro: str(h.exploreText),
      items: items.filter((x) => x.count),
    }
    return json(data)
  }),

  ep('patron', async (req) => {
    const d = await global(req.payload, 'patron-page', 0)
    const data: PatronData = {
      seo: seo('Become a Patron', str(d.intro), '/become-a-patron/'),
      headline: str(d.headline),
      intro: str(d.intro),
      stats: rows<Doc>(d.stats).map((x) => ({ value: str(x.value), label: str(x.label) })),
      programTitle: str(d.programTitle),
      program: paras(d.programText),
      benefits: titleTexts(d.benefits),
      mediaKitUrl: str(d.mediaKitUrl),
      contact: { name: str(d.contactName), role: str(d.contactRole), email: str(d.contactEmail), phone: str(d.contactPhone) },
    }
    return json(data)
  }),

  ep('post', async (req) => {
    const slug = slugParam(req)
    if (!slug) return notFound('Post')
    const p = req.payload
    const { base } = ctx()
    const d = await findOne(p, 'posts', and(published, { slug: { equals: slug } }), 2)
    if (!d) return notFound('Post')
    const sections = await allSections(p)
    const c = card(d, base, sections)
    const chosen = await picked(p, idsOf(d.relatedPosts).slice(0, 4))
    const related = [...chosen]
    const seen = () => [d.id, ...related.map((x) => x.id)]
    const own = sections.find((x) => x.key === c.section?.key)
    if (related.length < 4 && own) related.push(...(await cards(p, and(notIn(seen()), inCats(own.categories)), 12)).filter((x) => x.section?.key === own.key).slice(0, 4 - related.length))
    if (related.length < 4) related.push(...(await cards(p, notIn(seen()), 4 - related.length)))
    const media = obj(d.featuredImage)
    const author = authorsOf(d)[0]
    const html = await optimizeArticleImages(sanitizeHtml(bodyHtml(d)), p, absolute)
    const quick = obj(obj(d.extras)?.quickRead)
    const data: PostData = {
      seo: seo(c.title, c.excerpt, c.path, { meta: obj(d.meta), image: img(media, base, 'og')?.src }),
      post: {
        ...c,
        large: img(media, base, 'large'),
        html,
        modifiedIso: str(d.contentUpdatedAt || d.updatedAt),
        lead: leadFor(c.excerpt, html),
        // AI-written points only show once the newsroom has ticked "Reviewed".
        keyPoints: quick?.reviewed ? texts(quick.points) : [],
        sources: str(d.sources),
        caption: str(media?.credit || media?.caption),
        tags: [
          ...rows<Doc>(d.tags).map(obj).filter((t): t is Doc => Boolean(t?.slug)).map((t) => ({ name: str(t.title), href: `/tag/${str(t.slug)}/` })),
          ...rows<Doc>(d.categories).map(obj).filter((t): t is Doc => Boolean(t?.slug) && t?.slug !== 'uncategorized').map((t) => ({ name: str(t.title), href: `/category/${str(t.path) || str(t.slug)}/` })),
        ],
        authorBio: str(author?.bio),
        authorPhoto: img(author?.avatar, base, 'thumbnail'),
      },
      related,
      recent: await cards(p, notIn([d.id]), 4),
    }
    return json(data, 200, POST_CACHE)
  }),

  /** ?kind=section|category|tag|author|latest|search &slug= &q= &page= */
  ep('list', async (req) => {
    const p = req.payload
    const { base } = ctx()
    const kind = param(req, 'kind') as ListKind
    const page = pageParam(req)
    const slug = slugParam(req)
    const [sections, index] = await Promise.all([allSections(p), postIndex(p)])
    const count = (ids: string[]) => index.filter((d) => d.cats.some((c) => ids.includes(c))).length
    if (kind === 'search') {
      const q = param(req, 'q').slice(0, 120)
      const ids = q ? await search(p, q) : []
      const data: ListData = {
        seo: { ...seo('Search', '', '/search/'), noIndex: true },
        kind,
        title: q,
        intro: '',
        posts: await picked(p, ids.slice((page - 1) * PER_PAGE, page * PER_PAGE)),
        page,
        totalPages: Math.max(1, Math.ceil(ids.length / PER_PAGE)),
        total: ids.length,
        basePath: '/search/',
        side: { all: index.length, sections: [], categories: [] },
      }
      return json(data, 200, 'public, s-maxage=60')
    }
    let where: Where | undefined
    let title = ''
    let intro = ''
    let basePath = ''
    let meta: Doc | null = null
    const allCats = await findAll(p, 'categories', { select: { title: true, slug: true, path: true } })
    const pathOf = (c: Doc) => str(c.path) || str(c.slug)
    if (kind === 'section') {
      const s = sections.find((x) => x.key === slug)
      if (!s) return notFound('Section')
      where = inCats(s.categories)
      title = s.label
      intro = s.intro
      basePath = `/section/${s.key}/`
    } else if (kind === 'category' || kind === 'tag') {
      const t = slug ? await findOne(p, kind === 'category' ? 'categories' : 'tags', { slug: { equals: slug } }, 0) : null
      if (!t) return notFound(kind)
      // Like WordPress, a category page also lists the articles of its sub-categories.
      const ids = kind === 'category' ? [t.id, ...allCats.filter((c) => pathOf(c).startsWith(`${pathOf(t)}/`)).map((c) => c.id)] : [t.id]
      where = { [kind === 'category' ? 'categories' : 'tags']: { in: ids } } as Where
      title = str(t.title)
      intro = str(t.description)
      basePath = kind === 'category' ? `/category/${pathOf(t)}/` : `/tag/${slug}/`
      meta = obj(t.meta)
    } else if (kind === 'author') {
      const a = slug ? await findOne(p, 'authors', { slug: { equals: slug } }, 0) : null
      if (!a) return notFound('Author')
      where = { authors: { in: [a.id] } } as Where
      title = str(a.name)
      intro = str(a.bio) || `Stories by ${title} for Startup Growth Magazine.`
      basePath = `/author/${slug}/`
    } else if (kind === 'latest') {
      title = 'All stories'
      intro = 'Every story from Startup Growth Magazine, newest first.'
      basePath = '/latest/'
    } else return notFound('List')
    const r = await postsPage(p, where, PER_PAGE, page)
    if (page > 1 && !r.docs.length) return notFound('Page')
    const total = r.totalDocs || 0
    const kw = { author: `${title}, author at Startup Growth`, latest: 'Latest Canadian startup news', section: `${title} news for Canadian startups`, tag: `${title}: stories for Canadian founders`, category: `${title}: Canadian startup articles` }[kind]
    const description = `${intro ? clip(intro, 110) : `${title} for Canadian founders, startups and scaleups.`} Read ${total} ${total === 1 ? 'story' : 'stories'} from Startup Growth Magazine, Canada’s startup and scale-up magazine.`
    const data: ListData = {
      seo: {
        ...seo(`${kw}${page > 1 ? ` (page ${page})` : ''} | Startup Growth`, description, page > 1 ? `${basePath}page/${page}/` : basePath, { meta }),
        ...(total ? {} : { noIndex: true }),
      },
      kind,
      title,
      intro,
      posts: (r.docs as Doc[]).map((d) => card(d, base, sections)),
      page,
      totalPages: r.totalPages || 1,
      total,
      basePath,
      side: {
        all: index.length,
        sections: sections.map((s) => ({ href: `/section/${s.key}/`, name: s.label, count: count(s.categories) })).filter((x) => x.count),
        categories: allCats
          .filter((c) => c.slug !== 'uncategorized')
          .map((c) => ({ href: `/category/${pathOf(c)}/`, name: str(c.title), count: count([String(c.id)]) }))
          .filter((x) => x.count >= 3)
          .sort((a, b) => a.name.localeCompare(b.name)),
      },
    }
    return json(data)
  }),

  ep('page', async (req) => {
    const slug = slugParam(req)
    const d = slug ? await findOne(req.payload, 'pages', and(published, { slug: { equals: slug } }), 2) : null
    if (!d) return notFound('Page')
    const html = await optimizeArticleImages(sanitizeHtml(bodyHtml(d)), req.payload, absolute)
    const data: PageData = {
      seo: seo(str(d.title), str(d.intro), `/${slug}/`, { meta: obj(d.meta), image: img(d.featuredImage, ctx().base, 'og')?.src }),
      page: { slug, title: str(d.title), intro: str(d.intro), html },
    }
    return json(data)
  }),

  ep('about', async (req) => {
    const { base } = ctx()
    const [a, authors] = await Promise.all([global(req.payload, 'about-page', 1), authorCards(req.payload)])
    const data: AboutData = {
      seo: seo('About us', str(a.intro), '/about-us/'),
      headline: str(a.headline),
      intro: str(a.intro),
      channels: texts(a.channels),
      what: { heading: str(a.whatHeading), paragraphs: paras(a.whatText), img: img(a.whatImage, base, 'large') },
      audience: { heading: str(a.audienceHeading), items: titleTexts(a.audience) },
      why: { heading: str(a.whyHeading), quote: str(a.whyQuote), paragraphs: paras(a.whyText) },
      offer: { heading: str(a.offerHeading), items: titleTexts(a.offer) },
      letter: { heading: str(a.letterHeading), paragraphs: paras(a.letterText), signoff: str(a.letterSignoff), name: str(a.letterName), role: str(a.letterRole), img: img(a.letterImage, base, 'card') },
      team: rows<Doc>(a.team).map((m) => personOf(m, authors)),
    }
    return json(data)
  }),

  ep('team', async (req) => {
    const [t, authors] = await Promise.all([global(req.payload, 'team-page', 1), authorCards(req.payload)])
    const leader = personOf(rows<Doc>(t.leader)[0], authors)
    const members = rows<Doc>(t.members).map((m) => personOf(m, authors))
    const names = [leader, ...members].map((m) => m.name.toLowerCase())
    const data: TeamData = {
      seo: seo('Our team', 'Meet the team behind Startup Growth Magazine, Canada’s premier startup and scale-up magazine: editors, writers and the people behind our podcast and awards.', '/our-team/'),
      intro: str(t.intro),
      leader,
      members,
      routes: rows<Doc>(t.routes).map((r) => ({ kicker: str(r.kicker), title: str(r.title), text: str(r.text), email: str(r.email) })),
      events: rows<Doc>(t.events).map((e) => ({ kicker: str(e.kicker), where: str(e.where), name: str(e.name), text: str(e.text), url: str(e.url), label: str(e.linkLabel) || 'Find out more' })),
      contributors: authors.filter((a) => a.slug !== 'editorial-team' && !names.includes(a.name.toLowerCase())).slice(0, 8),
    }
    return json(data)
  }),

  ep('contact', async (req) => {
    const c = await global(req.payload, 'contact-page', 0)
    const data: ContactData = {
      seo: seo('Contact us', 'Contact Startup Growth Magazine: advertising, story pitches, podcast guests and general enquiries.', '/contact-us/'),
      intro: str(c.intro),
      rows: rows<Doc>(c.rows).map((r) => ({ label: str(r.label), email: str(r.email) })),
      phones: texts(c.phones),
      office: str(c.office).split('\n').map((x) => x.trim()).filter(Boolean),
      filloutId: str(c.filloutId),
      filloutDomain: str(c.filloutDomain),
    }
    return json(data)
  }),

  ep('authors', async (req) => {
    const [people, index] = await Promise.all([authorCards(req.payload), postIndex(req.payload)])
    const data: AuthorsData = {
      seo: seo('Our authors', 'Meet the editors, reporters, founders and experts who write about Canadian startups, funding and growth for Startup Growth Magazine.', '/our-authors/'),
      people: people.filter((a) => a.slug !== 'editorial-team'),
      total: index.length,
    }
    return json(data)
  }),

  ep('podcast', async (req) => {
    const p = req.payload
    const [d, s] = await Promise.all([global(p, 'podcast-page', 1), global(p, 'site-settings', 0)])
    const data: PodcastData = {
      seo: seo('Startup Growth Podcast', 'Conversations with Canadian founders, investors and ecosystem leaders who are building and scaling companies.', '/podcast/'),
      headline: str(d.headline),
      intro: str(d.intro),
      img: img(d.image, ctx().base, 'large'),
      youtube: str(obj(s.social)?.youtube),
      videos: rows<Doc>(d.videos).map((v) => ({ id: str(v.youtubeId), title: str(v.title) })),
      episodes: idOf(d.category) ? await cards(p, inCats([idOf(d.category)]), 60) : [],
    }
    return json(data)
  }),

  ep('provinces', async (req) => {
    const items = await provinceCards(req.payload)
    // "Of 1,079,188 nationally": the national total in the note of the share-of-Canada statistic.
    const first = (await findAll(req.payload, 'provinces', { sort: 'order', select: { stats: true } }))[0]
    const note = rows<Doc>(first?.stats).map((x) => str(x.note)).find((n) => /\d,\d{3},\d{3}.*national/i.test(n)) || ''
    const data: ProvincesData = {
      seo: seo('Start a business in Canada: guides for every province and territory | Startup Growth', 'Sales tax, workers’ compensation, payroll tax, registration and funding for every Canadian province and territory.', '/provinces/'),
      items,
      businesses: (note.match(/\d[\d,]+/) || [''])[0],
    }
    return json(data)
  }),

  ep('province', async (req) => {
    const p = req.payload
    const slug = slugParam(req)
    const d = slug ? await findOne(p, 'provinces', { slug: { equals: slug } }, 1) : null
    if (!d) return notFound('Province')
    const c = provinceCard(d, ctx().base)
    const credit = obj(d.photoCredit)
    const net = obj(d.network)
    const src = obj(d.statsSource)
    const word = new RegExp(`\\b${c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
    const province: Province = {
      ...c,
      kind: str(d.kind),
      capital: str(d.capital),
      largestCity: str(d.largestCity),
      industries: texts(d.industries),
      network: str(net?.name) ? { name: str(net!.name), url: str(net!.url) } : null,
      people: rows<Doc>(d.people).map((x) => ({ role: str(x.role), name: str(x.name), title: str(x.title), url: str(x.url) })),
      cabinetUrl: str(d.cabinetUrl),
      stats: rows<Doc>(d.stats).map((x) => ({ value: str(x.value), label: str(x.label), note: str(x.note) })),
      statsSource: str(src?.text) ? { text: str(src!.text), url: str(src!.url) } : null,
      aboutHtml: sanitizeHtml(localMedia(lexicalToHtml(d.about))),
      steps: rows<Doc>(d.steps).map((x) => ({ title: str(x.title), text: str(x.text), url: str(x.url), linkText: str(x.linkText) })),
      watch: texts(d.watch),
      programs: rows<Doc>(d.programs).map((x) => ({ name: str(x.name), type: str(x.type), text: str(x.text), amount: str(x.amount), source: str(x.source) })),
      groups: rows<Doc>(d.groups).map((g) => ({ title: str(g.title), links: rows<Doc>(g.links).map((l) => ({ name: str(l.name), url: str(l.url), desc: str(l.desc) })) })),
      photoCredit: str(credit?.by) ? { place: str(credit!.place), by: str(credit!.by), license: str(credit!.license), url: str(credit!.url) } : null,
      reviewed: str(d.reviewed),
    }
    const [all, posts] = await Promise.all([provinceCards(p), cards(p, { or: [{ title: { like: c.name } }, { excerpt: { like: c.name } }] } as Where, 20)])
    const data: ProvinceData = {
      seo: seo(str(d.seoTitle) || `Start a business in ${c.name}: taxes, grants and registration | Startup Growth`, `${c.tagline} A guide for founders starting and growing a business in ${c.name}.`, `/provinces/${c.slug}/`, { image: img(d.photo, ctx().base, 'og')?.src }),
      province,
      all,
      posts: posts.filter((x) => word.test(x.title) || word.test(x.excerpt)).slice(0, 4),
    }
    return json(data)
  }),

  ep('tools', async (req) => {
    const p = req.payload
    const on: Where = { active: { equals: true } }
    const [t, programs, deadlines] = await Promise.all([global(p, 'founder-tools', 0), findAll(p, 'funding-programs', { where: on, sort: 'order' }), findAll(p, 'deadlines', { where: on, sort: 'date' })])
    const sred = obj(t.sred) || {}
    const data: ToolsData = {
      checkedBy: str(t.checkedBy),
      checkedOn: str(t.checkedOn),
      sred: { limit: Number(sred.limit), enhanced: Number(sred.enhanced), basic: Number(sred.basic) },
      gst: { threshold: Number(t.gstThreshold), rates: rows<Doc>(t.gstRates).map((r) => ({ code: str(r.code), name: str(r.name), rate: Number(r.rate), note: str(r.note), provincial: Boolean(r.provincial) })) },
      programs: programs.map((x) => ({ name: str(x.name), body: str(x.body), type: str(x.type), typeLabel: str(x.typeLabel), use: str(x.use), useLabel: str(x.useLabel), desc: str(x.desc), amount: str(x.amount), who: str(x.who), deadline: str(x.deadline), source: str(x.source), url: str(x.url), guide: str(x.guide) })),
      deadlines: deadlines.map((x) => ({ date: str(x.date), topic: str(x.topic), title: str(x.title), desc: str(x.desc), source: str(x.source), tbc: Boolean(x.tbc) })),
      changes: titleTexts(t.changes),
      help: rows<Doc>(t.help).map((x) => ({ name: str(x.name), text: str(x.text), url: str(x.url) })),
    }
    return json(data)
  }),

  /** ?path=2026/12/photo.jpg (WordPress upload) or images/… — where an old picture address lives now. */
  ep('upload', async (req) => {
    const path = param(req, 'path').replace(/^\/+/, '')
    if (!/^(\d{4}\/\d{2}|images\/[a-z]+)\/[^/]{1,250}$/.test(path)) return notFound('File')
    const url = (x: string) => `https://startupgrowth.ca/${x.startsWith('images/') ? '' : 'wp-content/uploads/'}${x}`
    const original = path.replace(/-\d{2,5}x\d{2,5}(\.[a-z0-9]+)$/i, '$1')
    const d = await findOne(req.payload, 'media', { wpUrl: { in: [url(path), url(original)] } }, 0)
    const src = str(d?.url)
    if (!src) return notFound('File')
    return json({ url: absolute(src) }, 200, 'public, s-maxage=86400')
  }),

  /** What lives at a top-level /<slug>/ address (article, page, redirect). */
  ep('resolve', async (req) => {
    const slug = slugParam(req)
    const p = req.payload
    let out: Resolved = { type: 'none' }
    if (slug) {
      const [post, page] = await Promise.all([findOne(p, 'posts', and(published, { slug: { equals: slug } }), 0), findOne(p, 'pages', and(published, { slug: { equals: slug } }), 0)])
      if (post) out = { type: 'post', slug }
      else if (page) out = { type: 'page', slug }
    }
    if (out.type === 'none') {
      const path = `/${param(req, 'path').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
      const r = await p.find({ collection: 'redirects', where: { from: { in: [path, path.replace(/\/$/, '')] } }, limit: 1, depth: 1, overrideAccess: true })
      const d = obj(r.docs[0])
      if (d) {
        const to = obj(d.to)
        const ref = obj(to?.reference)
        const target = to?.type === 'custom' ? str(to.url) : obj(ref?.value)?.slug ? `/${str(obj(ref?.value)?.slug)}/` : ''
        if (target) out = { type: 'redirect', to: target, permanent: str(d.type) !== '302' }
      }
    }
    return json(out)
  }),

  ep('sitemap', async (req) => {
    const p = req.payload
    const { site } = ctx()
    const fixed = ['/', '/latest/', '/about-us/', '/our-team/', '/our-authors/', '/contact-us/', '/podcast/', '/become-a-patron/', '/topics/', '/subscription/', '/tools/', '/tools/funding-finder/', '/tools/deadlines/', '/tools/calculators/', '/tools/checkers/', '/provinces/']
    const out: SitemapEntry[] = fixed.map((x) => ({ loc: `${site}${x}` }))
    const add = (path: string, lastmod?: unknown) => out.push({ loc: `${site}${path}`, ...(lastmod ? { lastmod: str(lastmod) } : {}) })
    const [posts, pages, provinces, cats, tags, authors, sections, index] = await Promise.all([
      findAll(p, 'posts', { where: published, sort: '-publishedAt', select: { slug: true, updatedAt: true, contentUpdatedAt: true, meta: true } }),
      findAll(p, 'pages', { where: published, select: { slug: true, updatedAt: true, meta: true } }),
      findAll(p, 'provinces', { sort: 'order', select: { slug: true, updatedAt: true } }),
      findAll(p, 'categories', { select: { slug: true, path: true } }),
      findAll(p, 'tags', { select: { slug: true } }),
      findAll(p, 'authors', { select: { slug: true } }),
      allSections(p),
      postIndex(p),
    ])
    const used = (key: 'cats' | 'tags' | 'authors') => new Set(index.flatMap((d) => d[key]))
    const [c, t, a] = [used('cats'), used('tags'), used('authors')]
    for (const d of posts) if (!obj(d.meta)?.noIndex) add(`/${str(d.slug)}/`, d.contentUpdatedAt || d.updatedAt)
    for (const d of pages) if (!obj(d.meta)?.noIndex) add(`/${str(d.slug)}/`, d.updatedAt)
    for (const d of provinces) add(`/provinces/${str(d.slug)}/`, d.updatedAt)
    // Only lists that have articles: empty lists are thin pages for Google.
    for (const s of sections) if (s.categories.some((x) => c.has(x))) add(`/section/${s.key}/`)
    for (const d of cats) if (c.has(String(d.id))) add(`/category/${str(d.path) || str(d.slug)}/`)
    for (const d of tags) if (t.has(String(d.id))) add(`/tag/${str(d.slug)}/`)
    for (const d of authors) if (a.has(String(d.id))) add(`/author/${str(d.slug)}/`)
    return json({ entries: out }, 200, 'public, s-maxage=3600, stale-while-revalidate=86400')
  }),
]
