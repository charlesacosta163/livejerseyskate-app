import { LuCalendarDays, LuMap, LuMapPinCheck, LuStore } from 'react-icons/lu'

// Single source of truth for the desktop links and the mobile dropdown.
export const navLinks = [
  { href: '/spots', label: 'Spots', icon: LuMapPinCheck },
  { href: '/shops', label: 'Shops', icon: LuStore },
  { href: '/map', label: 'Map', icon: LuMap },
  { href: '/events', label: 'Events', icon: LuCalendarDays },
]
