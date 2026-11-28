import Link from 'next/link';
import Image from 'next/image';

import liveJerseySkateLogo from '@/public/images/livejerseyskate-app-logo.png'

import { getOrCreateUserProfile } from '@/lib/supabase/user-actions';
import { hasRole } from '@/lib/roles';

import LoginDropdownButton from './login-button';
import MobileNav from './mobile-nav';
import { navLinks } from './nav-links';

const Navbar = async () => {
  const userProfile = await getOrCreateUserProfile()

  return (
    <header className="max-w-[1000px] w-full px-4 py-2">
            <nav className="flex justify-between items-center">

                <Link href='/' className="font-black tracking-tight text-2xl"><Image src={liveJerseySkateLogo} width={75} alt='LiveJerseySkate Logo'/></Link>

                <section className="flex gap-4 items-center text-sm font-medium">
                    {/* Desktop links */}
                    {navLinks.map(({ href, label, icon: Icon }) => (
                        <Link key={href} href={href} className="hidden sm:inline">
                            <Icon className='inline'/> {label}
                        </Link>
                    ))}

                    {/* Desktop: login button / avatar menu */}
                    <div className="hidden sm:block">
                        <LoginDropdownButton userProfile={userProfile} />
                    </div>

                    {/* Mobile: hamburger (or the avatar when signed in) */}
                    <div className="sm:hidden">
                        <MobileNav
                            user={
                                userProfile
                                    ? {
                                          username: userProfile.username,
                                          isShopOwner: hasRole(userProfile, 'shop_owner'),
                                          isAdmin: hasRole(userProfile, 'admin'),
                                      }
                                    : null
                            }
                        />
                    </div>
                </section>
            </nav>
        </header>
  )
}

export default Navbar
