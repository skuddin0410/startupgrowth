import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { slug } from '../fields/slug'
import { wpId } from '../fields/wordpress'
import { auditAfterChange, auditAfterDelete } from './AuditLogs'
import { notifyFrontend, paths } from '../utilities/revalidate'

/**
 * The category's address below /category/, with its parents like WordPress:
 * "women-in-tech" under "industry" → "industry/women-in-tech" → /category/industry/women-in-tech/
 */
const setPath: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const slugValue = String(data?.slug ?? originalDoc?.slug ?? '')
  const parts = [slugValue]
  let parentId = data?.parent !== undefined ? data.parent : originalDoc?.parent
  for (let i = 0; i < 5 && parentId; i++) {
    const id = typeof parentId === 'object' ? parentId.id : parentId
    const parent: any = await req.payload.findByID({ collection: 'categories', id, depth: 0, overrideAccess: true, req }).catch(() => null)
    if (!parent?.slug) break
    parts.unshift(String(parent.slug))
    parentId = parent.parent
  }
  return { ...data, path: parts.filter(Boolean).join('/') }
}

/** Article sections, e.g. Latest News, Leadership, Interviews. URLs: /category/<path>/ */
export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'parent', 'showInMenu'],
    group: 'More',
  },
  access: {
    read: anyone,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slug(),
    {
      name: 'description',
      type: 'textarea',
      admin: { description: 'Intro text shown on the category page.' },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      admin: { position: 'sidebar' },
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
    {
      name: 'showInMenu',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Hint for the website navigation.' },
    },
    {
      name: 'path',
      type: 'text',
      index: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Web address after /category/ (set automatically from the slug and parent).' },
    },
    wpId(),
  ],
  hooks: {
    beforeChange: [setPath],
    afterChange: [
      async ({ doc, req }) => {
        await notifyFrontend(req, {
          collection: 'categories',
          event: 'change',
          id: doc.id,
          slug: doc.slug,
          paths: [paths.category(doc.path || doc.slug)].filter(Boolean) as string[],
          tags: ['categories', `category:${doc.slug}`],
        })
        return doc
      },
      auditAfterChange,
    ],
    afterDelete: [auditAfterDelete],
  },
}
