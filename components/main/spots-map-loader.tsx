'use client'

import dynamic from 'next/dynamic'
import type { MapPoint } from './spots-map'

// Leaflet touches `window`, so it must only render on the client.
// `ssr: false` is only allowed inside Client Components, hence this wrapper.
const SpotsMap = dynamic(() => import('./spots-map'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center text-gray-400 text-sm">
      Loading map...
    </div>
  ),
})

interface SpotsMapLoaderProps {
  points: MapPoint[]
  center?: [number, number]
  zoom?: number
}

const SpotsMapLoader = (props: SpotsMapLoaderProps) => <SpotsMap {...props} />

export default SpotsMapLoader
