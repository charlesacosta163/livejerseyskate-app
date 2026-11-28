'use client'

import Link from 'next/link'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { EVENT_MARKER_COLOR, SHOP_MARKER_COLOR } from '@/lib/maps'
import 'leaflet/dist/leaflet.css'

export interface MapPoint {
  key: string
  kind: 'spot' | 'event' | 'shop'
  title: string
  subtitle: string
  location: string
  href: string
  lat: number
  lng: number
}

// Leaflet's default icon paths break under bundlers, so point at copies in /public.
const spotIcon = L.icon({
  iconUrl: '/images/leaflet/marker-icon.png',
  iconRetinaUrl: '/images/leaflet/marker-icon-2x.png',
  shadowUrl: '/images/leaflet/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

// Same pin shape as the default marker, drawn as inline SVG so we can color it.
const createColoredIcon = (fill: string, stroke: string) =>
  L.divIcon({
    className: '',
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="41" viewBox="0 0 25 41">
    <path d="M12.5 0C5.6 0 0 5.6 0 12.5 0 21.9 12.5 41 12.5 41S25 21.9 25 12.5C25 5.6 19.4 0 12.5 0z"
      fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
    <circle cx="12.5" cy="12.5" r="4.5" fill="#fff"/>
  </svg>`,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  })

const eventIcon = createColoredIcon(EVENT_MARKER_COLOR, '#92400e')
const shopIcon = createColoredIcon(SHOP_MARKER_COLOR, '#18181b')

const ICONS = {
  spot: spotIcon,
  event: eventIcon,
  shop: shopIcon,
}

// Roughly centered on New Jersey
const NJ_CENTER: [number, number] = [40.15, -74.6]
const DEFAULT_ZOOM = 8

interface SpotsMapProps {
  points: MapPoint[]
  /** Override the starting view, e.g. to focus on a single shop. */
  center?: [number, number]
  zoom?: number
}

const SpotsMap = ({ points, center = NJ_CENTER, zoom = DEFAULT_ZOOM }: SpotsMapProps) => {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {points.map((point) => (
        <Marker
          key={point.key}
          position={[point.lat, point.lng]}
          icon={ICONS[point.kind]}
        >
          <Popup>
            <div className="flex flex-col gap-1">
              <Link href={point.href} className="font-bold text-base">
                {point.title}
              </Link>
              <span className="text-xs capitalize text-gray-500">{point.subtitle}</span>
              <span className="text-xs text-gray-500">{point.location}</span>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export default SpotsMap
