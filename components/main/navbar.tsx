import Link from 'next/link';
import Image from 'next/image';

import liveJerseySkateLogo from '@/public/images/livejerseyskate-app-logo.png'

import LoginDropdownButton from './login-button';
import MobileNav from './mobile-nav';
import { navLinks } from './nav-links';


const Navbar = () => {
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

                    {/* Mobile dropdown */}
                    <div className="sm:hidden">
                        <MobileNav />
                    </div>

                    <LoginDropdownButton />
                </section>
            </nav>
        </header>
  )
}

export default Navbar
