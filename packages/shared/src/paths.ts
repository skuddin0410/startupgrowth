/**
 * Public URL shapes of startupgrowth.ca. They mirror the WordPress permalinks exactly so Google
 * rankings carry over. Used by the CMS (what to refresh on publish) and the website (links).
 */
export const paths = {
  post: (slug?: string | null) => (slug ? `/${slug}/` : null),
  page: (slug?: string | null) => (slug ? `/${slug}/` : null),
  category: (slug?: string | null) => (slug ? `/category/${slug}/` : null),
  tag: (slug?: string | null) => (slug ? `/tag/${slug}/` : null),
  author: (slug?: string | null) => (slug ? `/author/${slug}/` : null),
}

/** Fixed pages of the site (same addresses as the WordPress site). */
export const PAGES = {
  home: '/',
  about: '/about-us/',
  contact: '/contact-us/',
  podcast: '/podcast/',
  subscription: '/subscription/',
  search: '/search/',
  latest: '/latest/',
  tools: '/tools/',
  provinces: '/provinces/',
} as const

/** Cache tags shared by the CMS webhook and the website's fetches. */
export const tags = {
  posts: 'posts',
  post: (slug: string) => `post:${slug}`,
  pages: 'pages',
  page: (slug: string) => `page:${slug}`,
  categories: 'categories',
  tags: 'tags',
  authors: 'authors',
  navigation: 'navigation',
  siteSettings: 'site-settings',
  redirects: 'redirects',
  home: 'home',
  site: 'site',
}

/** Body sent by the CMS to the website's /api/revalidate endpoint. */
export type RevalidatePayload = {
  collection: string
  event: 'change' | 'delete'
  paths: string[]
  tags: string[]
  id?: number | string
  slug?: string | null
}
