import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LuArrowLeft, LuGlobe, LuMapPin, LuStore } from 'react-icons/lu'
import { TbBrandGoogleMaps } from 'react-icons/tb'
import { getShopById, getShopClaimContext, getUpcomingEventsForShop } from '@/lib/actions'
import EventCard from '@/components/main/event-card'
import { getClaimButtonState } from '@/lib/shop-claims'
import ClaimShopButton from '@/components/main/claim-shop-button'
import { parseGoogleMapsCoords } from '@/lib/maps'
import SpotsMapLoader from '@/components/main/spots-map-loader'
import type { MapPoint } from '@/components/main/spots-map'

interface ShopPageProps {
  params: Promise<{ id: string }>
}

const ShopPage = async ({ params }: ShopPageProps) => {
  const { id } = await params
  const shop = await getShopById(Number(id))

  if (!shop) {
    notFound()
  }

  const [claimContext, upcomingEvents] = await Promise.all([
    getShopClaimContext(),
    getUpcomingEventsForShop(shop.id),
  ])
  const coords = parseGoogleMapsCoords(shop.google_maps_url)
  const points: MapPoint[] = coords
    ? [
        {
          key: `shop-${shop.id}`,
          kind: 'shop',
          title: shop.name,
          subtitle: 'Skate shop',
          location: shop.location,
          href: `/shops/${shop.id}`,
          lat: coords.lat,
          lng: coords.lng,
        },
      ]
    : []

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link
        href="/shops"
        className="text-[#9A4312] hover:underline text-sm font-medium inline-flex items-center gap-2 w-fit"
      >
        <LuArrowLeft size={16} />
        Back to Shops
      </Link>

      <div className="bg-white rounded-[25px] p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          {shop.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shop.logo_url}
              alt={`${shop.name} logo`}
              className="size-20 rounded-xl object-contain bg-gray-50 p-1"
            />
          ) : (
            <div className="size-20 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300">
              <LuStore size={36} />
            </div>
          )}
          <div className="flex flex-col">
            <h1 className="text-3xl font-black tracking-tight text-[#431b07]">{shop.name}</h1>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <LuMapPin size={14} /> {shop.location}
            </span>
          </div>
        </div>

        {shop.description && (
          <p className="text-gray-700 leading-relaxed">{shop.description}</p>
        )}

        <div className="flex flex-wrap gap-2">
          {shop.website_url && (
            <Link href={shop.website_url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="font-bold">
                <LuGlobe className="inline" /> Website
              </Button>
            </Link>
          )}
          {shop.google_maps_url && (
            <Link href={shop.google_maps_url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="font-bold">
                <TbBrandGoogleMaps className="inline" /> Open in Google Maps
              </Button>
            </Link>
          )}
          <ClaimShopButton shopId={shop.id} state={getClaimButtonState(shop, claimContext)} />
        </div>
      </div>

      {coords ? (
        <div className="h-[350px] w-full overflow-hidden rounded-[20px] border border-gray-200 z-0">
          <SpotsMapLoader points={points} center={[coords.lat, coords.lng]} zoom={14} />
        </div>
      ) : (
        <p className="text-sm text-gray-400">No map location available for this shop.</p>
      )}

      {upcomingEvents.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-black tracking-tighter text-[#9A4312]">
            Upcoming Events ({upcomingEvents.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ShopPage
