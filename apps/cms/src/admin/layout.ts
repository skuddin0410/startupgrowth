import type { Config, Plugin } from 'payload'

import { hideFromPublisher } from '../access'

/**
 * The publishing part of the CMS: everything a Publisher-only login sees in the sidebar.
 * Everything else is hidden from them (and their access rules keep them from changing it).
 */
export const PUBLISHING = {
  collections: ['posts', 'media', 'funding-programs', 'deadlines'],
  globals: [] as string[],
}

type Hidden = boolean | ((args: { user: unknown }) => boolean) | undefined

const orHidden = (hidden: Hidden) => (args: { user: unknown }) =>
  (typeof hidden === 'function' ? hidden(args) : Boolean(hidden)) || hideFromPublisher(args as never)

/**
 * Runs after every other plugin (so it also sees Redirects, which a plugin adds):
 * 1. hides everything outside PUBLISHING from Publisher-only logins;
 * 2. gives the article editor's SEO tab (added by the SEO plugin) a plain name.
 * Only admin presentation changes: no fields, data or access rules are touched here.
 */
export const adminLayoutPlugin: Plugin = (config: Config): Config => ({
  ...config,
  collections: (config.collections || []).map((c) => {
    const next = PUBLISHING.collections.includes(c.slug) ? c : { ...c, admin: { ...(c.admin || {}), hidden: orHidden(c.admin?.hidden as Hidden) } }
    if (c.slug !== 'posts') return next
    return {
      ...next,
      fields: next.fields.map((f) =>
        f.type === 'tabs'
          ? { ...f, tabs: f.tabs.map((t) => ('label' in t && t.label === 'SEO' ? { ...t, label: 'Google & social', description: 'How the article looks in Google and when shared on LinkedIn, Facebook or X. Filled from the headline and summary if left empty.' } : t)) }
          : f,
      ),
    }
  }),
  globals: (config.globals || []).map((g) =>
    PUBLISHING.globals.includes(g.slug) ? g : { ...g, admin: { ...(g.admin || {}), hidden: orHidden(g.admin?.hidden as Hidden) } },
  ),
})
