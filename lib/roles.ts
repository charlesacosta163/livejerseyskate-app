/**
 * user_profiles.id of the site owner's account. This profile is treated as
 * BOTH an admin and a shop owner, regardless of what its `role` column says.
 */
export const SUPER_USER_PROFILE_ID = 1

export type Role = 'user' | 'shop_owner' | 'admin'

interface ProfileLike {
  id: number
  role: string
}

/**
 * Single place to ask "does this profile have this role?".
 * The super user bypass only grants the privileged roles (admin, shop_owner).
 */
export function hasRole(profile: ProfileLike | null | undefined, role: Role): boolean {
  if (!profile) return false

  if (profile.id === SUPER_USER_PROFILE_ID && (role === 'admin' || role === 'shop_owner')) {
    return true
  }

  return profile.role === role
}
