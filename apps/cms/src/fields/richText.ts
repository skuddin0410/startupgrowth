import type { Block } from 'payload'

import {
  BlocksFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'

import { sanitizeHtmlHook } from '../utilities/sanitizeHtml'
import { HistoryButtonsFeature } from './historyButtonsFeature'
import { ImageResizeFeature } from './imageResizeFeature'
import { AiTidyFeature } from './aiTidyFeature'

/** Embed a YouTube/Vimeo video, a podcast, a social post, etc. by URL. */
export const EmbedBlock: Block = {
  slug: 'embed',
  interfaceName: 'EmbedBlock',
  labels: { singular: 'Embed (video, social post)', plural: 'Embeds' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      admin: { description: 'e.g. https://www.youtube.com/watch?v=...' },
      validate: (v: unknown) =>
        typeof v === 'string' && /^https:\/\/[^\s]+$/i.test(v) ? true : 'Must be an https:// link',
    },
    { name: 'caption', type: 'text' },
  ],
}

/** Paste raw HTML (newsletter forms, iframes, tables) when the editor can't express it. */
export const HtmlBlock: Block = {
  slug: 'html',
  interfaceName: 'HtmlBlock',
  labels: { singular: 'Custom HTML', plural: 'Custom HTML' },
  fields: [
    {
      name: 'html',
      type: 'code',
      required: true,
      admin: {
        language: 'html',
        description: 'Scripts and iframes from unknown sites are removed automatically when saved.',
      },
      hooks: { beforeChange: [sanitizeHtmlHook] },
    },
  ],
}

/** Call-to-action box, e.g. "Subscribe to the magazine". */
export const CalloutBlock: Block = {
  slug: 'callout',
  interfaceName: 'CalloutBlock',
  labels: { singular: 'Callout box', plural: 'Callout boxes' },
  fields: [
    {
      name: 'style',
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Highlight', value: 'highlight' },
        { label: 'Disclaimer', value: 'disclaimer' },
      ],
    },
    { name: 'text', type: 'textarea', required: true },
    { name: 'linkLabel', type: 'text' },
    {
      name: 'linkUrl',
      type: 'text',
      validate: (v: unknown) =>
        !v || (typeof v === 'string' && /^(https:\/\/|\/|mailto:)/i.test(v)) ? true : 'Use https://, a /path or mailto:',
    },
  ],
}

/**
 * Links: "Open in new tab" starts ticked for every new link made with the Link button (it can still be
 * unticked). Existing links keep what they have. Only the starting value changes, so no database change.
 */
const newTabByDefault = () =>
  LinkFeature({
    fields: ({ defaultFields }) => defaultFields.map((f) => ('name' in f && f.name === 'newTab' ? ({ ...f, defaultValue: true } as typeof f) : f)),
  })

/** The editor used for article and page bodies. */
export const articleEditor = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures.filter((f) => f.key !== 'link'),
    newTabByDefault(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4', 'h5', 'h6'] }),
    HorizontalRuleFeature(),
    FixedToolbarFeature(),
    BlocksFeature({ blocks: [EmbedBlock, HtmlBlock, CalloutBlock] }),
    // Images: alt text, "Image courtesy", a width (% of the article column, set by dragging the handle on the
    // image or typed here) and an alignment. Stored on the image in the article, so no database change.
    // Open them with the pencil icon on the image.
    UploadFeature({
      collections: {
        media: {
          fields: [
            {
              name: 'alt',
              type: 'text',
              label: 'Alt text (describe the image)',
              admin: { description: 'What the image shows, for screen readers and Google Images. Empty = the image’s alt text from the media library.' },
            },
            {
              name: 'credit',
              type: 'text',
              label: 'Image courtesy',
              admin: { description: 'Shown under the image, e.g. "Image courtesy: Canva". Empty = the image’s credit from the media library.' },
            },
            {
              name: 'width',
              type: 'number',
              min: 15,
              max: 100,
              admin: { description: 'Width as % of the article column (15–100). Or drag the handle on the image’s right edge. Empty = full width.' },
            },
            {
              name: 'align',
              type: 'select',
              defaultValue: 'center',
              options: [
                { label: 'Centre', value: 'center' },
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' },
              ],
            },
          ],
        },
      },
    }),
    ImageResizeFeature(),
    AiTidyFeature(),
    HistoryButtonsFeature(),
  ],
})

/**
 * A small editor for summaries and descriptions: paragraphs, bold, italic, links and lists, with
 * Undo / Redo. Select text and use the toolbar (or the bar that pops up over the selection).
 */
export const summaryEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    newTabByDefault(),
    UnorderedListFeature(),
    OrderedListFeature(),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
    HistoryButtonsFeature(),
  ],
})
