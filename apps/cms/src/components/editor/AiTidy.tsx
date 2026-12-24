'use client'
/**
 * AI assist (demo, see components/aiDemo.ts) inside the article editor:
 *
 * 1. Tidy on paste. Text pasted from Word, Google Docs or an email is cleaned up right away:
 *    empty lines between paragraphs removed, double spaces and stray tabs collapsed, leading/trailing
 *    spaces trimmed, indents and justified/centred alignment reset, and short all-bold lines turned into
 *    section headings (H2). It only runs after a paste, never while typing, and Undo reverts it.
 * 2. Alt text for images. When an image without alt text is put in the article, Claude (Sonnet 5.5) writes
 *    one and saves it on the image (the website uses it). "Image courtesy" stays for the editor to fill.
 * 3. Import from a document link. Pasting just a Google Docs / Google Drive link (a Google Doc or a
 *    Word file shared as "Anyone with the link") fetches the document instead of pasting the link: its
 *    first line fills an empty Headline and the rest goes into the article where the cursor is, then
 *    the tidy above runs on it. See endpoints/importDoc.ts.
 */
import { useConfig, useForm, useFormFields } from '@payloadcms/ui'
import { createClientFeature } from '@payloadcms/richtext-lexical/client'
import {
  $getRoot,
  $getSelection,
  $isElementNode,
  $isLineBreakNode,
  $isRangeSelection,
  $isTextNode,
  $parseSerializedNode,
  COMMAND_PRIORITY_HIGH,
  COMMAND_PRIORITY_LOW,
  PASTE_COMMAND,
  type ElementNode,
  type LexicalEditor,
  type LexicalNode,
  type TextNode,
} from '@payloadcms/richtext-lexical/lexical'
import { $createHeadingNode } from '@payloadcms/richtext-lexical/lexical/rich-text'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import { useCallback, useEffect, useRef, useState } from 'react'

import { requestAlt, useAiAssist } from '../aiDemo'

