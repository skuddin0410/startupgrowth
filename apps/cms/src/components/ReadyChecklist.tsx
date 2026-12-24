'use client'

import { useFormFields } from '@payloadcms/ui'
import React from 'react'

import { MUST_HAVES, missingMustHaves } from '../admin/mustHaves'

/**
 * Sidebar on the article editor: "Ready to publish?". Ticks off the must-haves as they are filled in.
 * Publishing is blocked on the server until all are done (collections/Posts.ts, requireMustHaves);
 * this panel just shows what is left and where to find it.
 */
export const ReadyChecklist = () => {
  const values = useFormFields(([fields]) => ({
    title: fields?.title?.value,
    excerpt: fields?.excerpt?.value,
    summary: fields?.summary?.value,
    featuredImage: fields?.featuredImage?.value,
    content: fields?.content?.value,
    categories: fields?.categories?.value,
    primaryCategory: fields?.primaryCategory?.value,
    useLegacyHtml: fields?.useLegacyHtml?.value,
    legacyHtml: fields?.legacyHtml?.value,
  }))
  const missing = missingMustHaves(values as Record<string, unknown>)
  const done = MUST_HAVES.length - missing.length
  const ready = missing.length === 0

  return (
    <section className={`csme-ready${ready ? ' is-ready' : ''}`} aria-labelledby="csme-ready-h">
      <h3 id="csme-ready-h" className="csme-ready__title">
        Ready to publish?
      </h3>
      <p className="csme-ready__count" aria-live="polite">
        {ready ? 'All set. You can publish.' : `${done} of ${MUST_HAVES.length} done. Publish unlocks when all are done.`}
      </p>
      <span className="csme-ready__bar" aria-hidden>
        <span style={{ width: `${(done / MUST_HAVES.length) * 100}%` }} />
      </span>
      <ul className="csme-ready__list">
        {MUST_HAVES.map((m) => {
          const ok = !missing.includes(m.key)
          return (
            <li key={m.key} className={ok ? 'is-ok' : 'is-todo'}>
              <span className="csme-ready__mark" aria-hidden>
                {ok ? '✓' : '!'}
              </span>
              <span>
                {m.label}
                {ok ? <span className="csme-sr"> (done)</span> : <span className="csme-ready__where"> · {m.where}</span>}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default ReadyChecklist
