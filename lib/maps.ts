// Spot markers use Leaflet's default blue pin; events use this color.
export const SPOT_MARKER_COLOR = '#2a81cb'
export const EVENT_MARKER_COLOR = '#f59e0b'
export const SHOP_MARKER_COLOR = '#3f3f46'

export interface Coordinates {
  lat: number
  lng: number
}

const NUM = '(-?\\d+(?:\\.\\d+)?)'

const PATTERNS: RegExp[] = [
  // Exact place pin: !3d<lat>!4d<lng>
  new RegExp(`!3d${NUM}!4d${NUM}`),
  // Viewport center: @<lat>,<lng>
  new RegExp(`@${NUM},${NUM}`),
  // Query-style links: ?q=<lat>,<lng> or ?ll=<lat>,<lng>
  new RegExp(`[?&](?:q|ll)=${NUM},${NUM}`),
]

/**
 * Extracts coordinates from a long-form Google Maps URL.
 * Returns null for short links (maps.app.goo.gl) or URLs without coordinates.
 */
export function parseGoogleMapsCoords(url: string | null | undefined): Coordinates | null {
  if (!url) return null

  // Decode so %2C etc. don't break matching (e.g. ?q=40.7%2C-74.0)
  let decoded = url
  try {
    decoded = decodeURIComponent(url)
  } catch {
    // keep the raw url if it is malformed
  }

  for (const pattern of PATTERNS) {
    const match = decoded.match(pattern)
    if (!match) continue

    const lat = parseFloat(match[1])
    const lng = parseFloat(match[2])

    if (Number.isNaN(lat) || Number.isNaN(lng)) continue
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) continue

    return { lat, lng }
  }

  return null
}
