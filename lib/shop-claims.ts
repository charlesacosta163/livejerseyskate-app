import type { Shop, ShopClaimContext } from '@/lib/types'

export type ClaimButtonState =
  | 'hidden'   // nothing to show
  | 'claim'    // shop owner can press "Claim"
  | 'pending'  // this viewer has a pending claim on this shop
  | 'yours'    // this viewer owns the shop
  | 'claimed'  // someone else owns it

/**
 * Decides what the claim area on a shop should show for the current viewer.
 * Only `shop_owner` accounts ever get the clickable Claim button.
 *
 * Note: a shop owner who already has a claim on a *different* shop still sees
 * "claim" here on purpose. Pressing it shows a toast explaining they already
 * have a claim, and the server enforces it too.
 */
export function getClaimButtonState(shop: Shop, ctx: ShopClaimContext): ClaimButtonState {
  if (shop.owner_id !== null) {
    return ctx.profileId !== null && shop.owner_id === ctx.profileId ? 'yours' : 'claimed'
  }

  if (!ctx.canClaim) return 'hidden'

  if (ctx.activeClaim?.shop_id === shop.id && ctx.activeClaim.status === 'pending') {
    return 'pending'
  }

  return 'claim'
}
