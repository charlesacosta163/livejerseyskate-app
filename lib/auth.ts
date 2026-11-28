import { redirect } from 'next/navigation'
import { getOrCreateUserProfile } from '@/lib/supabase/user-actions'
import { hasRole } from '@/lib/roles'

/**
 * Returns the current user's profile if (and only if) they are an admin.
 * Use inside server actions that should return an error instead of redirecting.
 */
export async function getAdminProfile() {
  const profile = await getOrCreateUserProfile()
  return hasRole(profile, 'admin') ? profile : null
}

/**
 * Server-side guard for admin-only pages.
 * Redirects to login if signed out, throws if the user isn't an admin.
 */
export async function requireAdmin() {
  const profile = await getOrCreateUserProfile()

  if (!profile) {
    redirect('/auth/login')
  }

  if (!hasRole(profile, 'admin')) {
    throw new Error('Unauthorized: Admins only')
  }

  return profile
}
