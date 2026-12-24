import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

export const text = (name: string, label?: string, defaultValue?: string, description?: string): Field => ({ name, type: 'text', label, defaultValue, admin: { description } })
export const area = (name: string, label?: string, defaultValue?: string, description?: string): Field => ({ name, type: 'textarea', label, defaultValue, admin: { description } })
export const image = (name: string, label?: string, description?: string): Field => ({ name, type: 'upload', relationTo: 'media', label, admin: { description } })
export const row = { initCollapsed: true, components: { RowLabel: '/components/RowLabelName#RowLabelName' } }
export const titleText = (name: string, label: string): Field => ({ name, type: 'array', label, admin: row, fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }] })
/** A button: its text and where it goes. */
export const button = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', label: 'Text' }, urlField('href', 'Site path or https:// link. "#issue" = the latest issue, "#story" = the Share your story form.')] }],
})
const mail = (v: unknown) => (!v || (typeof v === 'string' && /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(v)) ? true : 'Enter one email address')
export const emailField = (name: string, label?: string): Field => ({ name, type: 'text', label, validate: mail })

/** A global that everyone may read, staff may change, and that refreshes the website on save. */
export const siteGlobal = (cfg: Omit<GlobalConfig, 'access' | 'hooks'>, paths = ['/']): GlobalConfig => ({
  ...cfg,
  access: { read: anyone, update: isStaff },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await notifyFrontend(req, { collection: cfg.slug, event: 'change', paths, tags: [cfg.slug, 'site'] })
        return doc
      },
    ],
  },
})
