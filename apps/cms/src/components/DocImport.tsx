'use client'

import React, { useEffect, useState } from 'react'

import { useAiAssist } from './aiDemo'
import { IMPORT_EVENT, IMPORT_STATUS_EVENT, isDocLink, type ImportRequest } from './editor/AiTidy'

/**
 * "Import a document" box in the article sidebar, under AI assist (demo: see aiDemo.ts).
 *
 * Paste into it:
 *   - a Google Docs / Google Drive link (Google Doc or Word file shared as "Anyone with the link"),
 *   - a link to a PDF (in Drive or anywhere public), read by Claude (Sonnet 5.5),
 *   - or the document itself, copied from Word or Google Docs (tables included).
 * The article editor (components/editor/AiTidy.tsx) does the work: it fetches or cleans the content,
 * fills an empty headline from a document's first line and adds the text at the end of the article.
 */

type Status = { kind: 'busy' | 'done' | 'error'; text: string } | null

const box: React.CSSProperties = {
  marginBottom: 20,
  padding: 12,
  border: '1px solid var(--theme-elevation-150)',
  borderLeft: '3px solid #1f6feb',
  borderRadius: 6,
  background: 'var(--theme-elevation-50)',
  fontSize: 13,
}
const area: React.CSSProperties = {
  width: '100%',
  minHeight: 62,
  marginTop: 6,
  padding: '8px 10px',
  fontSize: 13,
  lineHeight: 1.45,
  border: '1px dashed var(--theme-elevation-300)',
  borderRadius: 6,
  background: 'var(--theme-elevation-0)',
  color: 'var(--theme-text)',
  resize: 'vertical',
  fontFamily: 'inherit',
}
const btn: React.CSSProperties = {
  marginTop: 6,
  padding: '3px 9px',
  fontSize: 12,
  border: '1px solid var(--theme-elevation-250)',
  borderRadius: 4,
  background: 'var(--theme-elevation-0)',
  color: 'var(--theme-text)',
  cursor: 'pointer',
}

export const DocImport = () => {
  const on = useAiAssist()
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<Status>(null)

  useEffect(() => {
    const onStatus = (e: Event) => setStatus(((e as CustomEvent).detail as Status) || null)
    window.addEventListener(IMPORT_STATUS_EVENT, onStatus)
    return () => window.removeEventListener(IMPORT_STATUS_EVENT, onStatus)
  }, [])

  if (!on) return null

  const send = (req: ImportRequest) => {
    window.dispatchEvent(new CustomEvent(IMPORT_EVENT, { detail: req }))
    setValue('')
  }

  const busy = status?.kind === 'busy'
  const colour = status?.kind === 'error' ? '#b42318' : status?.kind === 'done' ? '#1a7f37' : 'var(--theme-elevation-700)'

  return (
    <div style={box}>
      <div style={{ fontWeight: 700 }}>📄 Import a document</div>
      <textarea
        style={area}
        value={value}
        disabled={busy}
        aria-label="Paste your document, document link, or PDF link here"
        placeholder="Paste your document, document link, or PDF link here"
        onChange={(e) => setValue(e.target.value)}
        onPaste={(e) => {
          const text = (e.clipboardData.getData('text/plain') || '').trim()
          const html = e.clipboardData.getData('text/html') || ''
          // A link: fetched straight away. Copied content: goes into the article as it is.
          if (isDocLink(text)) {
            e.preventDefault()
            send({ url: text })
          } else if (html || text.length > 200) {
            e.preventDefault()
            send({ html, text })
          }
        }}
      />
      {value.trim() ? (
        <button
          type="button"
          style={btn}
          disabled={busy}
          onClick={() => (isDocLink(value) ? send({ url: value.trim() }) : send({ text: value }))}
        >
          {isDocLink(value) ? 'Fetch this document' : 'Add to the article'}
        </button>
      ) : null}
      <div style={{ marginTop: 6, fontSize: 12, color: status ? colour : 'var(--theme-elevation-500)' }}>
        {status
          ? status.text
          : 'Google Docs and Word files in Drive (shared with "Anyone with the link"), PDF links, or copied text with tables. A document fills an empty headline; the text goes at the end of the article.'}
      </div>
    </div>
  )
}
