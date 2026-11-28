'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LuMenu, LuX } from 'react-icons/lu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { navLinks } from './nav-links'

const MobileNav = () => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="w-10 h-10 flex items-center justify-center rounded-full text-[#431b07] hover:bg-[#FEE0AA] transition-colors"
      >
        {open ? <LuX size={22} /> : <LuMenu size={22} />}
      </PopoverTrigger>

      <PopoverContent className="w-48 p-2" align="end">
        <nav className="flex flex-col gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              // The navbar lives in the layout, so it doesn't unmount on navigation.
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-[#431b07] hover:bg-[#FEE0AA] transition-colors"
            >
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </PopoverContent>
    </Popover>
  )
}

export default MobileNav
