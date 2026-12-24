'use client'

import { useConfig, useField } from '@payloadcms/ui'
import React, { useEffect, useRef, useState } from 'react'

import { requestAlt, useAiAssist } from './aiDemo'

/**
 * Under "Featured image" in the article sidebar: the picked image's Alt text and Image courtesy, editable
 * right here instead of in the media library. They are saved straight onto that image (the Media file's
 * own alt / credit fields) when you leave each box, so the website keeps reading them from the same place.
 */
type Id = number | string
const idOf = (v: unknown): Id | undefined =>
  v && typeof v === 'object' ? ((v as { id?: Id }).id ?? undefined) : ((v as Id | undefined) ?? undefined)

type Status = 'idle' | 'saving' | 'saved' | 'error'

const box: React.CSSProperties = {
  marginTop: -8,
  marginBottom: 20,
  padding: '12px 12px 10px',
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 6,
  background: 'var(--theme-elevation-50)',
}
const label: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, margin: '0 0 4px' }
const input: React.CSSProperties = {
  width: '100%',
  padding: '7px 9px',
  fontSize: 13,
  border: '1px solid var(--theme-elevation-200)',
  borderRadius: 4,
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-text)',
  marginBottom: 10,
}
const hint: React.CSSProperties = { fontSize: 11, color: 'var(--theme-elevation-500)', margin: '-6px 0 10px' }

export const FeaturedImageDetails = () => {
  const { config } = useConfig()
  const api = (((config as { routes?: { api?: string } }).routes?.api) || '/api').replace(/\/$/, '')
  const { value } = useField<unknown>({ path: 'featuredImage' })
  const mediaId = idOf(value)

  const [alt, setAlt] = useState('')
  const [credit, setCredit] = useState('')
  const [loaded, setLoaded] = useState<{ alt: string; credit: string } | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const current = useRef<Id | undefined>(undefined)
  const ai = useAiAssist()
  const [writing, setWriting] = useState(false)

  useEffect(() => {
    current.current = mediaId
    setLoaded(null)
    setStatus('idle')
    if (mediaId === undefined || mediaId === null || mediaId === '') return
    let off = false
    fetch(`${api}/media/${mediaId}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => {
        if (off || !doc) return
        const a = typeof doc.alt === 'string' ? doc.alt : ''
        const c = typeof doc.credit === 'string' ? doc.credit : ''
        setAlt(a)
        setCredit(c)
        setLoaded({ alt: a, credit: c })
      })
      .catch(() => undefined)
    return () => {
      off = true
    }
  }, [api, mediaId])

  // AI assist (demo): an image without alt text gets one written for it. The courtesy stays manual.
  useEffect(() => {
    if (!ai || !loaded || loaded.alt || mediaId === undefined || mediaId === null || mediaId === '') return
    const id = mediaId
    let off = false
    setWriting(true)
    requestAlt(api, id)
      .then((a) => {
        if (off || !a || current.current !== id) return
        setAlt(a)
        setLoaded((l) => (l ? { ...l, alt: a } : l))
        setStatus('saved')
      })
      .finally(() => {
        if (!off) setWriting(false)
      })
    return () => {
      off = true
    }
  }, [ai, api, loaded, mediaId])

  if (mediaId === undefined || mediaId === null || mediaId === '') return null

  const save = async () => {
    if (!loaded) return
    const next = { alt: alt.trim(), credit: credit.trim() }
    if (next.alt === loaded.alt && next.credit === loaded.credit) return
    const id = current.current
    setStatus('saving')
    try {
      const r = await fetch(`${api}/media/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      })
      if (!r.ok) throw new Error(String(r.status))
      if (current.current === id) {
        setLoaded(next)
        setStatus('saved')
      }
    } catch {
      if (current.current === id) setStatus('error')
    }
  }

  return (
    <div style={box}>
      <label style={label} htmlFor="featured-image-alt">
        Alt text (describe the image)
      </label>
      <input
        id="featured-image-alt"
        style={input}
        type="text"
        value={alt}
        disabled={!loaded}
        placeholder="e.g. Jane Doe, CEO of Acme, speaking at the summit"
        onChange={(e) => {
          setAlt(e.target.value)
          setStatus('idle')
        }}
        onBlur={save}
      />
      <label style={label} htmlFor="featured-image-credit">
        Image courtesy
      </label>
      <input
        id="featured-image-credit"
        style={input}
        type="text"
        value={credit}
        disabled={!loaded}
        placeholder="e.g. Image courtesy: Canva"
        onChange={(e) => {
          setCredit(e.target.value)
          setStatus('idle')
        }}
        onBlur={save}
      />
      <p style={hint}>
        {writing
          ? 'AI is writing the alt text…'
          : status === 'saving'
          ? 'Saving…'
          : status === 'saved'
            ? 'Saved to the image ✓'
            : status === 'error'
              ? 'Could not save. Try again, or edit the image in the media library.'
              : 'Saved to the image when you click out of the box.'}
      </p>
    </div>
  )
}
