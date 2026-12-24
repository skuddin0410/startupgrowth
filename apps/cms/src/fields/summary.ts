import type { Field, FieldHook } from 'payload'

import { summaryEditor } from './richText'

/**
 * The article Summary with links, lists, bold and italic (field `summary`, rich text).
 *
 * The plain-text summary (`excerpt`) stays exactly as before and is still what Google, social cards,
 * article cards, search, the newsletter and the guide use. It is filled from `summary` whenever the
 * Summary is edited (Posts.ts, prepare). Articles saved before this change have only `excerpt`: the
 * editor shows that text in the Summary box, so nothing has to be migrated.
 */

type LexNode = { type?: string; text?: string; children?: LexNode[]; [k: string]: unknown }

/** Plain text of a Summary: paragraphs and list items joined by a space. */
export const lexicalPlainText = (value: unknown): string => {
  const parts: string[] = []
  const walk = (n: LexNode | undefined) => {
    if (!n || typeof n !== 'object') return
    if (typeof n.text === 'string') parts.push(n.text)
    if (n.type === 'linebreak') parts.push(' ')
    if (Array.isArray(n.children)) {
      n.children.forEach(walk)
      if (n.type === 'paragraph' || n.type === 'listitem' || n.type === 'heading' || n.type === 'quote') parts.push(' ')
    }
  }
  walk((value as { root?: LexNode } | null)?.root)
  return parts.join('').replace(/\s+/g, ' ').trim()
}

/** A Summary value holding plain text (one paragraph per blank-line-separated block). */
export const lexicalFromText = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: String(text)
      .split(/\n\s*\n/)
      .map((t) => t.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .map((t) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        textStyle: '',
        children: [{ type: 'text', text: t, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      })),
  },
})

/** In the CMS, an article with only the old plain summary shows it in the Summary box. */
const fillFromExcerpt: FieldHook = ({ value, siblingData, req }) => {
  if (value || !req?.user) return value
  const excerpt = typeof siblingData?.excerpt === 'string' ? siblingData.excerpt.trim() : ''
  return excerpt ? lexicalFromText(excerpt) : value
}

export const summaryField = (): Field => ({
  name: 'summary',
  type: 'richText',
  label: 'Summary',
  editor: summaryEditor,
  admin: {
    description:
      'One or two sentences. Shown under the headline, on article cards, in Google and when shared. Select words to add a link or make a list; Google and social cards show the plain text.',
  },
  hooks: { afterRead: [fillFromExcerpt] },
})

/** True when the stored Summary has formatting the plain text can't carry (links, lists, bold…). */
export const summaryIsRich = (html: string) => /<(a|ul|ol|strong|em|b|i)\b/i.test(html)
