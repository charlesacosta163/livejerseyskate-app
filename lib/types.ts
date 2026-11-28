export interface UserProfile {
  id: number
  created_at: string
  username: string
  bio: string | null
  role: string
  email: string
  user_id: string
}

export interface Shop {
  /** Also used as the page URL: /shops/[id] */
  id: number
  created_at: string
  name: string
  description: string | null
  location: string
  logo_url: string | null
  website_url: string
  google_maps_url: string
  /** user_profiles id of the approved owner, null when unclaimed */
  owner_id: number | null
}

/** The shop an event is hosted by (events.shop_id), attached for display. */
export interface EventShop {
  id: number
  name: string
  logo_url: string | null
}

export type ClaimStatus = 'pending' | 'approved' | 'rejected'

export interface ShopClaim {
  id: number
  created_at: string
  /** Supabase auth user id (uuid) of the claimant */
  user_id: string
  shop_id: number
  status: ClaimStatus
}

/** Result returned by claim server actions so the UI can show a toast. */
export type ActionResult =
  | { success: true; message: string }
  | { success: false; error: string }

/** What the current viewer is allowed to do with shop claims. */
export interface ShopClaimContext {
  /** null when signed out */
  role: string | null
  /** true for shop_owner accounts (and the super user); only these see the Claim button */
  canClaim: boolean
  /** user_profiles.id of the viewer, null when signed out */
  profileId: number | null
  /** The viewer's pending/approved claim, if any (one allowed per user) */
  activeClaim: { shop_id: number; status: ClaimStatus } | null
}

/** A claim joined with its shop and claimant, for the admin dashboard. */
export interface ShopClaimWithDetails extends ShopClaim {
  shop: Shop | null
  claimant: {
    username: string
    email: string
  } | null
}

/** A user_profiles row plus the shops they own, for the admin Manage Users page. */
export interface ManagedUser extends UserProfile {
  shops: { id: number; name: string }[]
}

export interface SkateSpot {
  id: number
  created_at: string
  title: string
  description: string
  image_url: string | null
  location: string
  spot_type: string
  bust_level: number
  google_maps_url: string
  user_id: string
  status: 'pending' | 'approved' | 'rejected'
  user_profiles?: {
    username: string
  }
}
