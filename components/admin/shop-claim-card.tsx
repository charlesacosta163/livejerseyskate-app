'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { LuCheck, LuX, LuMapPin, LuUser, LuStore, LuExternalLink, LuTriangleAlert } from 'react-icons/lu'
import { approveShopClaim, rejectShopClaim } from '@/lib/actions'
import type { ShopClaimWithDetails } from '@/lib/types'

export default function ShopClaimCard({ claim }: { claim: ShopClaimWithDetails }) {
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const router = useRouter()

  const shopName = claim.shop?.name ?? `Shop #${claim.shop_id}`
  const claimantName = claim.claimant?.username ?? 'Unknown user'

  const handleApprove = async () => {
    setIsApproving(true)
    try {
      const result = await approveShopClaim(claim.id)
      if (result.success) {
        toast.success(result.message)
        setShowApproveDialog(false)
        router.refresh()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('Failed to approve claim')
      console.error(error)
    } finally {
      setIsApproving(false)
    }
  }

  const handleReject = async () => {
    setIsRejecting(true)
    try {
      const result = await rejectShopClaim(claim.id)
      if (result.success) {
        toast.success(result.message)
        setShowRejectDialog(false)
        router.refresh()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('Failed to reject claim')
      console.error(error)
    } finally {
      setIsRejecting(false)
    }
  }

  return (
    <div className="bg-white rounded-xl p-6 border-2 border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Logo */}
        {claim.shop?.logo_url ? (
          <div className="size-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={claim.shop.logo_url} alt={shopName} className="w-full h-full object-contain p-1" />
          </div>
        ) : (
          <div className="size-24 flex-shrink-0 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300">
            <LuStore size={36} />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{shopName}</h3>
              {claim.shop?.location && (
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <LuMapPin size={14} />
                  {claim.shop.location}
                </p>
              )}
            </div>
            <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
              Pending
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 mb-4">
            <LuUser size={14} />
            <span>
              Claimed by: <strong>{claimantName}</strong>
              {claim.claimant?.email && <span className="text-gray-400"> ({claim.claimant.email})</span>}
            </span>
            <span className="mx-1">•</span>
            <span className="text-xs text-gray-500">{new Date(claim.created_at).toLocaleDateString()}</span>
          </div>

          {claim.shop?.owner_id !== null && claim.shop?.owner_id !== undefined && (
            <p className="text-xs text-red-600 mb-4">
              This shop already has an owner, so this claim can only be rejected.
            </p>
          )}

          <div className="flex gap-2 mt-auto pt-4 border-t border-gray-200">
            <Button
              onClick={() => setShowApproveDialog(true)}
              disabled={isApproving || isRejecting || (claim.shop?.owner_id ?? null) !== null}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <LuCheck className="mr-2" size={16} />
              Approve
            </Button>

            <Button
              onClick={() => setShowRejectDialog(true)}
              disabled={isApproving || isRejecting}
              variant="destructive"
              className="flex-1"
            >
              <LuX className="mr-2" size={16} />
              Reject
            </Button>

            {claim.shop && (
              <Link href={`/shops/${claim.shop.id}`} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full">
                  <LuExternalLink size={16} /> View
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LuCheck className="text-green-600" size={24} />
              Approve Claim?
            </DialogTitle>
            <DialogDescription>
              Make <strong>{claimantName}</strong> the owner of <strong>"{shopName}"</strong>? They will be able to
              post events for this shop. Any other pending claims on this shop will be rejected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)} disabled={isApproving}>
              Cancel
            </Button>
            <Button onClick={handleApprove} disabled={isApproving} className="bg-green-600 hover:bg-green-700">
              {isApproving ? 'Approving...' : 'Approve Claim'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LuTriangleAlert className="text-red-600" size={24} />
              Reject Claim?
            </DialogTitle>
            <DialogDescription>
              Reject <strong>{claimantName}</strong>'s claim on <strong>"{shopName}"</strong>? They will be able to
              submit a claim again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} disabled={isRejecting}>
              Cancel
            </Button>
            <Button onClick={handleReject} disabled={isRejecting} variant="destructive">
              {isRejecting ? 'Rejecting...' : 'Reject Claim'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
