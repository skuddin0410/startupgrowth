'use client'

import { useConfig, useForm, useFormFields } from '@payloadcms/ui'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { AI_ASSIST_FOR_EVERYONE, turnAiDemoOff, useAiAssist } from './aiDemo'
import { IMPORT_STATUS_EVENT } from './editor/AiTidy'

/**
 * "AI assist" box in the article sidebar (demo: see aiDemo.ts).
 *
 * A few seconds after the headline and enough article text are in, Claude (Sonnet 5.5) reads them and:
 *   - writes the Summary, if the Summary is empty;
 *   - picks ONE section from the existing sections, if no section is set;
 *   - picks up to 5 tags from the existing tags, if no tags are set.
 * Anything already filled in is left alone; the suggestion is shown with a "Use this" button instead.
 * "Suggest again" asks once more. Nothing is published: it only fills the fields, like typing them.
 */

type Id = number | string
type Ref = { id: Id; title?: string }
type Result = { summary: string; category: Ref | null; tags: Ref[] }
type Lex = { type?: string; text?: string; children?: Lex[] }

const MIN_WORDS = 80
const WAIT_MS = 3500

const plain = (value: unknown): string => {
  const parts: string[] = []
  const walk = (n: Lex | undefined) => {
    if (!n || typeof n !== 'object') return
    if (typeof n.text === 'string') parts.push(n.text)
    if (n.type === 'linebreak') parts.push(' ')
    if (Array.isArray(n.children)) {
      n.children.forEach(walk)
      if (['paragraph', 'listitem', 'heading', 'quote'].includes(String(n.type))) parts.push('\n\n')
    }
  }
  walk((value as { root?: Lex } | null)?.root)
  return parts.join('').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
}

const summaryValue = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        textStyle: '',
        children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      },
    ],
  },
})

const ids = (v: unknown): Id[] =>
  (Array.isArray(v) ? v : [])
    .map((x) => (x && typeof x === 'object' ? ((x as { id?: Id; value?: Id }).id ?? (x as { value?: Id }).value) : (x as Id)))
    .filter((x): x is Id => x !== undefined && x !== null && x !== '')

const box: React.CSSProperties = {
  marginBottom: 20,
  padding: 12,
  border: '1px solid var(--theme-elevation-150)',
  borderLeft: '3px solid #d7262e',
  borderRadius: 6,
  background: 'var(--theme-elevation-50)',
  fontSize: 13,
}
const h: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700, marginBottom: 6 }
const row: React.CSSProperties = { margin: '8px 0 0' }
const lbl: React.CSSProperties = { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: 'var(--theme-elevation-500)' }
const btn: React.CSSProperties = {
  marginTop: 4,
  padding: '3px 9px',
  fontSize: 12,
  border: '1px solid var(--theme-elevation-250)',
  borderRadius: 4,
  background: 'var(--theme-elevation-0)',
  color: 'var(--theme-text)',
  cursor: 'pointer',
}
const done: React.CSSProperties = { fontSize: 12, color: '#1a7f37', marginLeft: 6 }

