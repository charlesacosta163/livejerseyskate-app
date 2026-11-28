'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getAdminProfile } from '@/lib/auth'
import { hasRole, SUPER_USER_PROFILE_ID, type Role } from '@/lib/roles'
import { parseGoogleMapsCoords } from '@/lib/maps'
import { getOrCreateUserProfile } from '@/lib/supabase/user-actions'
import type {
  ActionResult,
  EventShop,
  ManagedUser,
  Shop,
  ShopClaim,
  ShopClaimContext,
  ShopClaimWithDetails,
  SkateSpot,
  UserProfile,
} from '@/lib/types'

export async function submitNewSkateSpot(formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Extract form data
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const imageUrl = formData.get('image-url') as string
  const location = formData.get('location') as string
  const spotType = formData.get('spot-type') as string
  const bustLevel = parseInt(formData.get('bust-level') as string)
  const googleMapsUrl = formData.get('google-maps-url') as string

  // Insert into database
  const { data, error } = await supabase
    .from('skate_spots')
    .insert([
      {
        title,
        description,
        image_url: imageUrl || null,
        location,
        spot_type: spotType,
        bust_level: bustLevel,
        google_maps_url: googleMapsUrl,
        status: 'pending',
        user_id: user.id
      }
    ])
    .select()

  if (error) {
    console.error('Error submitting spot:', error)
    throw new Error('Failed to submit spot: ' + error.message)
  }

  // Revalidate the spots page to show new submission
  revalidatePath('/spots')
  
  // Redirect to spots page or the new spot detail
  redirect('/spots')
}

export async function updateUserProfile(formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Extract form data
  const username = formData.get('username') as string
  const bio = formData.get('bio') as string

  // Update profile
  const { error } = await supabase
    .from('user_profiles')
    .update({
      username: username.trim(),
      bio: bio.trim() || null
    })
    .eq('user_id', user.id)

  if (error) {
    console.error('Error updating profile:', error)
    return { error: error.message }
  }

  // Revalidate the account page
  revalidatePath('/account')
  
  return { success: true }
}

export async function getAllSkateSpots(): Promise<SkateSpot[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('skate_spots')
    .select(`
      *,
      user_profiles (
        username
      )
    `)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching spots:', error)
    return []
  }

  return data as SkateSpot[] || []
}

export async function getPendingSkateSpots(): Promise<SkateSpot[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('skate_spots')
    .select(`
      *,
      user_profiles (
        username
      )
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching pending spots:', error)
    return []
  }

  return data as SkateSpot[] || []
}

export async function getAllSpotsForAdmin(): Promise<SkateSpot[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('skate_spots')
    .select(`
      *,
      user_profiles (
        username
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching all spots:', error)
    return []
  }

  return data as SkateSpot[] || []
}

export async function getSkateSpotById(id: number): Promise<SkateSpot | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('skate_spots')
    .select(`
      *,
      user_profiles (
        username
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching spot:', error)
    return null
  }

  return data as SkateSpot
}

export async function getUserSubmissions(): Promise<SkateSpot[]> {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from('skate_spots')
    .select(`
      *,
      user_profiles (
        username
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching user submissions:', error)
    return []
  }

  return data as SkateSpot[] || []
}

export async function updateSkateSpot(id: number, formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Verify ownership
  const { data: spot } = await supabase
    .from('skate_spots')
    .select('user_id')
    .eq('id', id)
    .single()

  if (!spot || spot.user_id !== user.id) {
    throw new Error('Unauthorized: You can only edit your own spots')
  }

  // Extract form data
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const imageUrl = formData.get('image-url') as string
  const location = formData.get('location') as string
  const spotType = formData.get('spot-type') as string
  const bustLevel = parseInt(formData.get('bust-level') as string)
  const googleMapsUrl = formData.get('google-maps-url') as string

  // Update database
  const { error } = await supabase
    .from('skate_spots')
    .update({
      title,
      description,
      image_url: imageUrl || null,
      location,
      spot_type: spotType,
      bust_level: bustLevel,
      google_maps_url: googleMapsUrl,
    })
    .eq('id', id)

  if (error) {
    console.error('Error updating spot:', error)
    throw new Error('Failed to update spot: ' + error.message)
  }

  // Revalidate pages
  revalidatePath('/spots')
  revalidatePath(`/spots/${id}`)
  revalidatePath('/account/submissions')
  
  // Redirect to submissions page
  redirect('/account/submissions')
}

export async function deleteSkateSpot(id: number) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Unauthorized: Must be logged in')
  }

  // Verify ownership
  const { data: spot } = await supabase
    .from('skate_spots')
    .select('user_id')
    .eq('id', id)
    .single()

  if (!spot || spot.user_id !== user.id) {
    throw new Error('Unauthorized: You can only delete your own spots')
  }

  // Delete from database
  const { error } = await supabase
    .from('skate_spots')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting spot:', error)
    throw new Error('Failed to delete spot: ' + error.message)
  }

  // Revalidate pages
  revalidatePath('/spots')
  revalidatePath('/account/submissions')
  
  return { success: true }
}

