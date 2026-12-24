'use client'
/**
 * Drag-to-resize for images in the article editor.
 *
 * Each image gets a handle on its right edge. Drag it to set the image's width as a share of the
 * article column (15–100%); double-click the handle to go back to full width. The width (and the
 * alignment, set in the image's settings drawer) are saved on the image itself
 * (fields.width / fields.align, see UploadFeature in fields/richText.ts) and the website shows the
 * image at that width. Undo (Ctrl/Cmd+Z) works as for any other edit.
 *
 * This only adds a handle and inline sizes to the editor's own image elements; it never changes how
 * Payload renders or stores anything else.
 */
import { createClientFeature } from '@payloadcms/richtext-lexical/client'
import { $getNodeByKey, $getRoot, type LexicalEditor, type LexicalNode } from '@payloadcms/richtext-lexical/lexical'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import { useEffect } from 'react'

const MIN = 15
const STYLE_ID = 'csme-image-resize-style'

type UploadData = { fields?: Record<string, unknown> | null } & Record<string, unknown>
type UploadLike = LexicalNode & { getData: () => UploadData; setData: (d: UploadData) => void }

const isUpload = (n: LexicalNode | null | undefined): n is UploadLike =>
  !!n && n.getType() === 'upload' && typeof (n as Partial<UploadLike>).getData === 'function'

export const widthOf = (d: UploadData | undefined): number => {
  const w = Number(d?.fields?.width)
  return Number.isFinite(w) && w >= MIN && w < 100 ? Math.round(w) : 100
}
const alignOf = (d: UploadData | undefined) => {
  const a = String(d?.fields?.align || 'center')
  return a === 'left' || a === 'right' ? a : 'center'
}

type Item = { key: string; width: number; align: string; id: string; collection: string }

/** Every image in the document with its saved width, alignment and media document. */
function uploadsIn(): Item[] {
  const out: Item[] = []
  const walk = (n: LexicalNode) => {
    if (isUpload(n)) {
      const d = n.getData()
      const v = d.value as { id?: unknown } | string | number | undefined
      const id = v && typeof v === 'object' ? String(v.id ?? '') : String(v ?? '')
      out.push({ key: n.getKey(), width: widthOf(d), align: alignOf(d), id, collection: String(d.relationTo || 'media') })
    }
    const kids = (n as { getChildren?: () => LexicalNode[] }).getChildren
    if (typeof kids === 'function') kids.call(n).forEach(walk)
  }
  walk($getRoot())
  return out
}

function addStyles() {
  if (document.getElementById(STYLE_ID)) return
  const s = document.createElement('style')
  s.id = STYLE_ID
  s.textContent = `
    .csme-resizable { position: relative; max-width: 100%; box-sizing: border-box; }
    /* Payload's image card has its own fixed size and crops the picture: make every layer inside
       follow the frame's width, so the whole image scales down instead of being cut. */
    .csme-resizable > *:not(.csme-resize):not(.csme-resize-badge),
    .csme-resizable [class*="__contents"],
    .csme-resizable [class*="__card"],
    .csme-resizable [class*="__media"],
    .csme-resizable .thumbnail {
      width: 100% !important; max-width: 100% !important; min-width: 0 !important;
      height: auto !important; min-height: 0 !important; max-height: none !important;
      aspect-ratio: auto !important; padding: 0 !important;
    }
    .csme-resizable [class*="__media"] img,
    .csme-resizable .thumbnail img {
      position: static !important; display: block; width: 100% !important; height: auto !important;
      max-height: none !important; object-fit: contain !important; transform: none !important;
    }
    .csme-resize {
      position: absolute; z-index: 5; background: #fff; border: 2px solid #d7262e; touch-action: none;
      box-shadow: 0 2px 6px rgba(0,0,0,.25); opacity: 0; transition: opacity .15s ease;
    }
    .csme-resizable:hover > .csme-resize, .csme-resize.is-dragging { opacity: 1; }
    /* Right edge: a pill. Corners: square knobs. */
    .csme-resize--e { top: 50%; right: -7px; width: 14px; height: 44px; margin-top: -22px; border-radius: 7px; cursor: ew-resize; }
    .csme-resize--se { right: -8px; bottom: -8px; width: 16px; height: 16px; border-radius: 4px; cursor: nwse-resize; }
    .csme-resize--sw { left: -8px; bottom: -8px; width: 16px; height: 16px; border-radius: 4px; cursor: nesw-resize; }
    .csme-resize--ne { right: -8px; top: -8px; width: 16px; height: 16px; border-radius: 4px; cursor: nesw-resize; }
    .csme-resize--nw { left: -8px; top: -8px; width: 16px; height: 16px; border-radius: 4px; cursor: nwse-resize; }
    .csme-resizable:hover { outline: 2px dashed rgba(215,25,32,.45); outline-offset: 2px; }
    .csme-resize-badge {
      position: absolute; top: 8px; right: 8px; z-index: 6; padding: 3px 8px; border-radius: 6px;
      background: #0b1530; color: #fff; font: 600 12px/18px system-ui, sans-serif; pointer-events: none;
    }
  `
  document.head.appendChild(s)
}

