import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LuBookUser, LuSettings, LuSquareCheckBig, LuStore } from 'react-icons/lu'
import AccountNavTabs from '@/components/main/account-nav-tabs'
import { getShopProfileAccess } from '@/lib/actions'

// Shared by every /account/* page: mobile tabs + desktop sidebar.
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const access = await getShopProfileAccess()

  if (!access) {
    redirect('/auth/login')
  }

  return (
    <div className='flex flex-col gap-4'>

      {/* Mobile horizontal tabs */}
      <AccountNavTabs showShopProfile={access.canManage} />

      <div className='flex md:flex-row flex-col gap-4 items-start'>

        {/* Desktop sidebar */}
        <aside id="sidebar-nav" className='hidden md:block w-[200px]'>
          <nav className='flex flex-col gap-2'>
            <Link href="/account" className='text-lg font-semibold tracking-tight'><LuBookUser className='inline' /> Account</Link>
            <Link href="/account/submissions" className='text-lg font-semibold tracking-tight'><LuSquareCheckBig className='inline' /> Submissions</Link>
            {access.canManage && (
              <Link href="/account/shop-profile" className='text-lg font-semibold tracking-tight'><LuStore className='inline' /> Shop Profile</Link>
            )}
            <Link href="/account/settings" className='text-lg font-semibold tracking-tight'><LuSettings className='inline' /> Settings</Link>
          </nav>
        </aside>

        {children}
      </div>
    </div>
  )
}
