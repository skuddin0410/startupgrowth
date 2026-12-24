'use client'

import { useAuth, useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * Top of the admin sidebar, under the brand: the daily shortcuts.
 *   New…           → /admin/new ("What are you publishing?"); also the N key.
 *   Find anything  → search across articles, issues, pages and settings; Ctrl/Cmd+K.
 *   Today          → the dashboard.
 *   News           → articles filed under Latest News.
 * Only links and a search box: nothing here changes data.
 */

type Hit = { label: string; meta: string; href: string }
type Group = { name: string; hits: Hit[] }

const PUBLISHING = ['posts', 'media', 'funding-programs', 'deadlines']
const NEWS_WHERE = 'where[categories.slug][equals]=latest-news'

const Icon = ({ d }: { d: string }) => (
  <svg className="csme-quick__ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

export const NavQuick = () => {
  const { config } = useConfig()
  const { user } = useAuth()
  const router = useRouter()
  const pathname = usePathname() || ''
  const routes = (config as { routes?: { admin?: string; api?: string } }).routes || {}
  const admin = (routes.admin || '/admin').replace(/\/$/, '')
  const api = (routes.api || '/api').replace(/\/$/, '')
  const roles = ((user as { roles?: string[] } | null)?.roles || []) as string[]
  const publisherOnly = roles.includes('publisher') && !roles.includes('admin') && !roles.includes('editor')

  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [groups, setGroups] = useState<Group[]>([])
  const [busy, setBusy] = useState(false)
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  // Sections people can jump to, from the CMS config (labels as shown in the sidebar).
  const places = useMemo(() => {
    const cfg = config as { collections?: any[]; globals?: any[] }
    const out: Hit[] = []
    for (const c of cfg.collections || []) {
      if (c?.admin?.hidden === true) continue
      if (publisherOnly && !PUBLISHING.includes(c.slug)) continue
      const label = typeof c?.labels?.plural === 'string' ? c.labels.plural : c.slug
      out.push({ label, meta: typeof c?.admin?.group === 'string' ? c.admin.group : 'Section', href: `${admin}/collections/${c.slug}` })
    }
    if (!publisherOnly) {
      for (const g of cfg.globals || []) {
        if (g?.admin?.hidden === true) continue
        const label = typeof g?.label === 'string' ? g.label : g.slug
        out.push({ label, meta: typeof g?.admin?.group === 'string' ? g.admin.group : 'Settings', href: `${admin}/globals/${g.slug}` })
      }
    }
    return out
  }, [config, admin, publisherOnly])

  const close = useCallback(() => {
    setOpen(false)
    setQ('')
    setGroups([])
    setSel(0)
    lastFocus.current?.focus?.()
  }, [])

  const openFind = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement
    setOpen(true)
  }, [])

  // Ctrl/Cmd+K opens search; N (outside text boxes) opens New…; Esc closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (open) close()
        else openFind()
        return
      }
      if (!open && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target) && !document.querySelector('dialog[open], .payload__modal-item')) {
        e.preventDefault()
        router.push(`${admin}/new`)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close, openFind, router, admin])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 0)
  }, [open])

  // Search as you type (short pause first), across the sections this person can read.
  useEffect(() => {
    if (!open) return
    const term = q.trim()
    if (term.length < 2) {
      setGroups([])
      setBusy(false)
      return
    }
    const ctl = new AbortController()
    setBusy(true)
    const t = setTimeout(async () => {
      const enc = encodeURIComponent(term)
      const get = async (path: string) => {
        try {
          const r = await fetch(`${api}${path}`, { credentials: 'include', signal: ctl.signal })
          if (!r.ok) return []
          const j = await r.json()
          return Array.isArray(j?.docs) ? j.docs : []
        } catch {
          return []
        }
      }
      const status = (d: any) => (d?._status === 'draft' ? 'Draft' : d?._status === 'published' ? 'Live' : '')
      const sources: { name: string; slug: string; path: string; label: (d: any) => string; meta: (d: any) => string; staffOnly?: boolean }[] = [
        { name: 'Articles', slug: 'posts', path: `/posts?where[or][0][title][like]=${enc}&where[or][1][slug][like]=${enc}&limit=6&depth=0&draft=true&sort=-updatedAt&select[title]=true&select[_status]=true`, label: (d) => d.title || 'Untitled', meta: status },
        { name: 'Funding programs', slug: 'funding-programs', path: `/funding-programs?where[name][like]=${enc}&limit=3&depth=0&select[name]=true`, label: (d) => d.name || 'Program', meta: () => 'Funding Finder' },
        { name: 'Pages', slug: 'pages', path: `/pages?where[title][like]=${enc}&limit=3&depth=0&draft=true&select[title]=true&select[_status]=true`, label: (d) => d.title || 'Page', meta: status, staffOnly: true },
        { name: 'Sections', slug: 'categories', path: `/categories?where[title][like]=${enc}&limit=3&depth=0&select[title]=true`, label: (d) => d.title || 'Section', meta: () => 'Category', staffOnly: true },
      ]
      const wanted = sources.filter((s) => !(publisherOnly && s.staffOnly))
      const results = await Promise.all(wanted.map((s) => get(s.path)))
      if (ctl.signal.aborted) return
      const out: Group[] = []
      wanted.forEach((s, i) => {
        const hits = results[i].map((d: any) => ({ label: s.label(d), meta: s.meta(d), href: `${admin}/collections/${s.slug}/${d.id}` }))
        if (hits.length) out.push({ name: s.name, hits })
      })
      const low = term.toLowerCase()
      const go = places.filter((p) => p.label.toLowerCase().includes(low)).slice(0, 5)
      if (go.length) out.push({ name: 'Go to', hits: go })
      setGroups(out)
      setSel(0)
      setBusy(false)
    }, 220)
    return () => {
      ctl.abort()
      clearTimeout(t)
    }
  }, [q, open, api, admin, places, publisherOnly])

  const flat = groups.flatMap((g) => g.hits)
  const go = (h?: Hit) => {
    if (!h) return
    close()
    router.push(h.href)
  }
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSel((s) => Math.min(s + 1, Math.max(flat.length - 1, 0)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSel((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(flat[sel])
    } else if (e.key === 'Tab') {
      // Keep focus inside the search box while it is open.
      e.preventDefault()
      inputRef.current?.focus()
    }
  }

  const here = (href: string) => (href === admin ? pathname === admin || pathname === `${admin}/` : pathname.startsWith(href))
  const newsHref = `${admin}/collections/posts?${NEWS_WHERE}`
  let i = -1

  return (
    <div className="csme-quick">
      <Link href={`${admin}/new`} className="csme-quick__new" prefetch={false}>
        <Icon d="M12 5v14M5 12h14" />
        New…
      </Link>
      <button type="button" className="csme-quick__find" onClick={openFind} aria-haspopup="dialog">
        <Icon d="M11 4.5a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM20 20l-4-4" />
        <span className="csme-quick__find-t">Find anything</span>
        <kbd>Ctrl K</kbd>
      </button>
      <Link href={admin} className={`csme-quick__link${here(admin) ? ' is-on' : ''}`} prefetch={false} aria-current={here(admin) ? 'page' : undefined}>
        <Icon d="M4 11l8-6 8 6v8a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z" />
        Today
      </Link>
      <Link href={newsHref} className="csme-quick__link" prefetch={false}>
        <Icon d="M5 5h11v14H6a1 1 0 01-1-1V5zM16 9h3v9a1 1 0 01-1 1h-2M8 9h5M8 12h5M8 15h3" />
        News
      </Link>

      {open && typeof document !== 'undefined'
        ? createPortal(
        <div className="csme-find" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="csme-find__box" role="dialog" aria-modal="true" aria-label="Find anything" ref={dialogRef} onKeyDown={onListKey}>
            <label className="csme-find__bar">
              <Icon d="M11 4.5a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM20 20l-4-4" />
              <span className="csme-sr">Search the CMS</span>
              <input
                ref={inputRef}
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles, issues, pages, sections…"
                autoComplete="off"
                aria-controls="csme-find-list"
                aria-activedescendant={flat.length ? `csme-find-${sel}` : undefined}
              />
              <kbd>Esc</kbd>
            </label>
            <div className="csme-find__list" id="csme-find-list" role="listbox" aria-label="Results">
              {q.trim().length < 2 ? (
                <p className="csme-find__hint">Type at least 2 letters. Use ↑ ↓ to move and Enter to open.</p>
              ) : busy && !groups.length ? (
                <p className="csme-find__hint">Searching…</p>
              ) : !groups.length ? (
                <p className="csme-find__hint">Nothing found for “{q.trim()}”.</p>
              ) : (
                groups.map((g) => (
                  <div key={g.name} role="group" aria-label={g.name}>
                    <div className="csme-find__group">{g.name}</div>
                    {g.hits.map((h) => {
                      i += 1
                      const n = i
                      return (
                        <a
                          key={h.href}
                          id={`csme-find-${n}`}
                          role="option"
                          aria-selected={n === sel}
                          href={h.href}
                          className={`csme-find__hit${n === sel ? ' is-sel' : ''}`}
                          onMouseEnter={() => setSel(n)}
                          onClick={(e) => {
                            e.preventDefault()
                            go(h)
                          }}
                        >
                          <span className="csme-find__label">{h.label}</span>
                          {h.meta ? <span className="csme-find__meta">{h.meta}</span> : null}
                        </a>
                      )
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>,
            document.body,
          )
        : null}
    </div>
  )
}

export default NavQuick
