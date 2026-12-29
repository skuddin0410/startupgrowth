/**
 * Loads the whole Startup Growth website into an empty CMS: 196 articles with their pictures, categories,
 * tags, authors, sections, province guides, founder tool data, pages, menus, homepage and settings.
 *
 *   pnpm seed                 # only fills what is missing; safe to run again
 *
 * Source: apps/cms/seed-files (the content that was copied from WordPress on 1 December 2026). Nothing an editor
 * has changed is overwritten: items that already exist (same web address) are skipped, and so are globals
 * that have content.
 */
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload, type Payload } from 'payload'

import { FEATURED, GUEST_URL, PARTNERS, PATRON_PROGRAM, PRIVACY_INTRO, privacyDraft, VISIBLE } from '../data/feedbackContent'
import config from '../payload.config'

/* eslint-disable @typescript-eslint/no-explicit-any */
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../seed-files')
const SITE = 'https://startupgrowth.ca'
const CTX = () => ({ disableRevalidate: true, preserveSlug: true, fromImport: true })
const data = <T = any>(f: string): T => JSON.parse(readFileSync(path.join(DIR, 'data', `${f}.json`), 'utf8'))
const id24 = (() => {
  let n = 0
  return () => (++n).toString(16).padStart(24, '0')
})()

const payload: Payload = await getPayload({ config })
const errors: string[] = []

const find = async (collection: any, where: any) =>
  (await payload.find({ collection, where, limit: 1, depth: 0, pagination: false, draft: true, overrideAccess: true })).docs[0] as any
const create = async (collection: any, doc: any, extra: any = {}) =>
  (await payload.create({ collection, data: doc, overrideAccess: true, context: CTX(), depth: 0, ...extra })) as any

// ---------- pictures ----------
const mediaIds = new Map<string, Promise<number | null>>()
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }
/** Site path of a picture → media id. File names get the year and month in front: WordPress reused names like 15.jpg every month. */
const media = (src: string, alt = '', credit = ''): Promise<number | null> => {
  const rel = decodeURIComponent(src)
  if (!mediaIds.has(rel)) {
    mediaIds.set(
      rel,
      (async () => {
        const wpUrl = SITE + rel
        const have = await find('media', { wpUrl: { equals: wpUrl } })
        if (have) return have.id as number
        const file = path.join(DIR, 'files', rel)
        if (!existsSync(file)) {
          errors.push(`picture missing: ${rel}`)
          return null
        }
        const buf = readFileSync(file)
        const ext = (rel.match(/\.([a-z]+)$/i)?.[1] || 'jpg').toLowerCase()
        const name = `${rel.replace(/^\/(wp-content\/uploads|images)\//, '').replace(/(\.(jpe?g|png|webp|gif))+$/i, '').normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 110)}.${ext}`
        const doc = await create('media', { alt, credit: credit || null, wpUrl }, { file: { data: buf, name, mimetype: MIME[ext] || 'image/jpeg', size: buf.length } })
        return doc.id as number
      })().catch((e) => {
        errors.push(`picture ${rel}: ${(e as Error).message}`)
        return null
      }),
    )
  }
  return mediaIds.get(rel)!
}

