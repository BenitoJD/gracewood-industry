'use client'

import { Building2, Images, Menu, Tag } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useState } from 'react'
import { Logo } from './Logo'

/**
 * D'LIFE fixedBottom: shown only below 468px - Company · Rates · raised center logo · Gallery · Menu.
 */
export function MobileBottomNav() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onMenuState = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail
      setMenuOpen(Boolean(detail?.open))
    }
    window.addEventListener('gw:menu-state', onMenuState)
    return () => window.removeEventListener('gw:menu-state', onMenuState)
  }, [])

  const itemCls =
    'flex h-full flex-col items-center justify-center gap-[6px] text-[11px] font-normal uppercase leading-none tracking-[0.01em] text-[#000] transition-colors duration-500 min-[370px]:gap-[10px] min-[400px]:text-[12px] hover:text-[#5a3522]'
  const iconCls = 'size-[23px] text-current transition-colors duration-500 min-[370px]:size-[26px]'

  return (
    <nav aria-label="Mobile quick links" className="dl-bottom-bar fixed inset-x-0 bottom-0 z-[70] px-[15px] min-[468px]:hidden">
      <div className="relative z-10 grid h-[calc(65px+env(safe-area-inset-bottom))] grid-cols-5 items-stretch min-[370px]:h-[calc(72px+env(safe-area-inset-bottom))] min-[400px]:h-[calc(78px+env(safe-area-inset-bottom))]">
        <Link href="/about" className={itemCls}>
          <Building2 className={iconCls} strokeWidth={1.35} aria-hidden="true" />
          <span>Company</span>
        </Link>
        <Link href="/offers" className={itemCls}>
          <Tag className={iconCls} strokeWidth={1.35} aria-hidden="true" />
          <span>Rates</span>
        </Link>
        <Link href="/" aria-label="Gracewood Industry: Home" className="relative flex items-center justify-center">
          <span className="absolute left-1/2 top-0 grid size-[65px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_0_20px_rgba(0,0,0,0.2)] min-[370px]:size-[72px] min-[400px]:size-[78px]">
            <Logo
              href={null}
              size="mark"
              priority={false}
              sizes="(min-width: 400px) 60px, (min-width: 370px) 56px, 50px"
              className="size-[50px] min-[370px]:size-[56px] min-[400px]:size-[60px]"
            />
          </span>
        </Link>
        <Link href="/gallery" className={itemCls}>
          <Images className={iconCls} strokeWidth={1.35} aria-hidden="true" />
          <span>Gallery</span>
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="gw-mobile-drawer"
          onClick={() => window.dispatchEvent(new Event('gw:open-menu'))}
          className={itemCls}
        >
          <Menu className={iconCls} strokeWidth={1.35} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  )
}
