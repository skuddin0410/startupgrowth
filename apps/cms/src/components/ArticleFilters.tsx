'use client'

import { useAuth, useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useMemo } from 'react'

/**
 * One-click filters above the Articles list. Each is an ordinary list filter in the address bar,
 * so Payload's own Filters panel shows (and can change) it, and it can be bookmarked.
 */
export const ArticleFilters = () => {
  const { config } = useConfig()
  const { user } = useAuth()
  const params = useSearchParams()
  const admin = (((config as { routes?: { admin?: string } }).routes?.admin) || '/admin').replace(/\/$/, '')
  const base = `${admin}/collections/posts`
  const weekAgo = useMemo(() => {
    const d = new Date(Date.now() - 7 * 864e5)
    d.setHours(0, 0, 0, 0)
    return d.toISOString()
  }, [])

  const chips: { label: string; q: string }[] = [
    { label: 'All', q: '' },
    ...(user?.id ? [{ label: 'My drafts', q: `where[and][0][_status][equals]=draft&where[and][1][createdBy][equals]=${user.id}` }] : []),
    { label: 'All drafts', q: 'where[_status][equals]=draft' },
    { label: 'Published', q: 'where[_status][equals]=published' },
    { label: 'News only', q: 'where[categories.slug][equals]=latest-news' },
    { label: 'Sponsored', q: 'where[isSponsored][equals]=true' },
    { label: 'Published this week', q: `where[and][0][_status][equals]=published&where[and][1][publishedAt][greater_than]=${encodeURIComponent(weekAgo)}` },
  ]

  // A chip is on when the list's filter is exactly that chip's filter (paging and sorting don't matter).
  const whereOf = (sp: URLSearchParams) =>
    [...sp.entries()]
      .filter(([k]) => k.startsWith('where'))
      .map(([k, v]) => `${k}=${v}`)
      .sort()
      .join('&')
  const current = whereOf(new URLSearchParams(params?.toString() || ''))
  const isOn = (q: string) => whereOf(new URLSearchParams(q)) === current

  return (
    <nav className="csme-chips" aria-label="Quick filters">
      {chips.map((c) => {
        const on = isOn(c.q)
        return (
          <Link key={c.label} href={c.q ? `${base}?${c.q}` : base} className={`csme-chip${on ? ' is-on' : ''}`} aria-current={on ? 'true' : undefined} prefetch={false}>
            {c.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default ArticleFilters
