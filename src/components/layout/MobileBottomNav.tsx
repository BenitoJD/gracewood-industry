'use client'

import { Building2, Images, Menu, Tag } from 'lucide-react'
import Link from 'next/link'
import { Logo } from './Logo'

/**
 * D'LIFE-style mobile bottom navigation: Company · Offers · raised center logo · Gallery · Menu.
 * 72px tall with 11px labels and a raised 72px circular logo button.
 */
export function MobileBottomNav() {
  const itemCls =
    'flex h-full flex-col items-center justify-center gap-[7px] text-[11px] font-normal uppercase leading-none tracking-[0.01em] text-[#111] transition-colors duration-300 hover:text-[#814882]'
  const iconCls = 'size-[25px] text-current transition-colors duration-300'

  return (
    <nav
      aria-label="Mobile quick links"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#ececec] bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.1)] lg:hidden"
    >
      <div className="mx-auto grid h-[72px] max-w-lg grid-cols-5 items-stretch px-3 pb-[env(safe-area-inset-bottom)]">
        <Link href="/about" className={itemCls}>
          <Building2 className={iconCls} strokeWidth={1.3} aria-hidden="true" />
          <span>Company</span>
        </Link>
        <Link href="/offers" className={itemCls}>
          <Tag className={iconCls} strokeWidth={1.3} aria-hidden="true" />
          <span>Offers</span>
        </Link>
        <Link href="/" aria-label="Gracewood Industry — Home" className="relative flex items-center justify-center">
          <span className="absolute -top-[34px] grid size-[72px] place-items-center rounded-full border-[3px] border-white bg-white shadow-[0_0_20px_rgba(0,0,0,0.22)]">
            <Logo href={null} size="mark" priority={false} />
          </span>
        </Link>
        <Link href="/gallery" className={itemCls}>
          <Images className={iconCls} strokeWidth={1.3} aria-hidden="true" />
          <span>Gallery</span>
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => window.dispatchEvent(new Event('gw:open-menu'))}
          className={itemCls}
        >
          <Menu className={iconCls} strokeWidth={1.3} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  )
}
