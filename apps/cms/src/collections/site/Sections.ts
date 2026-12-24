import type { CollectionConfig } from 'payload'

import { anyone, isStaff } from '../../access'
import { GROUP, orderField, siteHooks } from './helpers'

/** The magazine's sections (Funding, Startups, Founders…). Each one gathers several categories at /section/<address>/. */
export const Sections: CollectionConfig = {
  slug: 'sections',
  admin: {
    group: GROUP.pages,
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'categories', 'order'],
    description: 'Sections gather several categories. An article shows the section of its first category that belongs to one.',
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Address',
      admin: { position: 'sidebar', description: 'startupgrowth.ca/section/<address>/' },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v) ? true : 'Lower-case letters, numbers and dashes only'),
    },
    orderField,
    { name: 'intro', type: 'textarea', admin: { description: 'One line, shown on the section page and under Explore by topic.' } },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true, required: true },
  ],
  hooks: siteHooks('sections', () => [], (d) => [`/section/${d.slug}/`]),
}