// ---------- article text → editor content (nothing is lost: pictures, tables and players become editor blocks) ----------
const field = (payload.collections.posts.config.flattenedFields as any[]).find((f) => f.name === 'content')
const editorConfig = await editorConfigFactory.fromField({ field })
const BLOCKS = new Set(['paragraph', 'heading', 'list', 'quote', 'horizontalrule'])
const paragraph = (children: any[]) => ({ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, textFormat: 0, textStyle: '', children })
const fixLinks = (n: any) => {
  if (n.type === 'link' || n.type === 'autolink') {
    const url = String(n.fields?.url || '')
    n.fields = { ...n.fields, linkType: 'custom', url, newTab: /^https?:/i.test(url) && !/^https?:\/\/(www\.)?startupgrowth\.ca/i.test(url) }
  }
  ;(n.children || []).forEach(fixLinks)
}
const textNodes = (html: string): any[] => {
  if (!html.trim()) return []
  const state: any = convertHTMLToLexical({ editorConfig, html, JSDOM: JSDOM as any })
  const out: any[] = []
  let stray: any[] = []
  for (const n of state.root.children) {
    fixLinks(n)
    if (BLOCKS.has(n.type)) {
      if (stray.length) out.push(paragraph(stray))
      stray = []
      out.push(n)
    } else stray.push(n)
  }
  if (stray.length) out.push(paragraph(stray))
  return out
}
const htmlBlock = (html: string) => ({ type: 'block', version: 2, format: '', fields: { id: id24(), blockName: '', blockType: 'html', html } })
async function toContent(raw: string) {
  const html = raw.replace(/<h1(\s[^>]*)?>/gi, '<h2$1>').replace(/<\/h1>/gi, '</h2>').replace(/<p[^>]*>(\s|&nbsp;|\u00a0)*<\/p>/gi, '')
  const doc = new JSDOM(`<body>${html}</body>`).window.document
  const children: any[] = []
  let buf = ''
  const flush = () => {
    children.push(...textNodes(buf))
    buf = ''
  }
  for (const node of Array.from(doc.body.childNodes) as any[]) {
    if (node.nodeType !== 1) {
      buf += node.textContent?.trim() ? node.textContent : ''
      continue
    }
    const el = node as HTMLElement
    const image = el.matches('img') ? el : el.querySelector('img')
    if (image && el.matches('figure,img,p') && el.querySelectorAll('img').length <= 1 && (el.matches('figure,img') || !el.textContent?.trim())) {
      flush()
      const credit = el.querySelector('figcaption')?.textContent?.trim() || ''
      const alt = image.getAttribute('alt') || ''
      const src = image.getAttribute('src') || ''
      if (/^https?:/.test(src)) {
        // Hosted elsewhere (older articles use pictures on canadiansme.ca): kept exactly as it was.
        children.push(htmlBlock(el.outerHTML))
        continue
      }
      const value = await media(src, alt, credit)
      if (value) children.push({ type: 'upload', version: 3, format: '', id: id24(), relationTo: 'media', value, fields: { alt, credit, align: 'center' } })
    } else if (el.matches('table,iframe,figure,audio') || el.querySelector('table,iframe,img,audio')) {
      flush()
      children.push(htmlBlock(el.outerHTML))
    } else buf += el.outerHTML
  }
  flush()
  return { root: { type: 'root', version: 1, direction: null, format: '', indent: 0, children } }
}

const pool = async <T>(items: T[], n: number, fn: (x: T) => Promise<void>) => {
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) await fn(items[i++])
  }))
}

// ---------- categories, tags, authors, sections ----------
const cats = new Map<string, number>()
for (const c of data('categories')) {
  const doc = (await find('categories', { slug: { equals: c.slug } })) || (await create('categories', { title: c.name.trim(), slug: c.slug, generateSlug: false, description: c.description || null, wpId: c.id }))
  cats.set(c.slug, doc.id)
}
const tags = new Map<string, number>()
for (const t of data('tags')) {
  const doc = (await find('tags', { slug: { equals: t.slug } })) || (await create('tags', { title: t.name.trim(), slug: t.slug, generateSlug: false }))
  tags.set(t.slug, doc.id)
}
const team = data('team')
const people = [team.leader, ...team.members] as any[]
const authors = new Map<string, number>()
for (const a of data('authors')) {
  const member = people.find((m) => m.name.toLowerCase() === a.name.toLowerCase())
  const doc =
    (await find('authors', { slug: { equals: a.slug } })) ||
    (await create('authors', { name: a.name, slug: a.slug, generateSlug: false, bio: a.description || null, jobTitle: member?.role || null, avatar: member?.photo ? await media(member.photo, a.name) : null }))
  authors.set(a.name, doc.id)
}
const sections = new Map<string, number>()
for (const [i, s] of data('sections').entries()) {
  const doc = (await find('sections', { slug: { equals: s.key } })) || (await create('sections', { title: s.label, slug: s.key, intro: s.intro, order: i + 1, categories: s.categories.map((c: string) => cats.get(c)).filter(Boolean) }))
  sections.set(s.key, doc.id)
}
console.log(`categories ${cats.size}, tags ${tags.size}, authors ${authors.size}, sections ${sections.size}`)

