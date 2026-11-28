'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { updateShopProfile } from '@/lib/actions'
import type { Shop } from '@/lib/types'

export default function EditShopForm({ shop }: { shop: Shop }) {
  const [isPending, startTransition] = useTransition()
  const [description, setDescription] = useState(shop.description ?? '')
  const router = useRouter()

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await updateShopProfile(shop.id, formData)

      if (!result.success) {
        toast.error(result.error)
        return
      }

      // Warn (instead of plain success) when the map link can't be plotted
      if (result.message.includes("won't appear on the map")) {
        toast.warning(result.message, { duration: 8000 })
      } else {
        toast.success(result.message)
      }
      router.refresh()
    })
  }

  return (
    <form
      action={handleSubmit}
      className="flex flex-col gap-4
        [&>div>input]:text-sm
        [&>div>textarea]:text-sm
      "
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={`name-${shop.id}`} className="text-xs font-medium">Shop Name *</label>
        <input
          id={`name-${shop.id}`}
          type="text"
          name="name"
          defaultValue={shop.name}
          maxLength={100}
          className="border border-gray-200 rounded-lg px-4 py-2"
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`description-${shop.id}`} className="text-xs font-medium">Description</label>
        <textarea
          id={`description-${shop.id}`}
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={1000}
          className="border border-gray-200 rounded-lg px-4 py-2 min-h-[120px]"
          placeholder="Tell skaters about your shop: what you sell, hours, community events..."
        />
        <span className="text-xs text-gray-400 self-end">{description.length}/1000</span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`location-${shop.id}`} className="text-xs font-medium">Address *</label>
        <input
          id={`location-${shop.id}`}
          type="text"
          name="location"
          defaultValue={shop.location}
          className="border border-gray-200 rounded-lg px-4 py-2"
          placeholder="e.g. 43 E Cherry St, Rahway, NJ 07065"
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`website-${shop.id}`} className="text-xs font-medium">Website *</label>
        <input
          id={`website-${shop.id}`}
          type="url"
          name="website-url"
          defaultValue={shop.website_url}
          className="border border-gray-200 rounded-lg px-4 py-2"
          placeholder="https://yourshop.com"
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`maps-${shop.id}`} className="text-xs font-medium">Google Maps URL *</label>
        <input
          id={`maps-${shop.id}`}
          type="url"
          name="google-maps-url"
          defaultValue={shop.google_maps_url}
          className="border border-gray-200 rounded-lg px-4 py-2"
          placeholder="https://www.google.com/maps/place/..."
          required
        />
        <span className="text-xs text-gray-400">
          Use the full link from your browser's address bar so your shop shows up on the map.
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`logo-${shop.id}`} className="text-xs font-medium">Logo URL</label>
        <input
          id={`logo-${shop.id}`}
          type="url"
          name="logo-url"
          defaultValue={shop.logo_url ?? ''}
          className="border border-gray-200 rounded-lg px-4 py-2"
          placeholder="https://..."
        />
      </div>

      <Button type="submit" disabled={isPending} className="self-start bg-[#9A4312] hover:bg-[#7a3410]">
        {isPending ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  )
}
