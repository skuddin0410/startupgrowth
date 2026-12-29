/**
 * The data contract between the CMS (/api/site/*) and the website. Both apps import these types, so a
 * change on one side that breaks the other fails type-checking.
 */
export type Seo = { title: string; description: string; canonical: string; noIndex: boolean; image: string }
export type Img = { src: string; alt: string; w?: number; h?: number }
export type Link = { label: string; href: string }

/** An article as it appears in lists, grids and sidebars. */
export type Card = {
  id: number | string
  path: string
  title: string
  excerpt: string
  iso: string
  minutes: number
  author: { name: string; slug: string } | null
  /** Site section (Funding, Founders…) the article's categories belong to. */
  section: { key: string; label: string } | null
  cat: { path: string; name: string } | null
  /** Optional hand-written label instead of the section name. */
  kicker: string
  thumb: Img | null
  large: Img | null
}

export type Tool = { href: string; mark: string; name: string; desc: string }
/** An issue on read.canadiansme.ca. */
export type Issue = { url: string; month: string; cover: string; title: string }

export type Partner = { name: string; note: string; url: string; logo: Img | null; logoDark: Img | null }

/** Header, footer, newsletter and sidebar data, on every page. */
export type ChromeData = {
  siteName: string
  tagline: string
  email: string
  menu: Link[]
  footerText: string
  footer: { title: string; links: Link[] }[]
  legal: string
  social: { linkedin: string; instagram: string; facebook: string; x: string; youtube: string }
  alert: { label: string; text: string; cta: string; href: string; until: string } | null
  newsletter: { kicker: string; title: string; text: string; note: string }
  shareStoryUrl: string
  guestUrl: string
  partners: { title: string; items: Partner[] }
  /** Published legal pages (privacy, terms), linked at the very bottom. */
  legalLinks: Link[]
  storyBanner: Img | null
  issue: Issue
}

export type Slide = {
  eyebrow: string[]
  headline: string
  accent: string
  text: string
  primary: Link | null
  secondary: Link | null
  cover: Img | null
  background: Img | null
  theme: string
}
export type ProvinceCard = { slug: string; code: string; name: string; region: string; tagline: string; icon: Img | null; photo: Img | null; facts: { label: string; value: string; note: string }[] }
export type Topic = { key: string; label: string; intro: string; count: number; latest: Card | null }
/** The newest podcast episode. `player` is the address of its audio or video player, when it has one. */
export type Episode = Card & { guest: string; guestRole: string; host: string; player: string }
export type HomeData = {
  seo: Seo
  hero: Slide | null
  /** Up to three stories. */
  stories: Card[]
  podcast: Episode | null
  tools: { title: string; text: string }
  visible: { title: string; text: string; items: { title: string; text: string }[] }
  interviews: { title: string; href: string; posts: Card[] }
}
export type TopicsData = { seo: Seo; title: string; intro: string; items: Topic[] }
export type PatronData = {
  seo: Seo
  headline: string
  intro: string
  stats: { value: string; label: string }[]
  programTitle: string
  program: string[]
  benefits: { title: string; text: string }[]
  mediaKitUrl: string
  contact: { name: string; role: string; email: string; phone: string }
}

export type PostData = {
  seo: Seo
  post: Card & {
    html: string
    modifiedIso: string
    /** Shown above the text only when the text does not already start with it. */
    lead: string
    keyPoints: string[]
    sources: string
    caption: string
    tags: { name: string; href: string }[]
    authorBio: string
    authorPhoto: Img | null
  }
  related: Card[]
  recent: Card[]
}

export type ListKind = 'section' | 'category' | 'tag' | 'author' | 'search' | 'latest'
export type SideLink = { href: string; name: string; count: number }
export type ListData = {
  seo: Seo
  kind: ListKind
  title: string
  intro: string
  posts: Card[]
  page: number
  totalPages: number
  total: number
  basePath: string
  side: { all: number; sections: SideLink[]; categories: SideLink[] }
}

export type PageData = { seo: Seo; page: { slug: string; title: string; intro: string; html: string } }

export type Person = { name: string; role: string; bio: string; email: string; phone: string; photo: Img | null; author: { slug: string; count: number } | null }
export type AboutData = {
  seo: Seo
  headline: string
  intro: string
  channels: string[]
  what: { heading: string; paragraphs: string[]; img: Img | null }
  audience: { heading: string; items: { title: string; text: string }[] }
  why: { heading: string; quote: string; paragraphs: string[] }
  offer: { heading: string; items: { title: string; text: string }[] }
  letter: { heading: string; paragraphs: string[]; signoff: string; name: string; role: string; img: Img | null }
  team: Person[]
}
export type AuthorCard = { name: string; slug: string; role: string; count: number; photo: Img | null; latest: { title: string; path: string; iso: string } | null }
export type TeamData = {
  seo: Seo
  intro: string
  leader: Person
  members: Person[]
  routes: { kicker: string; title: string; text: string; email: string }[]
  events: { kicker: string; where: string; name: string; text: string; url: string; label: string }[]
  contributors: AuthorCard[]
}
export type ContactData = {
  seo: Seo
  intro: string
  rows: { label: string; email: string }[]
  phones: string[]
  office: string[]
  filloutId: string
  filloutDomain: string
}
export type AuthorsData = { seo: Seo; people: AuthorCard[]; total: number }
export type PodcastData = { seo: Seo; headline: string; intro: string; img: Img | null; youtube: string; videos: { id: string; title: string }[]; episodes: Card[] }

export type Province = ProvinceCard & {
  kind: string
  capital: string
  largestCity: string
  industries: string[]
  network: { name: string; url: string } | null
  people: { role: string; name: string; title: string; url: string }[]
  cabinetUrl: string
  stats: { value: string; label: string; note: string }[]
  statsSource: { text: string; url: string } | null
  aboutHtml: string
  steps: { title: string; text: string; url: string; linkText: string }[]
  watch: string[]
  programs: { name: string; type: string; text: string; amount: string; source: string }[]
  groups: { title: string; links: { name: string; url: string; desc: string }[] }[]
  photoCredit: { place: string; by: string; license: string; url: string } | null
  reviewed: string
}
export type ProvincesData = { seo: Seo; items: ProvinceCard[]; businesses: string }
export type ProvinceData = { seo: Seo; province: Province; all: ProvinceCard[]; posts: Card[] }

export type Program = { name: string; body: string; type: string; typeLabel: string; use: string; useLabel: string; desc: string; amount: string; who: string; deadline: string; source: string; url: string; guide: string }
export type Deadline = { date: string; topic: string; title: string; desc: string; source: string; tbc: boolean }
export type ToolsData = {
  checkedBy: string
  checkedOn: string
  sred: { limit: number; enhanced: number; basic: number }
  gst: { threshold: number; rates: { code: string; name: string; rate: number; note: string; provincial: boolean }[] }
  programs: Program[]
  deadlines: Deadline[]
  changes: { title: string; text: string }[]
  help: { name: string; text: string; url: string }[]
}

export type SitemapEntry = { loc: string; lastmod?: string }

/** Answer of /api/site/resolve: what a top-level /<slug>/ address is. */
export type Resolved = { type: 'post'; slug: string } | { type: 'page'; slug: string } | { type: 'redirect'; to: string; permanent: boolean } | { type: 'none' }

/** Website forms. They all land in the CMS Inbox. */
export const FORM_TYPES = ['newsletter', 'contact', 'advertise'] as const
export type FormType = (typeof FORM_TYPES)[number]