// ---------- articles ----------
let made = 0
await pool(data('articles') as any[], 3, async (m) => {
  try {
    if (await find('posts', { slug: { equals: m.slug } })) return
    const unknown = [...m.categories.filter((c: string) => !cats.has(c)), ...m.tags.filter((t: string) => !tags.has(t)), ...(m.author && !authors.has(m.author) ? [m.author] : [])]
    if (unknown.length) errors.push(`${m.slug}: unknown ${unknown.join(', ')}`)
    const categories = m.categories.map((c: string) => cats.get(c)).filter(Boolean)
    await create('posts', {
      title: m.title,
      slug: m.slug,
      generateSlug: false,
      kicker: m.kicker || null,
      sources: m.sources || null,
      excerpt: m.excerpt || null,
      featuredImage: m.image ? await media(m.image, m.imageAlt || m.title, m.imageCaption) : null,
      content: await toContent(m.html),
      extras: m.keyPoints ? { quickRead: { points: m.keyPoints.map((text: string) => ({ text })), reviewed: true } } : undefined,
      categories,
      primaryCategory: categories[0] || null,
      tags: m.tags.map((t: string) => tags.get(t)).filter(Boolean),
      authors: authors.has(m.author) ? [authors.get(m.author)] : [],
      publishedAt: `${m.date}Z`,
      contentUpdatedAt: `${m.modified || m.date}Z`,
      meta: { title: m.seoTitle && m.seoTitle !== m.title ? m.seoTitle : null, description: m.seoDescription && m.seoDescription !== m.excerpt ? m.seoDescription : null },
      _status: 'published',
    })
    if (++made % 25 === 0) console.log(`  ${made} articles`)
  } catch (e) {
    errors.push(`${m.slug}: ${(e as Error).message}`)
  }
})
console.log(`articles added: ${made}`)

// ---------- pages ----------
/** Page-builder HTML → plain headings, paragraphs, lists and pictures, in the same order. */
const plainHtml = (html: string) => {
  const doc = new JSDOM(`<body>${html}</body>`).window.document
  return (Array.from(doc.querySelectorAll('h1,h2,h3,h4,h5,h6,p,ul,ol,img')) as any[])
    .filter((el) => !el.parentElement?.closest('ul,ol,p'))
    .map((el) => el.outerHTML)
    .join('')
}
const about = data('about')
const page = async (slug: string, title: string, intro: string, html: string, status: 'published' | 'draft' = 'published', description = '') => {
  if (await find('pages', { slug: { equals: slug } })) return
  await create('pages', { title, slug, generateSlug: false, intro: intro || null, content: html ? await toContent(html) : null, meta: { description: description || null }, _status: status })
}
for (const p of data('pages')) await page(p.slug, p.title, '', plainHtml(p.html), 'published', 'What Startup Growth Magazine covers month by month: themes, features and interviews planned for each issue.')
await page(
  'subscription',
  'Subscribe',
  'Free, every Tuesday: the raises, funding calls and deadlines that matter to Canadian founders.',
  about.what.paragraphs.map((t: string) => `<p>${t}</p>`).slice(0, 1).join(''),
  'published',
  'Subscribe free to The Founder Brief: Canadian startup news, funding calls and deadlines in your inbox every Tuesday, plus the Startup Growth digital magazine.',
)
// Empty drafts: the owner adds the approved text, publishes; the footer then links them by itself.
if (!(await find('pages', { slug: { equals: 'privacy' } }))) await create('pages', { title: 'Privacy policy', slug: 'privacy', generateSlug: false, intro: PRIVACY_INTRO, content: privacyDraft, _status: 'draft' })
await page('terms', 'Terms of use', '', '', 'draft')