/**
 * Payload's card shows the media's thumbnail (a 300x200 crop), so a wide logo appears as a cut-out
 * middle part and its height can't follow its real shape. Look up the full image once per media
 * document and show that instead (display only, nothing is saved).
 */
const fullUrls = new Map<string, Promise<string>>()
function fullUrl(collection: string, id: string): Promise<string> {
  const k = `${collection}/${id}`
  if (!fullUrls.has(k)) {
    fullUrls.set(
      k,
      fetch(`/api/${encodeURIComponent(collection)}/${encodeURIComponent(id)}?depth=0`, { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { url?: string; mimeType?: string } | null) => (d?.url && (!d.mimeType || d.mimeType.startsWith('image/')) ? d.url : ''))
        .catch(() => ''),
    )
  }
  return fullUrls.get(k)!
}

/**
 * Make the picture inside Payload's image card scale with the frame instead of keeping its own
 * fixed height and being cropped. Sizes are set inline (with !important) on the <img> and on every
 * layer between it and the frame, so they win whatever class names or styles Payload uses.
 */
function fitPicture(el: HTMLElement) {
  const img = el.querySelector('img')
  if (!img) return
  const full = el.dataset.csmeFull
  if (full && img.getAttribute('src') !== full) {
    img.removeAttribute('srcset')
    img.setAttribute('src', full)
  }
  const set = (x: HTMLElement, prop: string, value: string) => {
    if (x.style.getPropertyValue(prop) !== value || x.style.getPropertyPriority(prop) !== 'important') x.style.setProperty(prop, value, 'important')
  }
  for (const [k, v] of [['width', '100%'], ['max-width', '100%'], ['min-width', '0'], ['height', 'auto'], ['max-height', 'none'], ['min-height', '0'], ['object-fit', 'contain'], ['position', 'static'], ['transform', 'none'], ['display', 'block']]) set(img, k, v)
  let layer = img.parentElement
  while (layer && layer !== el) {
    for (const [k, v] of [['width', '100%'], ['max-width', '100%'], ['min-width', '0'], ['height', 'auto'], ['max-height', 'none'], ['min-height', '0'], ['aspect-ratio', 'auto']]) set(layer, k, v)
    layer = layer.parentElement
  }
}

type Side = 'e' | 'se' | 'sw' | 'ne' | 'nw'