export async function approveSkateSpot(id: number) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Unauthorized: Must be logged in')
  }

  // Update status to approved
  const { error } = await supabase
    .from('skate_spots')
    .update({ status: 'approved' })
    .eq('id', id)

  if (error) {
    console.error('Error approving spot:', error)
    throw new Error('Failed to approve spot: ' + error.message)
  }

  // Revalidate pages
  revalidatePath('/spots')
  revalidatePath('/dashboard/spots')
  
  return { success: true }
}

export async function rejectSkateSpot(id: number) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Unauthorized: Must be logged in')
  }

  // Update status to rejected
  const { error } = await supabase
    .from('skate_spots')
    .update({ status: 'rejected' })
    .eq('id', id)

  if (error) {
    console.error('Error rejecting spot:', error)
    throw new Error('Failed to reject spot: ' + error.message)
  }

  // Revalidate pages
  revalidatePath('/spots')
  revalidatePath('/dashboard/spots')
  
  return { success: true }
}

export async function getAllShops(): Promise<Shop[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching shops:', error)
    return []
  }

  return (data as Shop[]) || []
}

export async function getShopById(id: number): Promise<Shop | null> {
  // Guard against NaN / non-integer ids from the URL (e.g. /shops/abc)
  if (!Number.isInteger(id)) return null

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('Error fetching shop:', error)
    return null
  }

  return data as Shop | null
}

// ---------------------------------------------------------------------------
// Shop profile (owner managing their own shop)
// ---------------------------------------------------------------------------

/**
 * The viewer's profile, the shops they own, and whether they may use the
 * Shop Profile area. Only the shop_owner role (and the super user) can; owning a
 * shop is not enough on its own. Returns null when signed out.
 */
