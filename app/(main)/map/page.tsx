import { getAllEvents, getAllShops, getAllSkateSpots } from '@/lib/actions'
import {
  EVENT_MARKER_COLOR,
  SHOP_MARKER_COLOR,
  SPOT_MARKER_COLOR,
  parseGoogleMapsCoords,
} from '@/lib/maps'
import { eventTypes } from '@/lib/events-data'
import SpotsMapLoader from '@/components/main/spots-map-loader'
import type { MapPoint } from '@/components/main/spots-map'

const MapPage = async () => {
  const [spots, events, shops] = await Promise.all([
    getAllSkateSpots(),
    getAllEvents(),
    getAllShops(),
  ])

  // Only show events from today onwards (YYYY-MM-DD compares correctly as a string)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
  const upcomingEvents = events.filter((event) => String(event.date).slice(0, 10) >= today)

  // Only items whose Google Maps link contains coordinates can be plotted
  const spotPoints: MapPoint[] = spots.flatMap((spot) => {
    const coords = parseGoogleMapsCoords(spot.google_maps_url)
    if (!coords) return []

    return [
      {
        key: `spot-${spot.id}`,
        kind: 'spot' as const,
        title: spot.title,
        subtitle: spot.spot_type,
        location: spot.location,
        href: `/spots/${spot.id}`,
        lat: coords.lat,
        lng: coords.lng,
      },
    ]
  })

  const eventPoints: MapPoint[] = upcomingEvents.flatMap((event) => {
    const coords = parseGoogleMapsCoords(event.google_maps_url)
    if (!coords) return []

    const typeLabel = eventTypes[event.type as keyof typeof eventTypes]?.label ?? event.type
    const dateLabel = new Date(event.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })

    return [
      {
        key: `event-${event.id}`,
        kind: 'event' as const,
        title: event.name,
        subtitle: `${typeLabel} · ${dateLabel}${event.shop ? ` · Hosted by ${event.shop.name}` : ''}`,
        location: event.location,
        href: `/events/${event.id}`,
        lat: coords.lat,
        lng: coords.lng,
      },
    ]
  })

  const shopPoints: MapPoint[] = shops.flatMap((shop) => {
    const coords = parseGoogleMapsCoords(shop.google_maps_url)
    if (!coords) return []

    return [
      {
        key: `shop-${shop.id}`,
        kind: 'shop' as const,
        title: shop.name,
        subtitle: 'Skate shop',
        location: shop.location,
        href: `/shops/${shop.id}`,
        lat: coords.lat,
        lng: coords.lng,
      },
    ]
  })

  const points = [...spotPoints, ...eventPoints, ...shopPoints]
  const totalCount = spots.length + upcomingEvents.length + shops.length
  const skippedCount = totalCount - points.length

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tighter text-[#431b07]">
          The Spots/Events/Shops Map
        </h1>
        <p className="text-gray-400 font-medium text-sm">
          {points.length} {points.length === 1 ? 'entry' : 'entries'} on the map
          {skippedCount > 0 && ` (${skippedCount} without a usable map link)`}
        </p>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm font-medium">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ backgroundColor: SPOT_MARKER_COLOR }} />
            Spots ({spotPoints.length})
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ backgroundColor: EVENT_MARKER_COLOR }} />
            Upcoming events ({eventPoints.length})
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ backgroundColor: SHOP_MARKER_COLOR }} />
            Shops ({shopPoints.length})
          </span>
        </div>
      </section>

      <div className="h-[60vh] min-h-[400px] w-full overflow-hidden rounded-[20px] border border-gray-200 z-0">
        <SpotsMapLoader points={points} />
      </div>
    </div>
  )
}

export default MapPage
