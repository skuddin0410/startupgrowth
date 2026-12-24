import type { CollectionConfig, Field } from 'payload'

import { anyone, isStaff } from '../../access'
import { articleEditor } from '../../fields/richText'
import { GROUP, orderField, siteHooks, textList, urlField } from './helpers'

const row = { initCollapsed: true, components: { RowLabel: '/components/RowLabelName#RowLabelName' } }
const text = (name: string, label?: string, required = false): Field => ({ name, type: 'text', label, required })

/** The 13 province and territory guides at /provinces/<address>/. */
export const Provinces: CollectionConfig = {
  slug: 'provinces',
  labels: { singular: 'Province guide', plural: 'Province guides' },
  admin: { group: GROUP.pages, useAsTitle: 'name', defaultColumns: ['name', 'code', 'region', 'updatedAt'], description: 'Tax rates, registration, funding links and officials for each province and territory.' },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top',
          fields: [
            { type: 'row', fields: [text('name', 'Name', true), text('code', 'Short code (ON)', true)] },
            { name: 'tagline', type: 'textarea', required: true },
            { name: 'photo', type: 'upload', relationTo: 'media', label: 'City photo' },
            { name: 'icon', type: 'upload', relationTo: 'media' },
            { name: 'photoCredit', type: 'group', label: 'Photo credit', fields: [text('place', 'Place'), text('by', 'Photographer'), text('license', 'Licence'), urlField('url')] },
            { name: 'facts', type: 'array', label: 'Key facts', maxRows: 6, admin: { description: 'Keep the order: sales tax, workers’ comp, payroll tax, register. The comparison table uses the first four.' }, fields: [text('label', 'Label', true), text('value', 'Value', true), text('note', 'Note')] },
          ],
        },
        {
          label: 'At a glance',
          fields: [
            { type: 'row', fields: [text('capital'), text('largestCity', 'Largest city')] },
            textList('industries', 'Key industries'),
            { name: 'network', type: 'group', label: 'Local business network', fields: [text('name'), urlField('url')] },
            { name: 'people', type: 'array', label: 'Who’s who', admin: row, fields: [text('role', 'Label (Premier, Federal…)', true), text('name', 'Name', true), text('title', 'Title'), urlField('url')] },
            urlField('cabinetUrl', 'Link to the full cabinet.'),
            { name: 'stats', type: 'array', label: 'Statistics', fields: [text('value', 'Value', true), text('label', 'Label', true), text('note', 'Note')] },
            { name: 'statsSource', type: 'group', label: 'Source of the statistics', fields: [text('text'), urlField('url')] },
          ],
        },
        {
          label: 'Guide',
          fields: [
            { name: 'about', type: 'richText', editor: articleEditor, label: 'Text' },
            { name: 'steps', type: 'array', label: 'How to start a business: steps', admin: row, fields: [text('title', 'Title', true), { name: 'text', type: 'textarea' }, urlField('url'), text('linkText', 'Link text')] },
            textList('watch', 'What to watch', undefined, true),
          ],
        },
        {
          label: 'Programs & links',
          fields: [
            {
              name: 'programs',
              type: 'array',
              label: 'Credits and programs for startups',
              admin: { ...row, description: 'Shown as cards above the magazine stories. Empty: the block is hidden.' },
              fields: [text('name', 'Name', true), text('type', 'Type (Refundable credit…)'), { name: 'text', type: 'textarea' }, text('amount', 'How much'), text('source', 'Source')],
            },
            { name: 'groups', type: 'array', label: 'Link lists', admin: { initCollapsed: true }, fields: [text('title', 'Title', true), { name: 'links', type: 'array', admin: row, fields: [text('name', 'Name', true), urlField('url', undefined, true), text('desc', 'Description')] }] },
            { name: 'reviewed', type: 'textarea', label: 'Review note', admin: { description: 'When the page was last checked. Update it after every review.' } },
          ],
        },
        { label: 'Google', fields: [text('seoTitle', 'Title in Google (optional)')] },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Address',
      admin: { position: 'sidebar', description: 'startupgrowth.ca/provinces/<address>/' },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v) ? true : 'Lower-case letters, numbers and dashes only'),
    },
    { name: 'kind', type: 'select', required: true, defaultValue: 'Province', options: ['Province', 'Territory'], admin: { position: 'sidebar' } },
    { name: 'region', type: 'select', required: true, options: ['West', 'Prairies', 'Central', 'Atlantic', 'North'], admin: { position: 'sidebar' } },
    orderField,
  ],
  hooks: siteHooks('provinces', () => [], (d) => [`/provinces/${d.slug}/`]),
}
