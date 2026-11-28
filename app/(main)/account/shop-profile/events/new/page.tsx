import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LuArrowLeft } from 'react-icons/lu'
import { NewEventForm } from '@/components/forms/new-event-form'
import { getShopProfileAccess } from '@/lib/actions'

interface NewShopEventPageProps {
  searchParams: Promise<{ shop?: string }>
}

const NewShopEventPage = async ({ searchParams }: NewShopEventPageProps) => {
  const { shop: shopParam } = await searchParams
  const access = await getShopProfileAccess()

  if (!access) {
    redirect('/auth/login')
  }

  // Only shop_owner accounts, and only for a shop they own
  if (!access.canManage) {
    redirect('/account')
  }

  const shop = shopParam
    ? access.shops.find((s) => s.id === Number(shopParam))
    : access.shops[0]

  if (!shop) {
    redirect('/account/shop-profile')
  }

  return (
    <main className='flex-1 flex flex-col gap-4 w-full max-w-3xl'>
      <Link
        href="/account/shop-profile"
        className="text-[#9A4312] hover:underline text-sm font-medium inline-flex items-center gap-2 w-fit"
      >
        <LuArrowLeft size={16} />
        Back to Shop Profile
      </Link>

      <div>
        <h1 className="text-3xl font-black tracking-tighter text-[#431b07]">Create Shop Event</h1>
        <p className="text-gray-600 text-sm mt-2">
          Post an event hosted by {shop.name}. Like all events, it's reviewed by an admin before it goes live.
        </p>
      </div>

      <NewEventForm shop={{ id: shop.id, name: shop.name }} />
    </main>
  )
}

export default NewShopEventPage
