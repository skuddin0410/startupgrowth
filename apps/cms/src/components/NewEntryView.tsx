import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

import { hasRole, isPublisherOnly } from '../access'

/**
 * Admin view at /admin/new: "What are you publishing?". The New… button in the sidebar (and the N key)
 * opens it. Each choice opens the normal create form; News opens the article form already set to News
 * (see ArticleType.tsx). Registered in payload.config.ts under admin.components.views.
 */
type Props = { initPageResult?: any; params?: any; searchParams?: any }

type Choice = { mark: string; name: string; what: string; needs: string; href: string; external?: boolean; staffOnly?: boolean; adminOnly?: boolean }

export const NewEntryView = ({ initPageResult, params, searchParams }: Props) => {
  const req = initPageResult?.req
  const payload = req?.payload
  const routes = (payload?.config?.routes || {}) as { admin?: string }
  const admin = (routes.admin || '/admin').replace(/\/$/, '')
  const user = req?.user || null
  if (!user) redirect(`${admin}/login?redirect=${encodeURIComponent(`${admin}/new`)}`)

  const publisherOnly = isPublisherOnly(user as never)
  const staff = hasRole(user as never, 'admin', 'editor')
  const authorOnly = !staff && !hasRole(user as never, 'publisher')

  const choices: Choice[] = [
    { mark: 'Ar', name: 'Article', what: 'Features, how-tos, interviews, opinion.', needs: 'Headline, summary, image, text, section', href: `${admin}/collections/posts/create` },
    { mark: 'Nw', name: 'News', what: 'Press releases and announcements. Goes to Latest News.', needs: 'Headline, summary, image, text', href: `${admin}/collections/posts/create?type=news` },
    { mark: 'Fp', name: 'Funding program', what: 'A grant, loan or credit in the Funding Finder.', needs: 'Name, amount, who can apply, official link', href: `${admin}/collections/funding-programs/create`, staffOnly: true },
    { mark: 'Dl', name: 'Deadline', what: 'A date in the Founder Deadlines calendar.', needs: 'Title, date, topic, source', href: `${admin}/collections/deadlines/create`, staffOnly: true },
    { mark: 'Im', name: 'Images & files', what: 'Add photos, logos or PDFs to the media library.', needs: 'A description (alt text) for each image', href: `${admin}/collections/media/create` },
    { mark: 'Pg', name: 'Site page', what: 'A standalone page, such as a landing page.', needs: 'Title, text', href: `${admin}/collections/pages/create`, adminOnly: true },
  ]
  const shown = choices.filter((c) => {
    if (c.adminOnly) return staff
    if (c.staffOnly) return staff || publisherOnly || hasRole(user as never, 'publisher')
    return true
  })

  const templateProps = {
    i18n: req?.i18n,
    locale: initPageResult?.locale,
    params,
    payload,
    permissions: initPageResult?.permissions,
    searchParams,
    user: user || undefined,
    visibleEntities: initPageResult?.visibleEntities,
  }

  return (
    <DefaultTemplate {...(templateProps as any)}>
      <Gutter>
        <section className="csme-new" aria-labelledby="csme-new-h">
          <header className="csme-new__head">
            <p className="csme-home__date">New</p>
            <h1 id="csme-new-h" className="csme-home__title">
              What are you publishing?
            </h1>
            <p className="csme-new__sub">Pick one. The form opens with what that type needs{authorOnly ? '.' : ', already set up.'}</p>
          </header>
          <div className="csme-new__grid">
            {shown.map((c) => {
              const inner = (
                <>
                  <span className="csme-new__top">
                    <span className="csme-new__mark" aria-hidden>
                      {c.mark}
                    </span>
                    <strong className="csme-new__name">{c.name}</strong>
                  </span>
                  <span className="csme-new__what">{c.what}</span>
                  <span className="csme-new__needs">{c.needs}</span>
                </>
              )
              return c.external ? (
                <a key={c.name} className="csme-new__card" href={c.href}>
                  {inner}
                </a>
              ) : (
                <Link key={c.name} className="csme-new__card" href={c.href} prefetch={false}>
                  {inner}
                </Link>
              )
            })}
          </div>
          <p className="csme-new__tip">
            Tip: press <kbd>N</kbd> anywhere in the CMS to come back here, and <kbd>Ctrl K</kbd> to find anything.
          </p>
        </section>
      </Gutter>
    </DefaultTemplate>
  )
}

export default NewEntryView