export async function getShopProfileAccess() {
  const profile = await getOrCreateUserProfile()
  if (!profile) return null

  const supabase = await createClient()
  const { data } = await supabase
    .from('shops')
    .select('*')
    .eq('owner_id', profile.id)
    .order('name', { ascending: true })

  const shops = (data as Shop[] | null) ?? []
  const canManage = hasRole(profile, 'shop_owner')

  return { profile, shops, canManage }
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export async function updateShopProfile(shopId: number, formData: FormData): Promise<ActionResult> {
  const profile = await getOrCreateUserProfile()

  if (!profile) {
    return { success: false, error: 'Please log in to manage your shop.' }
  }

  const supabase = await createClient()

  const { data: shop } = await supabase
    .from('shops')
    .select('id, owner_id')
    .eq('id', shopId)
    .maybeSingle()

  if (!shop) {
    return { success: false, error: 'Shop not found.' }
  }

  // Only the approved owner (who must still be a shop_owner) or an admin can edit
  const isOwner = shop.owner_id === profile.id && hasRole(profile, 'shop_owner')
  if (!isOwner && !hasRole(profile, 'admin')) {
    return { success: false, error: 'You can only edit a shop you own.' }
  }

  const name = String(formData.get('name') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const location = String(formData.get('location') ?? '').trim()
  const logoUrl = String(formData.get('logo-url') ?? '').trim()
  const websiteUrl = String(formData.get('website-url') ?? '').trim()
  const googleMapsUrl = String(formData.get('google-maps-url') ?? '').trim()

  if (!name) return { success: false, error: 'Shop name is required.' }
  if (name.length > 100) return { success: false, error: 'Shop name must be 100 characters or less.' }
  if (!location) return { success: false, error: 'Location is required.' }
  if (description.length > 1000) {
    return { success: false, error: 'Description must be 1000 characters or less.' }
  }
  if (!isHttpUrl(websiteUrl)) {
    return { success: false, error: 'Website must be a valid http(s) URL.' }
  }
  if (!isHttpUrl(googleMapsUrl)) {
    return { success: false, error: 'Google Maps URL must be a valid http(s) URL.' }
  }
  if (logoUrl && !isHttpUrl(logoUrl)) {
    return { success: false, error: 'Logo URL must be a valid http(s) URL.' }
  }

  // Note: owner_id is deliberately NOT updatable here.
  const { data: updated, error } = await supabase
    .from('shops')
    .update({
      name,
      description: description || null,
      location,
      logo_url: logoUrl || null,
      website_url: websiteUrl,
      google_maps_url: googleMapsUrl,
    })
    .eq('id', shopId)
    .select('id')

  if (error) {
    console.error('Error updating shop:', error)
    return { success: false, error: 'Failed to save your changes.' }
  }

  // RLS blocks silently by returning zero rows
  if (!updated || updated.length === 0) {
    return { success: false, error: 'Could not save: permission denied.' }
  }

  revalidatePath('/shops')
  revalidatePath(`/shops/${shopId}`)
  revalidatePath('/map')
  revalidatePath('/account/shop-profile')

  const hasCoords = parseGoogleMapsCoords(googleMapsUrl) !== null

  return {
    success: true,
    message: hasCoords
      ? 'Shop profile updated.'
      : "Shop profile updated, but that Google Maps link has no coordinates, so your shop won't appear on the map. Use a full link (not a maps.app.goo.gl short link).",
  }
}

// ---------------------------------------------------------------------------
// Shop claims
// ---------------------------------------------------------------------------

function revalidateShopPaths(shopId?: number) {
  revalidatePath('/shops')
  if (shopId) revalidatePath(`/shops/${shopId}`)
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/shops')
}

/** Who is viewing, and do they already have an active (pending/approved) claim? */
export async function getShopClaimContext(): Promise<ShopClaimContext> {
  const profile = await getOrCreateUserProfile()

  if (!profile) {
    return { role: null, canClaim: false, profileId: null, activeClaim: null }
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('shop_claims')
    .select('shop_id, status')
    .eq('user_id', profile.user_id)
    .in('status', ['pending', 'approved'])
    .limit(1)
    .maybeSingle()

  return {
    role: profile.role,
    canClaim: hasRole(profile, 'shop_owner'),
    profileId: profile.id,
    activeClaim: data ? { shop_id: data.shop_id, status: data.status } : null,
  }
}

export async function submitShopClaim(shopId: number): Promise<ActionResult> {
  const profile = await getOrCreateUserProfile()

  if (!profile) {
    return { success: false, error: 'Please log in to claim a shop.' }
  }

  // Server-side role check: hiding the button is not enough.
  if (!hasRole(profile, 'shop_owner')) {
    return { success: false, error: 'Only shop owner accounts can claim a shop.' }
  }

  const supabase = await createClient()

  const { data: shop } = await supabase
    .from('shops')
    .select('id, name, owner_id')
    .eq('id', shopId)
    .maybeSingle()

  if (!shop) {
    return { success: false, error: 'Shop not found.' }
  }

  if (shop.owner_id !== null) {
    return { success: false, error: `${shop.name} has already been claimed.` }
  }

  // One active claim per user
  const { data: existing } = await supabase
    .from('shop_claims')
    .select('shop_id, status')
    .eq('user_id', profile.user_id)
    .in('status', ['pending', 'approved'])
    .limit(1)
    .maybeSingle()

  if (existing) {
    if (existing.shop_id === shopId) {
      return { success: false, error: `Your claim on ${shop.name} is already ${existing.status}.` }
    }

    const { data: otherShop } = await supabase
      .from('shops')
      .select('name')
      .eq('id', existing.shop_id)
      .maybeSingle()

    return {
      success: false,
      error: `You already have a ${existing.status} shop claim${otherShop ? ` for ${otherShop.name}` : ''}. You can only claim one shop.`,
    }
  }

  const { error } = await supabase
    .from('shop_claims')
    .insert([{ user_id: profile.user_id, shop_id: shopId, status: 'pending' }])

  if (error) {
    // 23505 = unique violation (e.g. double click / second tab)
    if (error.code === '23505') {
      return { success: false, error: 'You already have a shop claim.' }
    }
    console.error('Error submitting shop claim:', error)
    return { success: false, error: 'Could not submit your claim. Please try again.' }
  }

  revalidateShopPaths(shopId)

  return {
    success: true,
    message: `Claim submitted for ${shop.name}. An admin will review it soon.`,
  }
}

/** All claims with shop + claimant details. Admin only. */
export async function getShopClaimsForAdmin(): Promise<ShopClaimWithDetails[]> {
  if (!(await getAdminProfile())) return []

  const supabase = await createClient()

  const { data: claims, error } = await supabase
    .from('shop_claims')
    .select('*')
    .order('created_at', { ascending: false })

  if (error || !claims) {
    console.error('Error fetching shop claims:', error)
    return []
  }

  const shopIds = [...new Set(claims.map((c) => c.shop_id))]
  const userIds = [...new Set(claims.map((c) => c.user_id))]

  const [{ data: shops }, { data: profiles }] = await Promise.all([
    supabase.from('shops').select('*').in('id', shopIds),
    supabase.from('user_profiles').select('user_id, username, email').in('user_id', userIds),
  ])

  return (claims as ShopClaim[]).map((claim) => ({
    ...claim,
    shop: (shops as Shop[] | null)?.find((s) => s.id === claim.shop_id) ?? null,
    claimant: profiles?.find((p) => p.user_id === claim.user_id) ?? null,
  }))
}

export async function getPendingShopClaimCount(): Promise<number> {
  if (!(await getAdminProfile())) return 0

  const supabase = await createClient()
  const { count } = await supabase
    .from('shop_claims')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  return count ?? 0
}

export async function approveShopClaim(claimId: number): Promise<ActionResult> {
  if (!(await getAdminProfile())) {
    return { success: false, error: 'Unauthorized: Admins only.' }
  }

  const supabase = await createClient()

  const { data: claim } = await supabase
    .from('shop_claims')
    .select('*')
    .eq('id', claimId)
    .maybeSingle()

  if (!claim) return { success: false, error: 'Claim not found.' }
  if (claim.status !== 'pending') {
    return { success: false, error: `This claim was already ${claim.status}.` }
  }

  // shops.owner_id stores the claimant's user_profiles.id
  const { data: claimant } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('user_id', claim.user_id)
    .maybeSingle()

  if (!claimant) {
    return { success: false, error: 'Claimant profile not found.' }
  }

  // Only assign if the shop is still unclaimed
  const { data: updatedShops, error: shopError } = await supabase
    .from('shops')
    .update({ owner_id: claimant.id })
    .eq('id', claim.shop_id)
    .is('owner_id', null)
    .select('id')

  if (shopError) {
    console.error('Error assigning shop owner:', shopError)
    return { success: false, error: 'Failed to assign the shop owner.' }
  }

  if (!updatedShops || updatedShops.length === 0) {
    return { success: false, error: 'This shop already has an owner (or the update was not permitted).' }
  }

  const { error: claimError } = await supabase
    .from('shop_claims')
    .update({ status: 'approved' })
    .eq('id', claimId)

  if (claimError) {
    console.error('Error approving claim:', claimError)
    // Best-effort rollback so the shop isn't owned by someone without an approved claim
    await supabase.from('shops').update({ owner_id: null }).eq('id', claim.shop_id)
    return { success: false, error: 'Failed to approve the claim.' }
  }

  // Anyone else waiting on this shop is now rejected
  await supabase
    .from('shop_claims')
    .update({ status: 'rejected' })
    .eq('shop_id', claim.shop_id)
    .eq('status', 'pending')
    .neq('id', claimId)

  revalidateShopPaths(claim.shop_id)

  return { success: true, message: 'Claim approved. The shop now has an owner.' }
}

export async function rejectShopClaim(claimId: number): Promise<ActionResult> {
  if (!(await getAdminProfile())) {
    return { success: false, error: 'Unauthorized: Admins only.' }
  }

  const supabase = await createClient()

  const { data: updated, error } = await supabase
    .from('shop_claims')
    .update({ status: 'rejected' })
    .eq('id', claimId)
    .eq('status', 'pending')
    .select('shop_id')

  if (error) {
    console.error('Error rejecting claim:', error)
    return { success: false, error: 'Failed to reject the claim.' }
  }

  if (!updated || updated.length === 0) {
    return { success: false, error: 'This claim was already reviewed.' }
  }

  revalidateShopPaths(updated[0].shop_id)

  return { success: true, message: 'Claim rejected.' }
}

/** Every user profile with the shops they own. Admin only. */
export async function getAllUsersForAdmin(): Promise<ManagedUser[]> {
  if (!(await getAdminProfile())) return []

  const supabase = await createClient()

  const { data: users, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('id', { ascending: true })

  if (error || !users) {
    console.error('Error fetching users:', error)
    return []
  }

  const { data: shops } = await supabase
    .from('shops')
    .select('id, name, owner_id')
    .not('owner_id', 'is', null)

  return (users as UserProfile[]).map((user) => ({
    ...user,
    shops: (shops ?? [])
      .filter((s) => s.owner_id === user.id)
      .map((s) => ({ id: s.id as number, name: s.name as string })),
  }))
}

const ASSIGNABLE_ROLES: Role[] = ['user', 'shop_owner', 'admin']

/** Change a user's role. Admin only; you can't edit yourself or the super user. */
export async function updateUserRole(profileId: number, newRole: string): Promise<ActionResult> {
  const adminProfile = await getAdminProfile()
  if (!adminProfile) {
    return { success: false, error: 'Unauthorized: Admins only.' }
  }

  if (!ASSIGNABLE_ROLES.includes(newRole as Role)) {
    return { success: false, error: 'Invalid role.' }
  }

  if (profileId === adminProfile.id) {
    return { success: false, error: "You can't change your own role." }
  }

  if (profileId === SUPER_USER_PROFILE_ID) {
    return { success: false, error: "The super user's role can't be changed." }
  }

  const supabase = await createClient()

  // .select() so a silent RLS block (zero rows updated) is detected
  const { data: updated, error } = await supabase
    .from('user_profiles')
    .update({ role: newRole })
    .eq('id', profileId)
    .select('username')

  if (error) {
    console.error('Error updating user role:', error)
    return { success: false, error: 'Failed to update the role.' }
  }

  if (!updated || updated.length === 0) {
    return { success: false, error: 'Role not changed (user not found, or the update is not permitted by RLS).' }
  }

  revalidatePath('/dashboard/manage-users')
  revalidatePath('/account')
  revalidatePath('/account/shop-profile')

  return { success: true, message: `${updated[0].username} is now ${newRole.replace('_', ' ')}.` }
}

export async function submitNewEvent(formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Extract form data
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const location = formData.get('location') as string
  const date = formData.get('date') as string
  const type = formData.get('type') as string
  const googleMapsUrl = formData.get('google-maps-url') as string

  // Optional: post on behalf of a shop. Never trust the id from the form;
  // re-verify that this user is a shop_owner who owns that shop.
  let shopId: number | null = null
  const shopIdRaw = formData.get('shop-id')

  if (shopIdRaw) {
    const profile = await getOrCreateUserProfile()
    const parsedShopId = Number(shopIdRaw)

    if (!profile || !Number.isInteger(parsedShopId) || !hasRole(profile, 'shop_owner')) {
      throw new Error('Unauthorized: only shop owners can post events for a shop')
    }

    const { data: shop } = await supabase
      .from('shops')
      .select('id, owner_id')
      .eq('id', parsedShopId)
      .maybeSingle()

    if (!shop || shop.owner_id !== profile.id) {
      throw new Error('Unauthorized: you can only post events for a shop you own')
    }

    shopId = shop.id
  }

  // Insert into database. Always pending: shop events go through the same
  // admin approval as everyone else's.
  const { data, error } = await supabase
    .from('events')
    .insert([
      {
        name,
        description,
        location,
        date,
        type,
        google_maps_url: googleMapsUrl,
        created_by: user.id,
        shop_id: shopId,
        status: 'pending',
      }
    ])
    .select()

  if (error) {
    console.error('Error submitting event:', error)
    throw new Error('Failed to submit event: ' + error.message)
  }

  // Revalidate the events page
  revalidatePath('/events')

  if (shopId) {
    revalidatePath('/account/shop-profile')
    revalidatePath(`/shops/${shopId}`)
    redirect('/account/shop-profile')
  }

  // Redirect to events page
  redirect('/events')
}

/** Adds `shop` (id, name, logo) to events that were posted by a shop. */
async function attachEventShops<T extends { shop_id: number | null }>(
  events: T[]
): Promise<(T & { shop: EventShop | null })[]> {
  const shopIds = [
    ...new Set(events.map((e) => e.shop_id).filter((id): id is number => id !== null && id !== undefined)),
  ]

  if (shopIds.length === 0) {
    return events.map((e) => ({ ...e, shop: null }))
  }

  const supabase = await createClient()
  const { data } = await supabase.from('shops').select('id, name, logo_url').in('id', shopIds)
  const shopsById = new Map((data ?? []).map((s) => [s.id as number, s as EventShop]))

  return events.map((e) => ({
    ...e,
    shop: e.shop_id !== null && e.shop_id !== undefined ? shopsById.get(e.shop_id) ?? null : null,
  }))
}

export async function getAllEvents() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'approved')
    .order('date', { ascending: true })

  if (error) {
    console.error('Error fetching events:', error)
    return []
  }

  return attachEventShops(data || [])
}

export async function getEventById(id: number) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching event:', error)
    return null
  }

  const [event] = await attachEventShops([data])
  return event
}

