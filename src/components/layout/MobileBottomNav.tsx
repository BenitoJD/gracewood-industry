'use client'

import { Building2, Images, Menu, Tag } from 'lucide-react'
import Link from 'next/link'
import { Logo } from './Logo'

/**
 * D'LIFE-style mobile bottom navigation: Company · Offers · center logo · Gallery · Menu.
 * The MENU button opens the shared navigation drawer in HeaderClient via a window event.
 */
export function MobileBottomNav() {
  const itemCls =
    'flex h-full flex-col items-center justify-center gap-[3px] text-[9px] font-normal uppercase leading-none tracking-[0.02em] text-[#212529] min-[380px]:text-[10px]'
  const iconCls = 'size-[21px] text-[#212529]'

  return (
    <nav
      aria-label="Mobile quick links"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e9e9e9] bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.1)] lg:hidden"
    >
      <div className="mx-auto grid h-[64px] max-w-lg grid-cols-5 items-stretch px-1 pb-[env(safe-area-inset-bottom)]">
        <Link href="/about" className={itemCls}>
          <Building2 className={iconCls} strokeWidth={1.5} aria-hidden="true" />
          <span>Company</span>
        </Link>
        <Link href="/offers" className={itemCls}>
          <Tag className={iconCls} strokeWidth={1.5} aria-hidden="true" />
          <span>Offers</span>
        </Link>
        <Link href="/" aria-label="Gracewood Industry — Home" className="relative flex items-center justify-center">
          <span className="absolute -top-[31px] grid size-[62px] place-items-center rounded-full border-[3px] border-white bg-white shadow-[0_4px_20px_rgba(0,0,0,0.22)]">
            <Logo tone="purple" size="mark" />
          </span>
        </Link>
        <Link href="/gallery" className={itemCls}>
          <Images className={iconCls} strokeWidth={1.5} aria-hidden="true" />
          <span>Gallery</span>
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => window.dispatchEvent(new Event('gw:open-menu'))}
          className={itemCls}
        >
          <Menu className={iconCls} strokeWidth={1.5} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  )
}
