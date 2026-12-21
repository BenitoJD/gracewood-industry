import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor' | 'sales' | 'viewer'

type MaybeUser = { id?: number | string; role?: Role | null } | null | undefined

export function hasRole(user: MaybeUser, roles: Role[]): boolean {
  return Boolean(user && user.role && roles.includes(user.role))
}

export const isAdmin: Access = ({ req }) => hasRole(req.user as MaybeUser, ['admin'])

export const isAdminOrEditor: Access = ({ req }) =>
  hasRole(req.user as MaybeUser, ['admin', 'editor'])

export const isAdminOrSales: Access = ({ req }) =>
  hasRole(req.user as MaybeUser, ['admin', 'sales'])

export const isStaff: Access = ({ req }) =>
  hasRole(req.user as MaybeUser, ['admin', 'editor', 'sales', 'viewer'])

export const isAdminOrEditorField: FieldAccess = ({ req }) =>
  hasRole(req.user as MaybeUser, ['admin', 'editor'])

export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user as MaybeUser, ['admin'])

/** Admin can edit anyone; every other role can only edit their own record. */
export const adminOrSelf: Access = ({ req }) => {
  const user = req.user as MaybeUser
  if (hasRole(user, ['admin'])) return true
  if (!user?.id) return false
  return { id: { equals: user.id } }
}

/** Public read: anyone can read. Used for published-facing collections; pair with drafts for safety. */
export const anyone: Access = () => true

/**
 * For draft-enabled collections: anonymous visitors only ever see published documents
 * (Payload returns the main-table draft row unless `where._status` filters it out);
 * staff sessions can read drafts, e.g. in the admin panel.
 */
export const staffOrPublished: Access = ({ req }) => {
  if (hasRole(req.user as MaybeUser, ['admin', 'editor', 'sales', 'viewer'])) return true
  return { _status: { equals: 'published' } }
}

export const authenticated: Access = ({ req }) => Boolean(req.user)

/** Sales users may only touch leads that are assigned to them or unassigned. */
export const salesLeadAccess = ({ req }: { req: PayloadRequest }) => {
  const user = req.user as MaybeUser
  if (hasRole(user, ['admin'])) return true
  if (hasRole(user, ['sales']) && user?.id) {
    return {
      or: [{ assignedTo: { equals: user.id } }, { assignedTo: { exists: false } }],
    }
  }
  return false
}