/** Approved, upcoming events hosted by a shop (public shop page). */
export async function getUpcomingEventsForShop(shopId: number) {
  const supabase = await createClient()
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('shop_id', shopId)
    .eq('status', 'approved')
    .gte('date', today)
    .order('date', { ascending: true })

  if (error) {
    console.error('Error fetching shop events:', error)
    return []
  }

  return data || []
}

/** Every event a shop has posted, any status (the owner's Shop Profile). */
export async function getShopEventsForOwner(shopId: number) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('shop_id', shopId)
    .order('date', { ascending: false })

  if (error) {
    console.error('Error fetching shop events for owner:', error)
    return []
  }

  return data || []
}

// Get user's event submissions
export async function getUserEventSubmissions() {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('created_by', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching user events:', error)
    return []
  }

  return data || []
}

// Update event
export async function updateEvent(id: number, formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Verify ownership
  const { data: event } = await supabase
    .from('events')
    .select('created_by')
    .eq('id', id)
    .single()

  if (!event || event.created_by !== user.id) {
    throw new Error('Unauthorized: You can only edit your own events')
  }

  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const location = formData.get('location') as string
  const date = formData.get('date') as string
  const type = formData.get('type') as string
  const googleMapsUrl = formData.get('google-maps-url') as string

  const { error } = await supabase
    .from('events')
    .update({
      name,
      description,
      location,
      date,
      type,
      google_maps_url: googleMapsUrl,
    })
    .eq('id', id)

  if (error) {
    console.error('Error updating event:', error)
    throw new Error('Failed to update event')
  }

  revalidatePath('/events')
  revalidatePath(`/events/${id}`)
  revalidatePath('/account/submissions')
  redirect('/account/submissions')
}