const ENDS_LIKE_SENTENCE = /[.,;:!]["”’)]?$/

/** Plain paragraphs (not lists, quotes, images…) at the top level of the article. */
const isParagraph = (n: LexicalNode): n is ElementNode => n.getType() === 'paragraph' && $isElementNode(n)

function tidy(editor: LexicalEditor) {
  editor.update(
    () => {
      const sel = $getSelection()
      const caretKey = $isRangeSelection(sel) ? sel.anchor.getNode().getTopLevelElement()?.getKey() : undefined
      const top = $getRoot().getChildren()

      for (const block of top) {
        if (!$isElementNode(block)) continue
        const isPara = isParagraph(block)
        const isHeading = block.getType() === 'heading'
        if (!isPara && !isHeading) continue

        // Text: no double spaces, tabs or non-breaking spaces; nothing dangling at the ends.
        const texts = block.getAllTextNodes() as TextNode[]
        for (const t of texts) {
          const v = t.getTextContent()
          const clean = v.replace(/[\t ]+/g, ' ').replace(/ {2,}/g, ' ')
          if (clean !== v) t.setTextContent(clean)
        }
        // Line breaks at the start or end of a paragraph are just empty space.
        let kids = block.getChildren()
        while (kids.length && $isLineBreakNode(kids[0])) {
          kids[0].remove()
          kids = block.getChildren()
        }
        while (kids.length && $isLineBreakNode(kids[kids.length - 1])) {
          kids[kids.length - 1].remove()
          kids = block.getChildren()
        }
        const first = block.getFirstChild()
        const last = block.getLastChild()
        if ($isTextNode(first) && /^\s/.test(first.getTextContent())) first.setTextContent(first.getTextContent().replace(/^\s+/, ''))
        if ($isTextNode(last) && /\s$/.test(last.getTextContent())) last.setTextContent(last.getTextContent().replace(/\s+$/, ''))

        // Left aligned, no indent (pasted documents often come justified or indented).
        if (block.getIndent() !== 0) block.setIndent(0)
        const fmt = block.getFormatType()
        if (fmt === 'justify' || fmt === 'start' || fmt === 'left') block.setFormat('')

        if (!isPara) continue
        const text = block.getTextContent().trim()

        // Empty paragraph (blank line from the paste): removed, unless the cursor is in it or it
        // holds something that isn't text (an image, an embed).
        const onlyText = block.getChildren().every((c) => $isTextNode(c) || $isLineBreakNode(c))
        if (!text && onlyText && block.getKey() !== caretKey && top.length > 1) {
          block.remove()
          continue
        }

        // A short line that is all bold and doesn't end like a sentence was meant as a heading.
        const textKids = block.getChildren().filter($isTextNode) as TextNode[]
        const allBold = textKids.length > 0 && textKids.every((t) => !t.getTextContent().trim() || t.hasFormat('bold'))
        if (allBold && onlyText && text.length >= 3 && text.length <= 110 && !ENDS_LIKE_SENTENCE.test(text) && block.getNextSibling()) {
          const heading = $createHeadingNode('h2')
          for (const t of textKids) if (t.hasFormat('bold')) t.toggleFormat('bold')
          for (const c of block.getChildren()) heading.append(c)
          block.replace(heading)
        }
      }
    },
    { tag: 'csme-tidy' },
  )
}

/** A document link: Google Docs / Drive, or any https link to a PDF (the whole paste is just the link). */
const DOC_LINK = /^https:\/\/(docs|drive)\.google\.com\/(document\/(u\/\d+\/)?d\/|file\/(u\/\d+\/)?d\/|open\?id=|uc\?)[\w\-?=&./#%]+$/i
const PDF_LINK = /^https:\/\/[^\s/]+\/[^\s?#]*\.pdf([?#]\S*)?$/i
export const isDocLink = (t: string) => DOC_LINK.test(t.trim()) || PDF_LINK.test(t.trim())

const clip = (e: unknown): DataTransfer | null =>
  e && typeof e === 'object' && 'clipboardData' in e ? (e as ClipboardEvent).clipboardData : null

/** What the import box (components/DocImport.tsx) sends: a link, or copied content. */
export type ImportRequest = { url?: string; html?: string; text?: string }
export const IMPORT_EVENT = 'csme-doc-import'
export const IMPORT_STATUS_EVENT = 'csme-doc-import-status'

type Imported = { title?: string; html?: string; tables?: string[]; images?: number; words?: number; source?: string; cost?: number; error?: string }

type Status = { kind: 'busy' | 'done' | 'error'; text: string } | null

const TABLE_MARK = /^\[\[CSME-TABLE-(\d+)\]\]$/

/** Replace the [[CSME-TABLE-n]] lines from an imported document with Custom HTML blocks holding the tables. */
function placeTables(editor: LexicalEditor, tables: string[]): number {
  let placed = 0
  editor.update(
    () => {
      for (const node of $getRoot().getChildren()) {
        const m = node.getTextContent().trim().match(TABLE_MARK)
        if (!m) continue
        const html = tables[Number(m[1])]
        if (!html) {
          node.remove()
          continue
        }
        const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')
        const block = $parseSerializedNode({ type: 'block', version: 2, format: '', fields: { id, blockName: '', blockType: 'html', html } } as never)
        node.replace(block)
        placed++
      }
    },
    { tag: 'csme-import-tables' },
  )
  return placed
}

type UploadLike = LexicalNode & { getData: () => { value?: unknown; relationTo?: string } }

function AiTidyPlugin() {
  const [editor] = useLexicalComposerContext()
  const on = useAiAssist()
  const { config } = useConfig()
  const api = (((config as { routes?: { api?: string } }).routes?.api) || '/api').replace(/\/$/, '')
  const asked = useRef(new Set<string>())
  const { dispatchFields, setModified } = useForm()
  const title = useFormFields(([f]) => f.title?.value) as string | undefined
  const titleRef = useRef(title)
  titleRef.current = title
  const [status, setStatus] = useState<Status>(null)

  const show = useCallback((st: Status) => {
    setStatus(st)
    window.dispatchEvent(new CustomEvent(IMPORT_STATUS_EVENT, { detail: st }))
  }, [])

  /** Put cleaned content into the article: as a normal paste (so it is tidied), then the tables as blocks. */
  const insert = useCallback(
    (j: Imported, useTitle: boolean) => {
      let headline = false
      if (useTitle && j.title && !String(titleRef.current || '').trim()) {
        dispatchFields({ type: 'UPDATE', path: 'title', value: j.title } as never)
        setModified(true)
        headline = true
      }
      editor.update(() => {
        if (!$isRangeSelection($getSelection())) $getRoot().selectEnd()
      })
      setTimeout(() => {
        const dt = new DataTransfer()
        dt.setData('text/html', j.html || '')
        dt.setData('text/plain', (j.html || '').replace(/<[^>]+>/g, ' '))
        editor.focus()
        editor.dispatchCommand(PASTE_COMMAND, new ClipboardEvent('paste', { clipboardData: dt }))
        const tables = Array.isArray(j.tables) ? j.tables : []
        // The editor has no table element: each table goes in as a Custom HTML block, after the paste lands.
        if (tables.length) setTimeout(() => placeTables(editor, tables), 250)
        const bits = [`${useTitle ? 'Imported' : 'Pasted'} ${j.words || 0} words${j.source ? ` from the ${j.source}` : ''}`]
        if (tables.length) bits.push(`${tables.length} table${tables.length === 1 ? '' : 's'} kept (Custom HTML block${tables.length === 1 ? '' : 's'})`)
        if (headline) bits.push('headline filled in')
        else if (useTitle && j.title) bits.push(`first line "${j.title.slice(0, 60)}" not used, the headline was already filled`)
        if (j.images) bits.push(`${j.images} image${j.images === 1 ? '' : 's'} not copied, add ${j.images === 1 ? 'it' : 'them'} with the image button`)
        if (typeof j.cost === 'number') bits.push(`AI cost about $${j.cost < 0.01 ? j.cost.toFixed(4) : j.cost.toFixed(3)}`)
        show({ kind: 'done', text: bits.join(' · ') + '.' })
      }, 0)
    },
    [editor, dispatchFields, setModified, show],
  )

  const call = useCallback(
    async (body: ImportRequest, busy: string): Promise<Imported | null> => {
      show({ kind: 'busy', text: busy })
      try {
        const res = await fetch(`${api}/ai-assist/import-doc`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const j = (await res.json().catch(() => ({}))) as Imported
        if (!res.ok || !j.html) {
          show({ kind: 'error', text: j.error || 'Could not import that.' })
          return null
        }
        return j
      } catch {
        show({ kind: 'error', text: 'Could not reach the CMS. Try again.' })
        return null
      }
    },
    [api, show],
  )

  // 3. A document link: fetch the document and put its content in the article.
  const importLink = useCallback(
    async (url: string) => {
      const pdf = !/^https:\/\/(docs|drive)\.google\.com\//i.test(url) || /\.pdf([?#]|$)/i.test(url)
      const j = await call({ url }, pdf ? 'Reading the PDF with AI… (up to a minute)' : 'Fetching the document…')
      if (j) insert(j, true)
    },
    [call, insert],
  )

  // 4. Copied content with a table in it: cleaned on the server so the table survives.
  const pasteWithTables = useCallback(
    async (html: string) => {
      const j = await call({ html }, 'Keeping the table…')
      if (j) insert(j, false)
    },
    [call, insert],
  )

  useEffect(() => {
    if (!on) return
    return editor.registerCommand(
      PASTE_COMMAND,
      (e) => {
        const data = clip(e)
        if (!data) return false
        const text = (data.getData('text/plain') || '').trim()
        if (isDocLink(text)) {
          ;(e as ClipboardEvent).preventDefault?.()
          void importLink(text)
          return true
        }
        const html = data.getData('text/html') || ''
        if (/<table\b/i.test(html)) {
          ;(e as ClipboardEvent).preventDefault?.()
          void pasteWithTables(html)
          return true
        }
        return false
      },
      // Before the normal paste and the tidy below.
      COMMAND_PRIORITY_HIGH,
    )
  }, [editor, on, importLink, pasteWithTables])

  // The import box in the right-hand column sends links and copied content here.
  useEffect(() => {
    if (!on) return
    const onImport = (ev: Event) => {
      const d = ((ev as CustomEvent).detail || {}) as ImportRequest
      if (d.url && isDocLink(d.url)) void importLink(d.url.trim())
      else if (d.html && /<table\b/i.test(d.html)) void pasteWithTables(d.html)
      else if (d.html || d.text) {
        insert({ html: d.html || (d.text || '').split(/\n{2,}/).map((p) => `<p>${p.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c] as string)}</p>`).join(''), words: (d.text || d.html || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length }, false)
      }
    }
    window.addEventListener(IMPORT_EVENT, onImport)
    return () => window.removeEventListener(IMPORT_EVENT, onImport)
  }, [on, importLink, pasteWithTables, insert])

  // 1. Tidy right after a paste.
  useEffect(() => {
    if (!on) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const off = editor.registerCommand(
      PASTE_COMMAND,
      () => {
        clearTimeout(timer)
        // Let the paste land first, then clean the article.
        timer = setTimeout(() => tidy(editor), 60)
        return false
      },
      COMMAND_PRIORITY_LOW,
    )
    return () => {
      clearTimeout(timer)
      off()
    }
  }, [editor, on])

  // 2. Alt text for new images.
  useEffect(() => {
    if (!on || !editor.isEditable()) return
    const check = () => {
      const ids: string[] = []
      editor.getEditorState().read(() => {
        const walk = (n: LexicalNode) => {
          if (n.getType() === 'upload' && typeof (n as Partial<UploadLike>).getData === 'function') {
            const d = (n as UploadLike).getData()
            if (String(d.relationTo || 'media') === 'media') {
              const v = d.value as { id?: unknown } | string | number | undefined
              const id = v && typeof v === 'object' ? String(v.id ?? '') : String(v ?? '')
              if (id) ids.push(id)
            }
          }
          if ($isElementNode(n)) n.getChildren().forEach(walk)
        }
        walk($getRoot())
      })
      for (const id of ids) {
        if (asked.current.has(id)) continue
        asked.current.add(id)
        // The server skips images that already have alt text, so existing ones cost nothing.
        void requestAlt(api, id)
      }
    }
    check()
    return editor.registerUpdateListener(({ dirtyElements, dirtyLeaves }) => {
      if (dirtyElements.size || dirtyLeaves.size) check()
    })
  }, [editor, on, api])

  if (!on || !status) return null
  const colour = status.kind === 'error' ? '#B42318' : status.kind === 'done' ? '#067647' : '#344054'
  return (
    <div
      role="status"
      style={{ margin: '8px 0 0', padding: '8px 12px', borderRadius: 6, border: `1px solid ${colour}33`, background: `${colour}0D`, color: colour, fontSize: 13, display: 'flex', gap: 12, alignItems: 'center' }}
    >
      <span style={{ flex: 1 }}>{status.text}</span>
      {status.kind !== 'busy' ? (
        <button type="button" onClick={() => setStatus(null)} style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer', fontSize: 13, textDecoration: 'underline' }}>
          Close
        </button>
      ) : null}
    </div>
  )
}

export const AiTidyFeatureClient = createClientFeature({
  plugins: [{ Component: AiTidyPlugin, position: 'normal' }],
})
