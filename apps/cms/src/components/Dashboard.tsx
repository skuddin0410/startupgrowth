import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { Payload } from 'payload'
import React from 'react'

import { hasRole, isPublisherOnly } from '../access'
import { labelOf, missingMustHaves } from '../admin/mustHaves'
import { getWebsiteURL } from '../utilities/revalidate'
import { WorkTabs, type WorkRow } from './WorkTabs'

/* eslint-disable @typescript-eslint/no-explicit-any */
type User = { id?: number | string; name?: string | null; email?: string; roles?: string[] } | null | undefined
type Props = { payload?: Payload; user?: User; initPageResult?: { req?: { payload?: Payload; user?: User } } }

const TZ = 'America/Toronto'
const DAY = 864e5

const safe = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn()
  } catch {
    return fallback
  }
}

const count = (payload: Payload, collection: any, where?: any) =>
  safe(async () => (await payload.count({ collection, where, overrideAccess: true })).totalDocs, 0)

const shortDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: TZ }) : ''
const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: TZ }) : ''
const ago = (iso?: string) => {
  if (!iso) return ''
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY)
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`
}
const thumb = (img: any) => (img && typeof img === 'object' ? img.sizes?.thumbnail?.url || img.url || '' : '')

/**
 * The CMS home ("Today"), replacing Payload's grid of collection cards: big buttons for the daily jobs,
 * the person's work (drafts, scheduled, recently published), what needs attention, and shortcuts to the
 * website sections. Publisher-only logins see just the publishing part.
 */
export const Dashboard = async (props: Props) => {
  const payload = props.payload ?? props.initPageResult?.req?.payload
  const user = props.user ?? props.initPageResult?.req?.user
  const first = (user?.name || user?.email || 'there').split(/[\s@]/)[0]
  const isAdmin = hasRole(user as never, 'admin')
  const staff = hasRole(user as never, 'admin', 'editor')
  const publisherOnly = isPublisherOnly(user as never)
  const admin = '/admin'

  const weekAgo = new Date(Date.now() - 7 * DAY).toISOString()
  const find = (args: any) => safe(async () => (await payload!.find({ overrideAccess: true, depth: 1, ...args })).docs as any[], [] as any[])

  const [published, weekCount, drafts, scheduledJobs, recent, inbox] = payload
    ? await Promise.all([
        count(payload, 'posts', { _status: { equals: 'published' } }),
        count(payload, 'posts', { and: [{ _status: { equals: 'published' } }, { publishedAt: { greater_than: weekAgo } }] }),
        find({ collection: 'posts', draft: true, where: { _status: { equals: 'draft' } }, sort: '-updatedAt', limit: 8 }),
        find({
          collection: 'payload-jobs',
          depth: 0,
          where: { and: [{ taskSlug: { equals: 'schedulePublish' } }, { completedAt: { exists: false } }, { hasError: { not_equals: true } }] },
          sort: 'waitUntil',
          limit: 10,
        }),
        find({ collection: 'posts', where: { _status: { equals: 'published' } }, sort: '-publishedAt', limit: 6 }),
        staff ? count(payload, 'submissions', { status: { equals: 'new' } }) : Promise.resolve(0),
      ])
    : [0, 0, [] as any[], [] as any[], [] as any[], 0]

  // Scheduled articles: the publish jobs Payload keeps for "Schedule Publish".
  const jobs = (scheduledJobs as any[]).filter((j) => j?.input?.doc?.relationTo === 'posts' && j?.input?.type !== 'unpublish')
  const ids = jobs.map((j) => j.input.doc.value).filter(Boolean)
  const scheduledDocs = ids.length && payload ? await find({ collection: 'posts', draft: true, where: { id: { in: ids } }, limit: ids.length }) : []

  const draftRows: WorkRow[] = (drafts as any[]).map((p) => {
    const miss = missingMustHaves(p)
    return {
      id: String(p.id),
      title: p.title || 'Untitled',
      img: thumb(p.featuredImage),
      meta: `Draft · edited ${ago(p.updatedAt)} · ${miss.length ? `missing: ${miss.map(labelOf).join(', ').toLowerCase()}` : 'ready to publish'}`,
      href: `${admin}/collections/posts/${p.id}`,
      action: 'Continue',
      warn: miss.length > 0,
    }
  })
  const scheduledRows: WorkRow[] = jobs
    .map((j) => {
      const p = (scheduledDocs as any[]).find((d) => String(d.id) === String(j.input.doc.value))
      if (!p) return null
      return { id: String(p.id), title: p.title || 'Untitled', img: thumb(p.featuredImage), meta: `Goes live ${when(j.waitUntil)}`, href: `${admin}/collections/posts/${p.id}`, action: 'Open' }
    })
    .filter(Boolean) as WorkRow[]
  const site = getWebsiteURL().replace(/\/$/, '')
  const publishedRows: WorkRow[] = (recent as any[]).map((p) => ({
    id: String(p.id),
    title: p.title || 'Untitled',
    img: thumb(p.featuredImage),
    meta: `Live · ${shortDate(p.publishedAt)}${typeof p.primaryCategory === 'object' && p.primaryCategory?.title ? ` · ${p.primaryCategory.title}` : ''}`,
    href: `${admin}/collections/posts/${p.id}`,
    action: 'Edit',
    view: p.slug ? `${site}/${p.slug}/` : undefined,
  }))

  const stale = (drafts as any[]).filter((p) => Date.now() - new Date(p.updatedAt).getTime() > 7 * DAY).length
  const attention: { text: string; href: string; tone: 'red' | 'amber'; external?: boolean }[] = []
  if (staff && (inbox as number) > 0) attention.push({ text: `${inbox} new message${inbox === 1 ? '' : 's'} in the Inbox from the website forms`, href: `${admin}/collections/submissions?where[status][equals]=new`, tone: 'red' })
  if (stale > 0) attention.push({ text: `${stale} draft${stale === 1 ? ' hasn’t' : 's haven’t'} been touched for over a week`, href: `${admin}/collections/posts?where[_status][equals]=draft`, tone: 'amber' })

  const now = new Date()
  const hour = Number(now.toLocaleString('en-CA', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ }))
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const today = now.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', timeZone: TZ })
  const fmt = (n: number) => n.toLocaleString('en-CA')

  const actions = [
    { label: 'Write an article', sub: 'Features, how-tos, interviews', href: `${admin}/collections/posts/create`, primary: true, d: 'M4 20h4l10.5-10.5a2.1 2.1 0 00-3-3L5 17v3zM13.5 7.5l3 3' },
    { label: 'Post news', sub: 'Announcement → Latest News', href: `${admin}/collections/posts/create?type=news`, d: 'M5 5h11v14H6a1 1 0 01-1-1V5zM16 9h3v9a1 1 0 01-1 1h-2M8 9h5M8 12h5M8 15h3' },
    { label: 'Add a deadline', sub: 'Founder Deadlines calendar', href: `${admin}/collections/deadlines/create`, d: 'M5 6h14v14H5zM5 10h14M9 3v5M15 3v5' },
  ]

  const websiteLinks = [
    { label: 'Homepage sections', href: `${admin}/globals/homepage` },
    { label: 'Menus', href: `${admin}/globals/navigation` },
    { label: 'Funding Finder programs', href: `${admin}/collections/funding-programs` },
    { label: 'Tax rates & tool data', href: `${admin}/globals/founder-tools` },
    { label: 'Province guides', href: `${admin}/collections/provinces` },
    { label: 'Newsletter subscribers', href: `${admin}/collections/newsletter-subscribers` },
    { label: 'Site settings', href: `${admin}/globals/site-settings` },
    { label: 'Team & contact', href: `${admin}/globals/team-page` },
    { label: 'Upload images', href: `${admin}/collections/media/create` },
    { label: 'Something else…', href: `${admin}/new` },
  ]
  const publishingLinks = [
    { label: 'Media library', href: `${admin}/collections/media` },
    { label: 'Upload images', href: `${admin}/collections/media/create` },
    { label: 'Something else…', href: `${admin}/new` },
  ]

  return (
    <Gutter>
      <div className="csme-home csme-today">
        <header className="csme-home__head">
          <div>
            <p className="csme-home__date">{today}</p>
            <h1 className="csme-home__title">
              {greeting}, {first}
            </h1>
          </div>
          <p className="csme-today__figures">
            {fmt(weekCount as number)} articles published in the last 7 days · {fmt(published as number)} live in total
          </p>
        </header>

        <section aria-labelledby="csme-today-do">
          <h2 id="csme-today-do" className="csme-today__kicker">
            What are you publishing?
          </h2>
          <div className="csme-today__actions">
            {actions.map((a) => (
              <Link key={a.label} href={a.href} className={`csme-today__action${a.primary ? ' is-primary' : ''}`} prefetch={false}>
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={a.d} />
                </svg>
                <strong>{a.label}</strong>
                <span>{a.sub}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="csme-home__grid">
          <WorkTabs drafts={draftRows} scheduled={scheduledRows} published={publishedRows} allHref={`${admin}/collections/posts`} />

          <aside className="csme-home__side">
            {attention.length ? (
              <section className="csme-panel" aria-labelledby="csme-att-h">
                <h2 id="csme-att-h" className="csme-panel__title">
                  Needs attention
                </h2>
                <ul className="csme-attn">
                  {attention.map((a) => (
                    <li key={a.text}>
                      <span className={`csme-attn__dot is-${a.tone}`} aria-hidden />
                      {a.external ? <a href={a.href}>{a.text}</a> : <Link href={a.href} prefetch={false}>{a.text}</Link>}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="csme-panel" aria-labelledby="csme-site-h">
              <h2 id="csme-site-h" className="csme-panel__title">
                {staff ? 'Change the website' : 'Also publishing'}
              </h2>
              <div className="csme-today__links">
                {(staff ? websiteLinks : publishingLinks).map((l) => (
                  <Link key={l.label} href={l.href} prefetch={false}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </section>
            {isAdmin && (
              <p className="csme-home__admin">
                <Link className="csme-link" href={`${admin}/collections/audit-logs`}>
                  Activity log
                </Link>
                <span aria-hidden>·</span>
                <Link className="csme-link" href={`${admin}/security`}>
                  Security scan
                </Link>
                <span aria-hidden>·</span>
                <Link className="csme-link" href={`${admin}/collections/users`}>
                  Users
                </Link>
              </p>
            )}
          </aside>
        </div>
      </div>
    </Gutter>
  )
}

export default Dashboard
