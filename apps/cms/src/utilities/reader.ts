/**
 * read.canadiansme.ca: the CanadianSME Magazines reader, which replaces Issuu for Startup Growth Magazine.
 *
 * The reader keeps its issues in its own Supabase project ("CSME Magazines"). Published issues are
 * public there (row-level security: "anyone reads published issues"), so this reads them with the
 * reader's publishable key, the same key the reader's own pages use. Nothing is ever written.
 *
 * - readerSlug / readerLink / readerEmbed: turn a reader link into the link or the embed address.
 * - readerIssue / latestReaderIssue / readerIssues: issue details for the CMS and the homepage.
 */
export const READER_URL = (process.env.READER_URL || 'https://read.canadiansme.ca').replace(/\/+$/, '')
const SB_URL = (process.env.READER_SUPABASE_URL || 'https://sjxxehyzetahrlocnwet.supabase.co').replace(/\/+$/, '')
// Publishable (public) key of the reader's Supabase project: the reader's own pages ship it to every visitor.
const SB_KEY = process.env.READER_SUPABASE_KEY || 'sb_publishable_8hf5_TYvgn-_BTLqXUMC1A_U9RxBeB8'
/** The reader's magazine (publication) for this website. */
export const READER_PUBLICATION = process.env.READER_PUBLICATION || 'startup-growth'

export type ReaderIssue = {
  slug: string
  title: string
  description: string | null
  issue_date: string | null
  cover_url: string | null
  page_count: number | null
  cover_story_title: string | null
  publication: string
}

const READER_HOST = new URL(READER_URL).hostname

/** The issue slug in a reader link (https://read.canadiansme.ca/read?issue=…), else null. */
export const readerSlug = (url: unknown): string | null => {
  if (typeof url !== 'string' || !url.trim()) return null
  try {
    const u = new URL(url.trim())
    if (u.hostname !== READER_HOST && u.hostname !== `www.${READER_HOST}`) return null
    if (!/^\/read\/?$/.test(u.pathname)) return null
    const slug = u.searchParams.get('issue') || ''
    return /^[a-z0-9][a-z0-9-]{0,200}$/i.test(slug) ? slug : null
  } catch {
    return null
  }
}

/** Reader link of an issue, optionally opening on a page. */
export const readerLink = (slug: string, page?: number) =>
  `${READER_URL}/read?issue=${encodeURIComponent(slug)}${page && page > 1 ? `&page=${page}` : ''}`

/** Library filtered to this website's magazine. */
export const readerLibrary = () => `${READER_URL}/?mag=${encodeURIComponent(READER_PUBLICATION)}`

/**
 * The address to put in an iframe. A reader link becomes its embed address (embed=1: no library bar,
 * fits the frame), keeping the start page. Any other address is returned unchanged.
 */
export const readerEmbed = (url: unknown): string => {
  const raw = typeof url === 'string' ? url.trim() : ''
  const slug = readerSlug(raw)
  if (!slug) return raw
  const page = Number(new URL(raw).searchParams.get('page')) || 0
  return `${readerLink(slug)}&embed=1${page > 1 ? `&page=${page}` : ''}`
}

const FIELDS = 'slug,title,description,issue_date,cover_url,page_count,cover_story_title,publications!inner(slug)'

const get = async (query: string): Promise<ReaderIssue[]> => {
  const res = await fetch(`${SB_URL}/rest/v1/issues?select=${FIELDS}&published=eq.true&${query}`, {
    headers: { apikey: SB_KEY, accept: 'application/json' },
    signal: AbortSignal.timeout(8_000),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`read.canadiansme.ca answered ${res.status}`)
  const rows = (await res.json()) as (Omit<ReaderIssue, 'publication'> & { publications: { slug: string } })[]
  return rows.map(({ publications, ...r }) => ({ ...r, publication: publications?.slug || '' }))
}

/** One published issue by its slug (any magazine), or null. */
export const readerIssue = async (slug: string): Promise<ReaderIssue | null> =>
  (await get(`slug=eq.${encodeURIComponent(slug)}&limit=1`))[0] ?? null

/** This website's published, listed issues, newest first. */
export const readerIssues = (limit = 24): Promise<ReaderIssue[]> =>
  get(`unlisted=eq.false&publications.slug=eq.${encodeURIComponent(READER_PUBLICATION)}&order=issue_date.desc.nullslast&limit=${Math.max(1, Math.min(100, limit))}`)

// The homepage asks on every render, so the newest issue is remembered for 5 minutes.
let latest: { at: number; issue: ReaderIssue | null } | null = null
/** The newest published issue of this website's magazine (cached 5 minutes). Null if the reader can't be reached. */
export const latestReaderIssue = async (): Promise<ReaderIssue | null> => {
  if (latest && Date.now() - latest.at < 5 * 60_000) return latest.issue
  try {
    const issue = (await readerIssues(1))[0] ?? null
    latest = { at: Date.now(), issue }
    return issue
  } catch {
    // Keep showing the last known issue if the reader is briefly unreachable.
    return latest?.issue ?? null
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "May 2026" from the issue title, else from its issue date (titles win: some dates are the upload day). */
export const readerMonth = (i: Pick<ReaderIssue, 'title' | 'issue_date'>): string => {
  const m = String(i.title || '').match(new RegExp(`(${MONTHS.join('|')})[\\s_-]+(\\d{4})`, 'i'))
  if (m) return `${MONTHS.find((n) => n.toLowerCase() === m[1].toLowerCase())} ${m[2]}`
  const d = i.issue_date ? new Date(`${i.issue_date}T12:00:00Z`) : null
  return d && !Number.isNaN(d.getTime()) ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : ''
}

/** Only the reader's own storage may be downloaded (cover pictures). */
export const isReaderFile = (url: unknown): url is string => {
  if (typeof url !== 'string') return false
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && u.hostname === new URL(SB_URL).hostname && u.pathname.startsWith('/storage/v1/object/public/')
  } catch {
    return false
  }
}