export const AiAssist = () => {
  const on = useAiAssist()
  const { config } = useConfig()
  const api = (((config as { routes?: { api?: string } }).routes?.api) || '/api').replace(/\/$/, '')
  const { dispatchFields, setModified } = useForm()

  const title = useFormFields(([f]) => f.title?.value) as string | undefined
  const content = useFormFields(([f]) => f.content?.value)
  const summary = useFormFields(([f]) => f.summary?.value)
  const categories = useFormFields(([f]) => f.categories?.value)
  const tags = useFormFields(([f]) => f.tags?.value)

  const text = plain(content)
  const words = text ? text.split(/\s+/).length : 0
  const summaryEmpty = !plain(summary)
  const catsEmpty = ids(categories).length === 0
  const tagsEmpty = ids(tags).length === 0

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [applied, setApplied] = useState<{ summary?: boolean; category?: boolean; tags?: boolean }>({})
  const ranOnce = useRef(false)
  const latest = useRef({ summaryEmpty, catsEmpty, tagsEmpty })
  latest.current = { summaryEmpty, catsEmpty, tagsEmpty }

  const set = useCallback(
    (path: string, value: unknown, alsoInitial = false) => {
      dispatchFields({ type: 'UPDATE', path, value, ...(alsoInitial ? { initialValue: value } : {}) } as never)
      setModified(true)
    },
    [dispatchFields, setModified],
  )

  const applySummary = useCallback(
    (s: string) => {
      // initialValue too, so the Summary editor shows the new text straight away.
      set('summary', summaryValue(s), true)
      set('excerpt', s)
      setApplied((a) => ({ ...a, summary: true }))
    },
    [set],
  )
  const applyCategory = useCallback(
    (c: Ref) => {
      set('categories', [c.id])
      set('primaryCategory', c.id)
      setApplied((a) => ({ ...a, category: true }))
    },
    [set],
  )
  const applyTags = useCallback(
    (t: Ref[]) => {
      set('tags', t.map((x) => x.id))
      setApplied((a) => ({ ...a, tags: true }))
    },
    [set],
  )

  // Current headline and text for a run started from a timer or an event.
  const now = useRef({ title, text })
  now.current = { title, text }

  // What was filled in automatically. A save that was already on its way when the AI answered (the
  // CMS autosaves every few seconds, e.g. right after a document import) can come back with the old,
  // empty values and wipe these; they are checked again a few times and put back if that happened.
  const filled = useRef<{ summary?: string; category?: Ref; tags?: Ref[] }>({})
  const keepFilled = useCallback(() => {
    for (const ms of [2500, 5000, 8000, 12000]) {
      setTimeout(() => {
        const f = filled.current
        const st = latest.current
        if (f.summary && st.summaryEmpty) applySummary(f.summary)
        if (f.category && st.catsEmpty) applyCategory(f.category)
        if (f.tags?.length && st.tagsEmpty) applyTags(f.tags)
      }, ms)
    }
  }, [applySummary, applyCategory, applyTags])

  const run = useCallback(
    async (_auto: boolean) => {
      setBusy(true)
      setError('')
      try {
        const r = await fetch(`${api}/ai-assist/article`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: now.current.title || '', text: now.current.text }),
        })
        const j = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(j.error || 'The AI did not answer.')
        const res: Result = { summary: String(j.summary || ''), category: j.category || null, tags: Array.isArray(j.tags) ? j.tags : [] }
        setResult(res)
        setApplied({})
        // Fill only what is still empty; the rest stays a suggestion.
        const st = latest.current
        filled.current = {}
        if (st.summaryEmpty && res.summary) {
          applySummary(res.summary)
          filled.current.summary = res.summary
        }
        if (st.catsEmpty && res.category) {
          applyCategory(res.category)
          filled.current.category = res.category
        }
        if (st.tagsEmpty && res.tags.length) {
          applyTags(res.tags)
          filled.current.tags = res.tags
        }
        keepFilled()
      } catch (e) {
        setError((e as Error).message)
      } finally {
        setBusy(false)
      }
    },
    [api, applySummary, applyCategory, applyTags, keepFilled],
  )

  // Automatic first run, once the headline and enough text are in and something is still empty.
  const ready = on && Boolean(title && title.trim().length >= 10) && words >= MIN_WORDS
  const needs = summaryEmpty || catsEmpty || tagsEmpty
  useEffect(() => {
    if (!ready || !needs || ranOnce.current || busy) return
    const t = setTimeout(() => {
      if (ranOnce.current) return
      ranOnce.current = true
      void run(true)
    }, WAIT_MS)
    return () => clearTimeout(t)
  }, [ready, needs, busy, run, title, words])

  // A document was just imported (Import a document box, or a link pasted in the article): fill in the
  // summary, section and tags straight away instead of waiting.
  const runRef = useRef(run)
  runRef.current = run
  useEffect(() => {
    if (!on) return
    let t: ReturnType<typeof setTimeout> | undefined
    const onImport = (e: Event) => {
      const st = (e as CustomEvent).detail as { kind?: string } | null
      if (st?.kind !== 'done') return
      clearTimeout(t)
      t = setTimeout(() => {
        const l = latest.current
        if (!(l.summaryEmpty || l.catsEmpty || l.tagsEmpty)) return
        ranOnce.current = true
        void runRef.current(true)
      }, 1500)
    }
    window.addEventListener(IMPORT_STATUS_EVENT, onImport)
    return () => {
      clearTimeout(t)
      window.removeEventListener(IMPORT_STATUS_EVENT, onImport)
    }
  }, [on])

  if (!on) return null

  return (
    <div style={box}>
      <div style={h}>
        <span>✨ AI assist{AI_ASSIST_FOR_EVERYONE ? '' : ' (demo)'}</span>
        {AI_ASSIST_FOR_EVERYONE ? null : (
          <button
            type="button"
            style={{ ...btn, marginTop: 0, fontSize: 11 }}
            title="Turn the AI assist demo off in this browser"
            onClick={() => {
              turnAiDemoOff()
              window.location.reload()
            }}
          >
            Turn off
          </button>
        )}
      </div>

      {!result && !busy && !error && (
        <div style={{ color: 'var(--theme-elevation-600)' }}>
          {words < MIN_WORDS || !title
            ? `Add the headline and the article text (at least ${MIN_WORDS} words). A summary, a section and tags are then filled in for you.`
            : needs
              ? 'Reading the article…'
              : 'Summary, section and tags are already filled in.'}
        </div>
      )}
      {busy && <div>Reading the article…</div>}
      {error && <div style={{ color: '#b42318' }}>{error}</div>}

      {result && (
        <>
          {result.summary && (
            <div style={row}>
              <div style={lbl}>Summary</div>
              <div>{result.summary}</div>
              {applied.summary ? (
                <span style={done}>✓ Added to Summary</span>
              ) : (
                <button type="button" style={btn} onClick={() => applySummary(result.summary)}>
                  Use this summary
                </button>
              )}
            </div>
          )}
          <div style={row}>
            <div style={lbl}>Section</div>
            <div>{result.category ? result.category.title : 'No good match'}</div>
            {result.category &&
              (applied.category ? (
                <span style={done}>✓ Set as the section</span>
              ) : (
                <button type="button" style={btn} onClick={() => result.category && applyCategory(result.category)}>
                  Use this section
                </button>
              ))}
          </div>
          <div style={row}>
            <div style={lbl}>Tags</div>
            <div>{result.tags.length ? result.tags.map((t) => t.title).join(', ') : 'No matching tags'}</div>
            {result.tags.length > 0 &&
              (applied.tags ? (
                <span style={done}>✓ Tags added</span>
              ) : (
                <button type="button" style={btn} onClick={() => applyTags(result.tags)}>
                  Use these tags
                </button>
              ))}
          </div>
        </>
      )}

      {(result || error) && !busy && (
        <button type="button" style={{ ...btn, marginTop: 10 }} onClick={() => void run(false)}>
          Suggest again
        </button>
      )}
    </div>
  )
}
