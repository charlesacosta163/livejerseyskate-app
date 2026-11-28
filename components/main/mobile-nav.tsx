'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LuLayoutDashboard, LuLogIn, LuMenu, LuStore, LuUser, LuX } from 'react-icons/lu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { LogoutButton } from '../logout-button'
import { navLinks } from './nav-links'

export interface MobileNavUser {
  username: string
  isShopOwner: boolean
  isAdmin: boolean
}

const itemClass =
  'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-[#431b07] hover:bg-[#FEE0AA] transition-colors'

/**
 * Mobile menu. Signed out: hamburger with the nav links + a Login item.
 * Signed in: the profile avatar is the trigger, and the dropdown holds the
 * nav links plus the account actions.
 */
const MobileNav = ({ user }: { user: MobileNavUser | null }) => {
  const [open, setOpen] = useState(false)

  // The navbar lives in the layout, so it doesn't unmount on navigation.
  const close = () => setOpen(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {user ? (
        <PopoverTrigger
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-[#9A4312] text-white hover:bg-[#7a3410] transition-colors shadow-md hover:shadow-lg text-lg font-bold"
        >
          {user.username?.[0]?.toUpperCase() || 'U'}
        </PopoverTrigger>
      ) : (
        <PopoverTrigger
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="w-10 h-10 flex items-center justify-center rounded-full text-[#431b07] hover:bg-[#FEE0AA] transition-colors"
        >
          {open ? <LuX size={22} /> : <LuMenu size={22} />}
        </PopoverTrigger>
      )}

      <PopoverContent className="w-56 p-2" align="end">
        <nav className="flex flex-col gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={close} className={itemClass}>
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          ))}

          <div className="border-t border-gray-200 my-1" />

          {user ? (
            <>
              <Link href="/account" onClick={close} className={itemClass}>
                <LuUser size={16} />
                <span>View Account</span>
              </Link>

              {user.isShopOwner && (
                <Link
                  href="/account/shop-profile"
                  onClick={close}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold bg-amber-500 text-white hover:bg-amber-600 transition-colors"
                >
                  <LuStore size={16} />
                  <span>Shop Profile</span>
                </Link>
              )}

              {user.isAdmin && (
                <Link
                  href="/dashboard"
                  onClick={close}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold bg-blue-300 text-white hover:bg-blue-400 transition-colors"
                >
                  <LuLayoutDashboard size={16} />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              <div className="border-t border-gray-200 my-1" />

              <LogoutButton />
            </>
          ) : (
            <Link
              href="/auth/login"
              onClick={close}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold bg-[#9A4312] text-white hover:bg-[#7a3410] transition-colors"
            >
              <LuLogIn size={16} />
              <span>Login</span>
            </Link>
          )}
        </nav>
      </PopoverContent>
    </Popover>
  )
}

export default MobileNav
