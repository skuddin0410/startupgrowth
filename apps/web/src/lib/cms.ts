import 'server-only'

import type { AboutData, AuthorsData, ChromeData, ContactData, HomeData, ListData, ListKind, PageData, PatronData, PodcastData, PostData, ProvinceData, ProvincesData, Resolved, SitemapEntry, TeamData, ToolsData, TopicsData } from '@startupgrowth/shared'
import { cache } from 'react'

/**
 * Everything the website shows comes from the CMS's /api/site/* endpoints (apps/cms/src/site).
 * Pages are rendered on request and kept by the CDN for ~30 s (next.config.ts), so a publish in the
 * CMS shows on the site within about a minute.
 */
export const cmsUrl = () => (process.env.CMS_URL || 'http://localhost:3000').replace(/\/$/, '')

export class CmsNotFound extends Error {}

/** The last good answers, so a short CMS or database problem does not turn a page into an error. */
const good = new Map<string, unknown>()
const remember = (key: string, data: unknown) => {
  good.delete(key)
  good.set(key, data)
  if (good.size > 200) good.delete(good.keys().next().value as string)
}

/** The CMS can take a few seconds to wake up after a quiet period, so a failed call is tried again. */
async function site<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(`${cmsUrl()}/api/site/${path}`)
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  let last: unknown
  for (const wait of [0, 400, 1200]) {
    if (wait) await new Promise((r) => setTimeout(r, wait))
    try {
      const res = await fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(8_000) })
      if (res.status === 404) throw new CmsNotFound(url.pathname)
      if (!res.ok) throw new Error(`CMS ${res.status} for ${url.pathname}`)
      const data = (await res.json()) as T
      if (path !== 'list' || !params.q) remember(url.href, data)
      return data
    } catch (e) {
      if (e instanceof CmsNotFound) {
        good.delete(url.href)
        throw e
      }
      last = e
    }
  }
  if (good.has(url.href)) {
    console.error(`CMS unreachable, showing the last good copy of ${url.pathname}:`, last)
    return good.get(url.href) as T
  }
  throw last
}

async function maybe<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p
  } catch (e) {
    if (e instanceof CmsNotFound) return null
    throw e
  }
}

/** Header, footer and sidebar: the same on every page, so remembered for 30 s. */
let chrome: { at: number; p: Promise<ChromeData> } | null = null
export const getChrome = (): Promise<ChromeData> => {
  if (chrome && Date.now() - chrome.at < 30_000) return chrome.p
  const p = site<ChromeData>('chrome')
  chrome = { at: Date.now(), p }
  p.catch(() => {
    if (chrome?.p === p) chrome = null
  })
  return p
}
export const getHome = cache(() => site<HomeData>('home'))
export const getPost = cache((slug: string) => maybe(site<PostData>('post', { slug })))
export const getPage = cache((slug: string) => maybe(site<PageData>('page', { slug })))
export const getList = cache((kind: ListKind, slug: string, page: number, q?: string) => maybe(site<ListData>('list', { kind, slug, page, q })))
export const getAbout = cache(() => site<AboutData>('about'))
export const getTeam = cache(() => site<TeamData>('team'))
export const getContact = cache(() => site<ContactData>('contact'))
export const getAuthors = cache(() => site<AuthorsData>('authors'))
export const getPodcast = cache(() => site<PodcastData>('podcast'))
export const getProvinces = cache(() => site<ProvincesData>('provinces'))
export const getProvince = cache((slug: string) => maybe(site<ProvinceData>('province', { slug })))
export const getTopics = cache(() => site<TopicsData>('topics'))
export const getPatron = cache(() => site<PatronData>('patron'))
export const getTools = cache(() => site<ToolsData>('tools'))
export const getUpload = (path: string) => maybe(site<{ url: string }>('upload', { path }))
export const resolve = cache((slug: string) => site<Resolved>('resolve', { slug, path: `/${slug}/` }))
export const getSitemap = () => site<{ entries: SitemapEntry[] }>('sitemap')
