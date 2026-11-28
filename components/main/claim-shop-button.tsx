'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { LuBadgeCheck, LuClock, LuSparkles } from 'react-icons/lu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { submitShopClaim } from '@/lib/actions'
import type { ClaimButtonState } from '@/lib/shop-claims'

interface ClaimShopButtonProps {
  shopId: number
  state: ClaimButtonState
}

export default function ClaimShopButton({ shopId, state }: ClaimShopButtonProps) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  if (state === 'hidden') return null

  if (state === 'claimed') {
    return (
      <Badge variant="outline" className="h-8 px-3 font-bold text-green-700 border-green-300 bg-green-50">
        <LuBadgeCheck className="inline mr-1" /> Verified
      </Badge>
    )
  }

  if (state === 'yours') {
    return (
      <Badge className="h-8 px-3 font-bold bg-green-600 text-white">
        <LuBadgeCheck className="inline mr-1" /> Verified · Your shop
      </Badge>
    )
  }

  if (state === 'pending') {
    return (
      <Button disabled variant="outline" className="font-bold">
        <LuClock className="inline" /> Claim pending
      </Button>
    )
  }

  const handleClaim = () => {
    startTransition(async () => {
      const result = await submitShopClaim(shopId)

      if (result.success) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Button
      onClick={handleClaim}
      disabled={isPending}
      className="bg-blue-500 hover:bg-blue-600 text-white font-bold"
    >
      <LuSparkles className="inline" /> {isPending ? 'Claiming...' : 'Claim'}
    </Button>
  )
}
