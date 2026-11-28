import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  LuBadgeCheck,
  LuCalendar,
  LuClock,
  LuExternalLink,
  LuMapPin,
  LuPencil,
  LuPlus,
  LuStore,
} from 'react-icons/lu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import EditShopForm from '@/components/forms/edit-shop-form'
import {
  getShopById,
  getShopClaimContext,
  getShopEventsForOwner,
  getShopProfileAccess,
} from '@/lib/actions'

const ShopProfilePage = async () => {
  const access = await getShopProfileAccess()

  if (!access) {
    redirect('/auth/login')
  }

  const header = (
    <div>
      <h1 className='text-2xl font-bold tracking-tight'>Shop Profile</h1>
      <p className='text-sm text-gray-500'>Manage how your shop appears to skaters.</p>
    </div>
  )

  // Only the shop_owner role can see this page
  if (!access.canManage) {
    redirect('/account')
  }

  // Shop owner without an approved shop yet: show where their claim stands
  if (access.shops.length === 0) {
    const claimContext = await getShopClaimContext()
    const claimedShop = claimContext.activeClaim
      ? await getShopById(claimContext.activeClaim.shop_id)
      : null

    return (
      <main className='flex-1 flex flex-col gap-4 w-full'>
        {header}
        <div className='bg-white rounded-lg p-8 text-center flex flex-col items-center gap-3'>
          <LuStore size={32} className='text-gray-300' />
          {claimContext.activeClaim && claimedShop ? (
            <>
              <p className='text-gray-700 flex items-center gap-2'>
                <LuClock size={16} /> Your claim on <strong>{claimedShop.name}</strong> is pending admin review.
              </p>
              <p className='text-sm text-gray-400'>You'll be able to edit your shop here once it's approved.</p>
            </>
          ) : (
            <>
              <p className='text-gray-500'>You haven't claimed a shop yet.</p>
              <Link href='/shops'>
                <Button className='bg-[#9A4312] hover:bg-[#7a3410]'>Find your shop</Button>
              </Link>
            </>
          )}
        </div>
      </main>
    )
  }

  const eventsByShop = await Promise.all(
    access.shops.map(async (shop) => [shop.id, await getShopEventsForOwner(shop.id)] as const)
  )
  const shopEvents = new Map(eventsByShop)

  return (
    <main className='flex-1 flex flex-col gap-4 w-full max-w-3xl'>
      {header}

      {access.shops.map((shop) => (
        <section key={shop.id} className='bg-white rounded-lg p-6 flex flex-col gap-6'>
          {/* Summary */}
          <div className='flex items-center gap-4'>
            {shop.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shop.logo_url}
                alt={`${shop.name} logo`}
                className='size-16 rounded-xl object-contain bg-gray-50 p-1'
              />
            ) : (
              <div className='size-16 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300'>
                <LuStore size={28} />
              </div>
            )}
            <div className='flex-1 flex flex-col'>
              <span className='text-xl font-bold tracking-tight flex items-center gap-2'>
                {shop.name}
                <LuBadgeCheck size={18} className='text-green-600' aria-label='Verified owner' />
              </span>
              <span className='text-sm text-gray-500 flex items-center gap-1'>
                <LuMapPin size={14} /> {shop.location}
              </span>
            </div>
            <Link href={`/shops/${shop.id}`}>
              <Button variant='outline' size='sm' className='text-xs'>
                <LuExternalLink size={14} className='mr-1' /> View public page
              </Button>
            </Link>
          </div>

          <div className='border-t border-gray-100' />

          {/* Edit */}
          <div className='flex flex-col gap-4'>
            <h2 className='text-lg font-semibold tracking-tight'>Edit details</h2>
            <EditShopForm shop={shop} />
          </div>

          <div className='border-t border-gray-100' />

          {/* Events hosted by this shop */}
          <div className='flex flex-col gap-4'>
            <div className='flex items-center justify-between gap-2'>
              <h2 className='text-lg font-semibold tracking-tight'>Shop events</h2>
              <Link href={`/account/shop-profile/events/new?shop=${shop.id}`}>
                <Button size='sm' className='bg-[#8daaff] hover:bg-[#7a99ee] text-white font-bold'>
                  <LuPlus size={14} className='mr-1' /> Create event
                </Button>
              </Link>
            </div>

            {(shopEvents.get(shop.id) ?? []).length === 0 ? (
              <div className='rounded-lg border-2 border-dashed border-gray-200 p-6 text-center'>
                <p className='text-sm text-gray-400'>
                  No events yet. Events you post here show as hosted by {shop.name} once approved.
                </p>
              </div>
            ) : (
              <div className='flex flex-col gap-2'>
                {(shopEvents.get(shop.id) ?? []).map((event) => (
                  <div
                    key={event.id}
                    className='flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-gray-200 p-3'
                  >
                    <div className='flex-1 flex flex-col gap-1'>
                      <span className='font-bold tracking-tight'>{event.name}</span>
                      <span className='text-xs text-gray-500 flex items-center gap-1'>
                        <LuCalendar size={12} />
                        {new Date(event.date + 'T00:00:00').toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {event.status === 'approved' && (
                      <Badge className='bg-green-500 text-white text-xs'>✓ Approved</Badge>
                    )}
                    {event.status === 'pending' && (
                      <Badge className='bg-orange-500 text-white text-xs'>⏳ Pending Review</Badge>
                    )}
                    {event.status === 'rejected' && (
                      <Badge variant='destructive' className='text-xs'>✗ Rejected</Badge>
                    )}

                    <div className='flex gap-2'>
                      <Link href={`/account/submissions/events/${event.id}/edit`}>
                        <Button size='sm' variant='outline' className='text-xs'>
                          <LuPencil size={14} className='mr-1' /> Edit
                        </Button>
                      </Link>
                      {event.status === 'approved' && (
                        <Link href={`/events/${event.id}`}>
                          <Button size='sm' variant='outline' className='text-xs'>
                            <LuExternalLink size={14} className='mr-1' /> View
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </main>
  )
}

export default ShopProfilePage