function attachHandle(editor: LexicalEditor, el: HTMLElement, side: Side) {
  const handle = document.createElement('div')
  handle.className = `csme-resize csme-resize--${side}`
  handle.contentEditable = 'false'
  handle.title = 'Drag to resize (corners or right edge) · double-click for full width'
  handle.setAttribute('role', 'slider')
  handle.setAttribute('aria-label', 'Image width')
  handle.setAttribute('aria-valuemin', String(MIN))
  handle.setAttribute('aria-valuemax', '100')

  const save = (pct: number) => {
    const key = el.dataset.csmeKey
    if (!key) return
    editor.update(() => {
      const node = $getNodeByKey(key)
      if (!isUpload(node)) return
      const d = node.getData()
      node.setData({ ...d, fields: { ...(d.fields || {}), width: pct >= 100 ? null : pct } })
    })
  }

  handle.addEventListener('pointerdown', (e) => {
    if (!editor.isEditable()) return
    e.preventDefault()
    e.stopPropagation()
    const column = (el.parentElement || el).getBoundingClientRect().width || 1
    const startW = el.getBoundingClientRect().width
    const startX = e.clientX
    const centred = (el.dataset.csmeAlign || 'center') === 'center'
    // Handles on the left grow the image when dragged left.
    const flip = side === 'sw' || side === 'nw' ? -1 : 1
    let pct = Number(el.dataset.csmeWidth) || 100
    const badge = document.createElement('div')
    badge.className = 'csme-resize-badge'
    badge.textContent = `${pct}%`
    el.appendChild(badge)
    handle.classList.add('is-dragging')
    handle.setPointerCapture(e.pointerId)

    const move = (ev: PointerEvent) => {
      // A centred image grows on both sides, so it moves twice as far as the pointer.
      const dx = (ev.clientX - startX) * flip * (centred ? 2 : 1)
      pct = Math.max(MIN, Math.min(100, Math.round(((startW + dx) / column) * 100)))
      el.style.width = `${pct}%`
      badge.textContent = pct >= 100 ? 'Full width' : `${pct}%`
      handle.setAttribute('aria-valuenow', String(pct))
    }
    const up = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
      handle.removeEventListener('pointercancel', up)
      handle.classList.remove('is-dragging')
      badge.remove()
      save(pct)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', up)
  })
  handle.addEventListener('dblclick', (e) => {
    e.preventDefault()
    e.stopPropagation()
    save(100)
  })
  el.appendChild(handle)
}

function ImageResizePlugin() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    addStyles()
    const apply = () => {
      let items: Item[] = []
      try {
        items = editor.getEditorState().read(uploadsIn)
      } catch {
        return
      }
      for (const it of items) {
        const el = editor.getElementByKey(it.key)
        if (!el) continue
        el.classList.add('csme-resizable')
        el.dataset.csmeKey = it.key
        el.dataset.csmeWidth = String(it.width)
        el.dataset.csmeAlign = it.align
        el.style.width = it.width >= 100 ? '' : `${it.width}%`
        el.style.marginLeft = it.align === 'left' ? '0' : 'auto'
        el.style.marginRight = it.align === 'right' ? '0' : 'auto'
        if (it.id && el.dataset.csmeFor !== `${it.collection}/${it.id}`) {
          el.dataset.csmeFor = `${it.collection}/${it.id}`
          delete el.dataset.csmeFull
          fullUrl(it.collection, it.id).then((u) => {
            if (u && el.dataset.csmeFor === `${it.collection}/${it.id}`) {
              el.dataset.csmeFull = u
              fitPicture(el)
            }
          })
        }
        fitPicture(el)
        // Payload may redraw the card or reset the picture: fit it again when it does.
        if (!el.dataset.csmeWatched) {
          el.dataset.csmeWatched = '1'
          new MutationObserver(() => fitPicture(el)).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
          el.addEventListener('load', () => fitPicture(el), true)
        }
        if (editor.isEditable() && !el.querySelector(':scope > .csme-resize')) {
          for (const side of ['e', 'se', 'sw', 'ne', 'nw'] as Side[]) attachHandle(editor, el, side)
        }
      }
    }
    // Run after Lexical has put the image elements on the page.
    const first = requestAnimationFrame(apply)
    const off = editor.registerUpdateListener(() => requestAnimationFrame(apply))
    return () => {
      cancelAnimationFrame(first)
      off()
    }
  }, [editor])

  return null
}

export const ImageResizeFeatureClient = createClientFeature({
  plugins: [{ Component: ImageResizePlugin, position: 'normal' }],
})