// ---------- province guides ----------
const ONTARIO = [
  { name: 'Ontario Innovation Tax Credit', type: 'Refundable credit', text: 'Stacks on top of federal SR&ED for Canadian-controlled private corporations doing R&D in Ontario.', amount: '8% of eligible Ontario R&D spending', source: 'ontario.ca' },
  { name: 'Ontario Made Manufacturing Investment Tax Credit', type: 'Refundable credit', text: 'For CCPC manufacturers investing in buildings, machinery and equipment used in Ontario.', amount: '15% since May 15, 2025, up to $3M a year', source: 'ontario.ca' },
  { name: 'Ontario Research and Development Tax Credit', type: 'Non-refundable credit', text: 'Reduces Ontario tax for corporations of any size doing eligible R&D in the province.', amount: '3.5% of eligible spending', source: 'ontario.ca' },
]
const escape = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
for (const [i, p] of data('provinces').entries()) {
  if (await find('provinces', { slug: { equals: p.slug } })) continue
  try {
    await create('provinces', {
      name: p.name,
      slug: p.slug,
      code: p.code,
      kind: p.region === 'North' ? 'Territory' : 'Province',
      region: p.region,
      order: i + 1,
      tagline: p.tagline,
      photo: p.cityPhoto ? await media(p.cityPhoto, `${p.photoCredit?.place || p.largestCity || p.name}, ${p.name}`) : null,
      icon: p.icon ? await media(p.icon, '') : null,
      photoCredit: p.photoCredit || undefined,
      facts: p.facts,
      capital: p.capital,
      largestCity: p.largestCity,
      industries: (p.industries || []).map((text: string) => ({ text })),
      network: p.network || undefined,
      people: p.people,
      cabinetUrl: p.cabinetUrl,
      stats: p.stats,
      statsSource: p.statsSource || undefined,
      about: await toContent((p.about || []).map((x: any) => (x.h ? `<h${x.h}>${escape(x.text)}</h${x.h}>` : `<p>${escape(x.p)}</p>`)).join('')),
      steps: (p.steps || []).map(({ title, text, url, linkText }: any) => ({ title, text, url, linkText })),
      watch: (p.watch || []).map((text: string) => ({ text })),
      programs: p.slug === 'ontario' ? ONTARIO : [],
      groups: p.groups,
      reviewed: p.reviewed,
    })
  } catch (e) {
    errors.push(`province ${p.slug}: ${(e as Error).message}`)
  }
}

// ---------- founder tools ----------
const tools = data('tools')
for (const [i, p] of tools.programs.entries()) {
  if (await find('funding-programs', { name: { equals: p.name } })) continue
  const { deadlineDate: _, ...rest } = p
  await create('funding-programs', { ...rest, order: i + 1, active: true })
}
for (const [date, topic, title, desc, source, tbc] of tools.deadlines) {
  if (await find('deadlines', { title: { equals: title } })) continue
  await create('deadlines', { date, topic, title, desc, source, tbc: Boolean(tbc), active: true })
}

// ---------- globals ----------
const seedGlobal = async (slug: any, isEmpty: (d: any) => boolean, load: () => Promise<any>) => {
  const have = await payload.findGlobal({ slug, depth: 0, overrideAccess: true })
  if (!isEmpty(have)) return
  try {
    await payload.updateGlobal({ slug, data: await load(), overrideAccess: true, context: CTX(), depth: 0 })
  } catch (e) {
    errors.push(`${slug}: ${(e as Error).message}`)
  }
}
const links = (list: [string, string][]) => list.map(([label, href]) => ({ label, href }))
const titled = (list: [string, string][]) => list.map(([title, text]) => ({ title, text }))
const words = (list: string[]) => list.map((text) => ({ text }))
const sec = (...keys: string[]) => keys.map((k) => sections.get(k)!)

