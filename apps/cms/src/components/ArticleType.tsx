'use client'

import { useConfig, useDocumentInfo, useField } from '@payloadcms/ui'
import { useSearchParams } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

/**
 * Top of the article editor: "This is: An article | News". News simply files the article in
 * the Latest News section (and makes it the main section); Article takes it out again. Opening the editor
 * from New… → News (?type=news) starts it as News. It only sets the existing Sections fields.
 */
const NEWS_SLUG = 'latest-news'

type Id = number | string
const idOf = (v: unknown): Id | undefined => (v && typeof v === 'object' ? ((v as { id?: Id; value?: Id }).id ?? (v as { value?: Id }).value) : (v as Id | undefined))

export const ArticleType = () => {
  const { config } = useConfig()
  const { id } = useDocumentInfo()
  const params = useSearchParams()
  const api = (((config as { routes?: { api?: string } }).routes?.api) || '/api').replace(/\/$/, '')
  const cats = useField<unknown[]>({ path: 'categories' })
  const primary = useField<unknown>({ path: 'primaryCategory' })
  const [newsId, setNewsId] = useState<Id | null>(null)
  const started = useRef(false)

  useEffect(() => {
    let off = false
    fetch(`${api}/categories?where[slug][equals]=${NEWS_SLUG}&limit=1&depth=0&select[slug]=true`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const found = j?.docs?.[0]?.id
        if (!off && found !== undefined) setNewsId(found)
      })
      .catch(() => undefined)
    return () => {
      off = true
    }
  }, [api])

  const list = (Array.isArray(cats.value) ? cats.value : []).map(idOf).filter((v): v is Id => v !== undefined && v !== null)
  const isNews = newsId !== null && list.some((v) => String(v) === String(newsId))

  const setNews = (on: boolean) => {
    if (newsId === null) return
    if (on && !isNews) {
      cats.setValue([newsId, ...list])
      primary.setValue(newsId)
    }
    if (!on && isNews) {
      const rest = list.filter((v) => String(v) !== String(newsId))
      cats.setValue(rest)
      if (String(idOf(primary.value)) === String(newsId)) primary.setValue(rest[0] ?? null)
    }
  }

  // New article opened from New… → News.
  useEffect(() => {
    if (started.current || id || newsId === null) return
    started.current = true
    if (params?.get('type') === 'news') setNews(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newsId, id])

  return (
    <div className="csme-type">
      <span className="csme-type__label" id="csme-type-l">
        This is
      </span>
      <div className="csme-type__seg" role="radiogroup" aria-labelledby="csme-type-l">
        <button type="button" role="radio" aria-checked={!isNews} className={!isNews ? 'is-on' : ''} onClick={() => setNews(false)} disabled={newsId === null}>
          An article
        </button>
        <button type="button" role="radio" aria-checked={isNews} className={isNews ? 'is-on' : ''} onClick={() => setNews(true)} disabled={newsId === null}>
          News (press release)
        </button>
      </div>
      <span className="csme-type__hint">{isNews ? 'Filed in Latest News. Add the press release link under Extras if you have it.' : 'Features, how-tos, interviews and opinion. Pick its section in the right column.'}</span>
    </div>
  )
}

export default ArticleType
