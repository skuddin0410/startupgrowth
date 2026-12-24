'use client'

import Link from 'next/link'
import React, { useRef, useState } from 'react'

export type WorkRow = { id: string; title: string; img?: string; meta: string; href: string; action: string; view?: string; warn?: boolean }

/** "Your work" on the Today screen: Drafts, Scheduled and Recently published, as tabs. */
export const WorkTabs = ({ drafts, scheduled, published, allHref }: { drafts: WorkRow[]; scheduled: WorkRow[]; published: WorkRow[]; allHref: string }) => {
  const tabs = [
    { key: 'drafts', label: 'Drafts', rows: drafts, empty: 'No drafts. Everything is published.' },
    { key: 'scheduled', label: 'Scheduled', rows: scheduled, empty: 'Nothing scheduled. Use “Schedule Publish” in an article to set a time.' },
    { key: 'published', label: 'Recently published', rows: published, empty: 'Nothing published yet.' },
  ]
  const [tab, setTab] = useState(drafts.length ? 0 : 2)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1
    if (n < 0) return
    e.preventDefault()
    setTab(n)
    refs.current[n]?.focus()
  }
  const cur = tabs[tab]

  return (
    <section className="csme-panel csme-work" aria-labelledby="csme-work-h">
      <div className="csme-panel__head">
        <h2 id="csme-work-h" className="csme-panel__title">
          Your work
        </h2>
        <Link className="csme-link" href={allHref} prefetch={false}>
          All articles →
        </Link>
      </div>
      <div className="csme-work__tabs" role="tablist" aria-label="Your work">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`csme-work-tab-${t.key}`}
            aria-selected={i === tab}
            aria-controls="csme-work-panel"
            tabIndex={i === tab ? 0 : -1}
            className={i === tab ? 'is-on' : ''}
            onClick={() => setTab(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {t.key !== 'published' ? <span className="csme-work__n">{t.rows.length}</span> : null}
          </button>
        ))}
      </div>
      <div id="csme-work-panel" role="tabpanel" aria-labelledby={`csme-work-tab-${cur.key}`}>
        {cur.rows.length ? (
          <ul className="csme-work__list">
            {cur.rows.map((r) => (
              <li key={r.id}>
                <span className="csme-work__img" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.img ? <img src={r.img} alt="" loading="lazy" /> : null}
                </span>
                <div className="csme-work__text">
                  <Link href={r.href} className="csme-work__title" prefetch={false}>
                    {r.title}
                  </Link>
                  <span className={`csme-work__meta${r.warn ? ' is-warn' : ''}`}>{r.meta}</span>
                </div>
                <span className="csme-work__acts">
                  <Link href={r.href} prefetch={false}>
                    {r.action}
                  </Link>
                  {r.view ? (
                    <a href={r.view} target="_blank" rel="noopener noreferrer">
                      View ↗
                    </a>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="csme-panel__empty">{cur.empty}</p>
        )}
      </div>
    </section>
  )
}

export default WorkTabs