// Delete event
export async function deleteEvent(id: number) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized: Must be logged in')
  }

  // Verify ownership
  const { data: event } = await supabase
    .from('events')
    .select('created_by')
    .eq('id', id)
    .single()

  if (!event || event.created_by !== user.id) {
    throw new Error('Unauthorized: You can only delete your own events')
  }

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting event:', error)
    throw new Error('Failed to delete event')
  }

  revalidatePath('/events')
  revalidatePath('/account/submissions')
}

// Get pending events for admin
export async function getPendingEvents() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching pending events:', error)
    return []
  }

  return attachEventShops(data || [])
}

// Get all events for admin
export async function getAllEventsForAdmin() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching all events:', error)
    return []
  }

  return attachEventShops(data || [])
}

// Approve event
export async function approveEvent(id: number) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized: Must be logged in')
  }

  // Update status to approved
  const { error } = await supabase
    .from('events')
    .update({ status: 'approved' })
    .eq('id', id)

  if (error) {
    console.error('Error approving event:', error)
    throw new Error('Failed to approve event')
  }

  revalidatePath('/dashboard/events')
  revalidatePath('/events')
}

// Reject event
export async function rejectEvent(id: number) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized: Must be logged in')
  }

  // Update status to rejected
  const { error } = await supabase
    .from('events')
    .update({ status: 'rejected' })
    .eq('id', id)

  if (error) {
    console.error('Error rejecting event:', error)
    throw new Error('Failed to reject event')
  }

  revalidatePath('/dashboard/events')
  revalidatePath('/events')
}