await seedGlobal('founder-tools', (d) => !d.gstRates?.length, async () => ({
  sred: { limit: 6000000, enhanced: 35, basic: 15 },
  gstThreshold: 30000,
  gstRates: tools.rates.map(([code, name, rate, note]: any) => ({ code, name, rate, note, provincial: ['BC', 'MB', 'QC', 'SK'].includes(code) })),
  changes: titled([
    ['SR&ED enhanced limit now $6M', '(Bill C-15, royal assent March 2026), for tax years beginning on or after December 16, 2024.'],
    ['Ontario small business rate cut', 'from 3.2% to 2.2% on July 1, 2026.'],
    ['Canada Growth Incentive (proposed)', 'would apply to qualifying shares issued from November 5, 2026.'],
  ]),
  help: [
    ['NRC IRAP advisers', 'Industrial technology advisers who help innovative SMEs plan R&D projects and, in some cases, fund them.', 'https://nrc.canada.ca/en/support-technology-innovation'],
    ['Innovation Canada', 'Answers a few questions about your business and lists federal and provincial programs that fit.', 'https://innovation.canada.ca/'],
    ['Trade Commissioner Service', 'Market intelligence and introductions abroad for Canadian companies ready to export.', 'https://www.tradecommissioner.gc.ca/'],
    ['BDC', 'The federal development bank: loans, venture capital and advisory services for entrepreneurs.', 'https://www.bdc.ca/'],
    ['CRA SR&ED program', 'Official SR&ED guidance, eligibility self-assessment and filing information.', 'https://www.canada.ca/en/revenue-agency/services/scientific-research-experimental-development-tax-incentive-program.html'],
    ['CIPO', "Canada's IP office, for patents, trademarks and industrial designs.", 'https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en'],
  ].map(([name, text, url]) => ({ name, text, url })),
}))
await seedGlobal('navigation', (d) => !d.items?.length, async () => ({
  items: links([['Funding', '/section/funding/'], ['Startups', '/section/startups/'], ['Scaleups', '/section/scaleups/'], ['Founders', '/section/founders/'], ['Interviews', '/section/interviews/'], ['AI & Tech', '/section/tech/'], ['Awards', '/section/awards/'], ['Podcast', '/podcast/'], ['Provinces', '/provinces/'], ['Founder tools', '/tools/']]),
  footer: [
    { title: 'Read', links: links([['Funding', '/section/funding/'], ['Startups', '/section/startups/'], ['Scaleups', '/section/scaleups/'], ['Founders', '/section/founders/'], ['Interviews', '/section/interviews/'], ['AI & Tech', '/section/tech/'], ['All stories', '/latest/']]) },
    { title: 'Founder tools', links: links([['Federal Funding Finder', '/tools/funding-finder/'], ['Founder Deadlines', '/tools/deadlines/'], ['SR&ED and runway calculators', '/tools/calculators/'], ['GST/HST and growth-incentive checkers', '/tools/checkers/'], ['Province guides', '/provinces/']]) },
    { title: 'Magazine', links: links([['About us', '/about-us/'], ['Our authors', '/our-authors/'], ['Podcast', '/podcast/'], ['Our team', '/our-team/'], ['Editorial calendar', '/editorial-calendar/'], ['Become a Patron', '/become-a-patron/'], ['Contact', '/contact-us/']]) },
  ],
}))
await seedGlobal('site-settings', (d) => !d.shareStoryUrl, async () => ({
  email: 'info@startupgrowth.ca',
  social: { youtube: 'https://www.youtube.com/c/CanadianSMESmallBusinessMagazine' },
  alertHref: '/tools/deadlines/',
  guestUrl: GUEST_URL,
  partners: PARTNERS,
  shareStoryUrl: 'https://forms.canadiansme.ca/startup-share-your-story',
  storyBanner: await media('/images/banners/share-your-story.jpg', 'Unveil your journey: share your business story with Startup Growth. Share your story now'),
}))
const slider = data('slider')
const SPECIAL: Record<string, string> = { LATEST_ISSUE: '#issue', SHARE_STORY: '#story' }
const btn = (b: any) => (b ? { label: b.label, href: SPECIAL[b.href] || b.href } : undefined)
await seedGlobal('homepage', (d) => !d.slides?.length, async () => ({
  autoplaySeconds: slider.autoplaySeconds,
  slides: await Promise.all(
    slider.slides.map(async (s: any, i: number) => ({ title: s.headline, accent: s.accent, eyebrow: words(s.eyebrow), text: s.text, primary: btn(s.primary), secondary: btn(s.secondary), useLatestCover: i === 0, cover: s.cover ? await media(s.cover, s.coverAlt) : null, theme: s.theme })),
  ),
  featured: (await Promise.all(FEATURED.map((slug) => find('posts', { slug: { equals: slug } })))).filter(Boolean).map((d) => d.id),
  visibleItems: titled(VISIBLE),
  interviewsSection: sections.get('interviews'),
  topics: sec('funding', 'tech', 'founders'),
  explore: sec('funding', 'startups', 'scaleups', 'founders', 'interviews', 'tech', 'awards', 'podcast'),
  magazinePoints: [
    { mark: '✦', bold: 'Founder interviews', text: 'with Canadian builders, investors and ecosystem leaders' },
    { mark: '$', bold: 'Practical advice', text: 'on funding, SR&ED, hiring, AI and growth' },
    { mark: '★', bold: 'Free to read,', text: 'online or in the digital edition' },
  ],
  promos: [
    { style: 'red', kicker: 'Awards', title: 'CanadianSME Startup Growth Awards 2026', text: "Meet this year's winners, and nominate a company for 2027.", cta: 'See the winners →', href: '/section/awards/' },
    { style: 'ink', kicker: 'Podcast', title: 'Founders, in their own words', text: 'Conversations with Canadian builders and investors.', cta: 'Listen →', href: '/podcast/' },
    { style: 'paper', kicker: 'Archive', title: 'Every story, newest first', text: 'Browse all {articles} articles from Startup Growth.', cta: 'All stories →', href: '/latest/' },
  ],
}))
await seedGlobal('about-page', (d) => !d.headline, async () => ({
  headline: about.headline,
  intro: about.intro,
  channels: words(about.channels),
  whatHeading: about.what.heading,
  whatText: about.what.paragraphs.join('\n\n'),
  whatImage: await media(about.what.image, 'Startup Growth Magazine'),
  audienceHeading: about.audience.heading,
  audience: titled(about.audience.items.map(([t, d]: [string, string]) => [t.replace(/^The /, ''), d])),
  whyHeading: about.why.heading,
  whyQuote: about.why.quote,
  whyText: about.why.paragraphs.join('\n\n'),
  offerHeading: about.offer.heading,
  offer: titled(about.offer.items),
  letterHeading: about.letter.heading,
  letterText: about.letter.paragraphs.join('\n\n'),
  letterSignoff: about.letter.signoff,
  letterName: about.letter.name,
  letterRole: about.letter.role,
  letterImage: await media(about.letter.image, about.letter.name),
  team: await Promise.all(about.team.map(async (m: any) => ({ name: m.name, role: m.role, photo: m.image ? await media(m.image, m.name) : null }))),
}))
const person = async (m: any) => ({ name: m.name, role: m.role, bio: m.bio, email: m.email, phone: m.phone, photo: m.photo ? await media(m.photo, m.name) : null })
await seedGlobal('team-page', (d) => !d.leader?.length, async () => ({
  leader: [await person(team.leader)],
  members: await Promise.all(team.members.map(async ({ bio: _, ...m }: any) => { const { bio: __, ...p } = await person(m); return p })),
  routes: team.routes,
  events: team.events.map(({ label, ...e }: any) => ({ ...e, linkLabel: label })),
}))
await seedGlobal('contact-page', (d) => !d.rows?.length, async () => ({
  intro: team.contact.intro,
  rows: team.contact.rows,
  phones: words(team.contact.phones),
  office: team.contact.office.join('\n'),
  filloutId: team.contact.filloutId,
  filloutDomain: team.contact.filloutDomain,
}))
await seedGlobal('podcast-page', (d) => !d.category, async () => ({
  intro: 'Conversations with startup founders, investors, innovators and ecosystem leaders building and scaling companies in Canada. Real experiences and practical lessons on launching, raising capital, entering new markets and building high-performing teams.',
  image: await media('/wp-content/uploads/2026/06/Untitled-design-14-1.jpg', 'Studio microphone'),
  category: cats.get('podcast'),
  videos: ['Aymh1PXrI6M', 'SlmfJs_celc', 'xlx4Ojm3u7w'].map((youtubeId) => ({ youtubeId })),
}))

await seedGlobal('patron-page', (d) => !d.programText, async () => ({ programText: PATRON_PROGRAM, benefits: titled(VISIBLE), contactEmail: 'info@startupgrowth.ca' }))

const total = async (c: any) => (await payload.count({ collection: c, overrideAccess: true })).totalDocs
console.log(`done: ${await total('posts')} articles, ${await total('media')} pictures, ${await total('pages')} pages, ${await total('provinces')} province guides`)
if (errors.length) console.error(`${errors.length} problem(s):\n${errors.join('\n')}`)
process.exit(errors.length ? 1 : 0)
