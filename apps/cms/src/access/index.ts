import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor' | 'publisher' | 'author' | 'automation'

export const ROLES: { label: string; value: Role }[] = [
  { label: 'Admin — everything, including users and settings', value: 'admin' },
  { label: 'Editor — all articles and pages, any author', value: 'editor' },
  { label: 'Publisher — the publishing team: all articles and news, media and founder tools. Doesn\'t see website settings, menus, ads, inbox or users', value: 'publisher' },
  { label: 'Author — own articles only', value: 'author' },
  { label: 'Automation — API key only (e.g. Newswire); cannot log in or delete', value: 'automation' },
]

type UserLike = { id?: number | string; roles?: Role[] | null; collection?: string } | null | undefined

export const hasRole = (user: UserLike, ...roles: Role[]): boolean =>
  Boolean(user && Array.isArray(user.roles) && user.roles.some((r) => roles.includes(r)))

/** True when the only role is Automation (an API-key bot). */
export const isAutomationOnly = (user: UserLike) =>
  Boolean(user && Array.isArray(user.roles) && user.roles.length > 0 && user.roles.every((r) => r === 'automation'))

const userOf = (req: PayloadRequest): UserLike => req.user as UserLike

export const anyone: Access = () => true

export const authenticated: Access = ({ req }) => Boolean(req.user)

export const authenticatedField: FieldAccess = ({ req }) => Boolean(req.user)

export const isAdmin: Access = ({ req }) => hasRole(userOf(req), 'admin')

export const isAdminFieldLevel: FieldAccess = ({ req }) => hasRole(userOf(req), 'admin')

export const isStaff: Access = ({ req }) => hasRole(userOf(req), 'admin', 'editor')

/**
 * True for a publishing-team login: has the Publisher role and nothing broader (Admin or Editor).
 * Those people only see the publishing part of the CMS (see `hideFromPublisher`).
 */
export const isPublisherOnly = (user: UserLike) => hasRole(user, 'publisher') && !hasRole(user, 'admin', 'editor')

/** admin.hidden for everything outside the publishing part (articles, news, media, founder tools). */
export const hideFromPublisher = ({ user }: { user?: unknown }) => isPublisherOnly(user as UserLike)

/** Anyone with a content role can create content. */
export const canCreateContent: Access = ({ req }) =>
  hasRole(userOf(req), 'admin', 'editor', 'publisher', 'author', 'automation')

/** Founder tools data (programs, deadlines): staff and the publishing team. */
export const canPublishTools: Access = ({ req }) => hasRole(userOf(req), 'admin', 'editor', 'publisher')

/**
 * Update: admins/editors everything; authors and automation only documents they created
 * themselves (automation additionally can't change published articles, see Posts hooks).
 */
export const canUpdateOwnOrAll: Access = ({ req }) => {
  const user = userOf(req)
  if (!user) return false
  if (hasRole(user, 'admin', 'editor', 'publisher')) return true
  // Authors and automation bots (API keys) may only change what they created themselves,
  // so a leaked bot key can't touch the rest of the archive.
  if (hasRole(user, 'author', 'automation')) return { createdBy: { equals: user.id } }
  return false
}

/**
 * Delete: admins/editors everything; authors their own; automation never
 * (a leaked API key must not be able to wipe content).
 */
export const canDeleteOwnOrAll: Access = ({ req }) => {
  const user = userOf(req)
  if (!user) return false
  if (hasRole(user, 'admin', 'editor')) return true
  // The publishing team and authors can delete only what they created themselves.
  if (hasRole(user, 'publisher', 'author')) return { createdBy: { equals: user.id } }
  return false
}

/** Public sees published docs only; logged-in staff see drafts too. */
export const publishedOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
