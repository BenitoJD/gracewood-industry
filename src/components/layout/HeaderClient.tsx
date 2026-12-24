'use client'

import { Phone, Search } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher'
import { stripLocalePrefix } from '@/i18n/config'
import { cn } from '@/lib/format'
import { Logo } from './Logo'

export type HeaderRoom = { name: string; slug: string; tagline?: string | null }
export type HeaderProps = {
  siteName: string
  phone: string
  phoneE164: string
  whatsappHref: string
  email: string
  hours: string
  addressLines: string[]
  tickerCities: string[]
  mapsUrl: string
  rooms: HeaderRoom[]
}

const WHAT_WE_DO_LINKS = [
  { label: 'What We Machine', href: '/products' },
  { label: 'How Job Work Works', href: '/design-and-build' },
]

/** D'LIFE `.deskCatDropdown` (#Cat0): 6-row white 225px utility list under the desktop hamburger. */
const DESKTOP_UTILITY_LINKS = [
  { label: 'Instant Job Estimate', href: '/estimate' },
  { label: 'Finish Finder', href: '/style-quiz' },
  { label: 'Trade Partners', href: '/referrals' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Careers', href: '/careers' },
]

const PRODUCT_ORDER = [
  'kitchen-components',
  'wardrobe-components',
  'furniture-parts',
  'shutters-doors',
  'feature-panels',
  'drawer-hardware-parts',
]

const TICKER_FALLBACK = ['Chettikulam, Nagercoil', 'Factory & Pickup Point', 'Mon–Sat · 9:00 AM – 7:00 PM', 'Pickup or delivery at actuals']

function buildTickerCities(cities: string[]) {
  const base = cities.map((c) => c.trim()).filter(Boolean)
  return base.length ? base.slice(0, 6) : TICKER_FALLBACK
}

/** Routes that start with a plain white header instead of an image banner. Everything else starts with PageHero or the home hero. */
const NO_HERO_RE =
  /^\/thank-you$|^\/blog\/(?!category(?:\/|$))[^/]+$|^\/offers\/[^/]+$|^\/products\/[^/]+\/[^/]+\/[^/]+$|^\/testimonials\/[^/]+$/

/** D'LIFE 12×12 chevron (rotates 180° on hover/open). */
function DlChevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={cn('size-3 shrink-0 transition-transform duration-300', className)} aria-hidden="true">
      <path d="M1.5 3.5 6 8.2l4.5-4.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * D'LIFE burger button:
 * - desktop nav (.HoverMenuBtn): 40px wide, 1px bars, 6px gaps
 * - mobile strip (.MenuIcon): 22px wide, 2px bars, 4px gaps, middle bar 50% → 100% on hover
 * Opening the mobile drawer morphs the three bars into the 3-bar X used in the drawer header.
 */
function HeaderHamburger({
  className,
  onClick,
  open,
  expanded,
  variant = 'mobile',
  ariaControls,
  ariaHasPopup = 'dialog',
}: {
  className?: string
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void
  open: boolean
  expanded?: boolean
  variant?: 'desktop' | 'mobile'
  ariaControls?: string
  ariaHasPopup?: 'dialog' | 'menu' | boolean
}) {
  const desktop = variant === 'desktop'
  const visible = expanded ?? open
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={visible ? 'Close menu' : 'Open menu'}
      aria-expanded={visible}
      aria-controls={ariaControls}
      aria-haspopup={ariaHasPopup}
      className={cn(
        'group/burger flex h-full shrink-0 items-center justify-center transition-colors duration-300',
        desktop ? 'w-[50px]' : 'w-[60px]',
        className,
      )}
    >
      <span
        className={cn('flex flex-col items-center', desktop ? 'w-10' : 'w-[22px]', open ? 'gap-0' : desktop ? 'gap-[6px]' : 'gap-[4px]')}
        aria-hidden="true"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn(
              'block bg-current transition-all duration-300 ease-in-out',
              desktop ? 'h-px' : 'h-[2px]',
              i === 1 && !open && !desktop ? 'w-1/2 group-hover/burger:w-full' : 'w-full',
            )}
            style={
              open
                ? i === 0
                  ? { transform: 'rotate(45deg) translate(0px, 0px)' }
                  : i === 1
                    ? { transform: 'rotate(-45deg) translate(2px, -2px)' }
                    : { display: 'none' }
                : undefined
            }
          />
        ))}
      </span>
    </button>
  )
}

type MenuId = 'wwd' | 'products'

export function HeaderClient(props: HeaderProps) {
  const { phone, phoneE164, rooms, tickerCities, addressLines, hours, mapsUrl } = props
  const [open, setOpen] = useState(false)
  const [drawerMounted, setDrawerMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const [pinnedMenu, setPinnedMenu] = useState<MenuId | null>(null)
  const [hoverMenu, setHoverMenu] = useState<MenuId | null>(null)
  const suppressMenuHoverRef = useRef<MenuId | null>(null)

  const [utilityPinned, setUtilityPinned] = useState(false)
  const [utilityHover, setUtilityHover] = useState(false)
  const suppressUtilityHoverRef = useRef(false)

  const [callPinned, setCallPinned] = useState(false)
  const [callHover, setCallHover] = useState(false)
  const suppressCallHoverRef = useRef(false)

  const drawerRootRef = useRef<HTMLDivElement>(null)
  const drawerPanelRef = useRef<HTMLDivElement>(null)
  const drawerCloseRef = useRef<HTMLButtonElement>(null)
  const drawerOpenerRef = useRef<HTMLElement | null>(null)

  const pathname = stripLocalePrefix(usePathname() || '/')
  // D'LIFE shows a transparent header over the banner, then swaps to a white sticky header on scroll.
  const [hasHero, setHasHero] = useState(() => !NO_HERO_RE.test(pathname))

  const onHero = !scrolled && hasHero
  const lightText = onHero
  const navText = lightText ? 'text-white' : scrolled ? 'text-black' : 'text-[#4a4038]'

  const openDrawer = (opener?: HTMLElement | null) => {
    drawerOpenerRef.current = opener ?? (document.activeElement as HTMLElement | null)
    setDrawerMounted(true)
    setOpen(true)
  }
  const closeDrawer = () => setOpen(false)

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHasHero(Boolean(document.querySelector('main .hero-under-header'))))
    return () => window.cancelAnimationFrame(id)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Route change: dismiss popovers and drop focus from any menu link so nothing stays stuck open.
  const firstPathRef = useRef(true)
  useEffect(() => {
    if (firstPathRef.current) {
      firstPathRef.current = false
      return
    }
    const active = document.activeElement as HTMLElement | null
    if (active?.closest('[data-gw-menu-root]')) active.blur()
    const timer = window.setTimeout(() => {
      setPinnedMenu(null)
      setHoverMenu(null)
      setUtilityPinned(false)
      setUtilityHover(false)
      setCallPinned(false)
      setCallHover(false)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    const onOpenMenu = () => {
      drawerOpenerRef.current = document.activeElement as HTMLElement | null
      setDrawerMounted(true)
      setOpen(true)
    }
    window.addEventListener('gw:open-menu', onOpenMenu)
    return () => window.removeEventListener('gw:open-menu', onOpenMenu)
  }, [])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('gw:menu-state', { detail: { open } }))
  }, [open])

  // Keep the drawer mounted through the 300ms slide-out, then hide it.
  useEffect(() => {
    if (open || !drawerMounted) return
    const timer = window.setTimeout(() => setDrawerMounted(false), 320)
    return () => window.clearTimeout(timer)
  }, [open, drawerMounted])

  // Drawer: body + html scroll lock, background inert, initial focus, Tab trap, focus restore.
  useEffect(() => {
    if (!open) return
    const root = drawerRootRef.current
    const panel = drawerPanelRef.current
    const bodyOverflow = document.body.style.overflow
    const htmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    const inerted: { el: HTMLElement; prev: boolean }[] = []
    for (const el of Array.from(document.body.children)) {
      if (!(el instanceof HTMLElement) || el === root) continue
      if (['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT'].includes(el.tagName)) continue
      inerted.push({ el, prev: Boolean(el.inert) })
      el.inert = true
    }

    const raf = window.requestAnimationFrame(() => {
      drawerCloseRef.current?.focus()
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        return
      }
      if (e.key !== 'Tab') return
      const focusables = panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'),
          ).filter((el) => el.getClientRects().length > 0)
        : []
      if (!focusables.length) {
        e.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (!panel?.contains(active)) {
        e.preventDefault()
        first.focus()
        return
      }
      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      window.cancelAnimationFrame(raf)
      document.body.style.overflow = bodyOverflow
      document.documentElement.style.overflow = htmlOverflow
      for (const { el, prev } of inerted) el.inert = prev
      document.removeEventListener('keydown', onKey)
      const opener = drawerOpenerRef.current
      if (opener && opener.isConnected) {
        window.requestAnimationFrame(() => {
          try {
            opener.focus()
          } catch {
            /* opener unmounted */
          }
        })
      }
    }
  }, [open])

  // Global dismissal for desktop dropdowns / utility panel / Call Now: outside click + Escape.
  useEffect(() => {
    const closePopovers = () => {
      setPinnedMenu(null)
      setHoverMenu(null)
      setUtilityPinned(false)
      setUtilityHover(false)
      setCallPinned(false)
      setCallHover(false)
    }
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (target?.closest('[data-gw-menu-root]')) return
      closePopovers()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (!(pinnedMenu || hoverMenu || utilityPinned || utilityHover || callPinned || callHover)) return
      closePopovers()
      const active = document.activeElement as HTMLElement | null
      if (active?.closest('[data-gw-menu-root]')) active.blur()
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [pinnedMenu, hoverMenu, utilityPinned, utilityHover, callPinned, callHover])

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
  const whatWeDoActive = pathname === '/products' || pathname === '/design-and-build' || pathname.startsWith('/design-and-build/')
  const productsActive = pathname.startsWith('/products/')
  const visitActive = pathname.startsWith('/locations') || pathname.startsWith('/showrooms')

  const tickerList = buildTickerCities(tickerCities)
  const citiesText = tickerList.length ? tickerList.map((c) => c.toUpperCase()).join(' - ') : TICKER_FALLBACK.join(' - ').toUpperCase()

  const orderedRooms = (() => {
    const used = new Set<string>()
    const ordered: HeaderRoom[] = []
    for (const slug of PRODUCT_ORDER) {
      const found = rooms.find((r) => r.slug === slug)
      if (found) {
        ordered.push(found)
        used.add(found.slug)
      }
    }
    for (const r of rooms) if (!used.has(r.slug)) ordered.push(r)
    return ordered
  })()

  const menuOpen = (id: MenuId) => pinnedMenu === id || hoverMenu === id
  const utilityVisible = utilityPinned || utilityHover
  const callVisible = callPinned || callHover

  const enterMenu = (id: MenuId) => {
    if (suppressMenuHoverRef.current === id) return
    setHoverMenu(id)
    setPinnedMenu((cur) => (cur && cur !== id ? null : cur))
  }
  const leaveMenu = (id: MenuId) => {
    suppressMenuHoverRef.current = null
    setHoverMenu((cur) => (cur === id ? null : cur))
  }
  const toggleMenu = (id: MenuId) => {
    if (pinnedMenu === id) {
      setPinnedMenu(null)
      setHoverMenu(null)
      suppressMenuHoverRef.current = id
      const active = document.activeElement as HTMLElement | null
      if (active?.closest('[data-gw-menu-root]')) active.blur()
    } else {
      setPinnedMenu(id)
      suppressMenuHoverRef.current = null
    }
  }
  const dismissMenus = () => {
    setPinnedMenu(null)
    setHoverMenu(null)
    const active = document.activeElement as HTMLElement | null
    if (active?.closest('[data-gw-menu-root]')) active.blur()
  }
  const onMenuWrapperBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setPinnedMenu(null)
      setHoverMenu(null)
    }
  }

  const enterUtility = () => {
    if (suppressUtilityHoverRef.current) return
    setUtilityHover(true)
  }
  const leaveUtility = () => {
    suppressUtilityHoverRef.current = false
    setUtilityHover(false)
  }
  const toggleUtility = () => {
    if (utilityPinned) {
      setUtilityPinned(false)
      setUtilityHover(false)
      suppressUtilityHoverRef.current = true
      const active = document.activeElement as HTMLElement | null
      if (active?.closest('[data-gw-menu-root]')) active.blur()
    } else {
      setUtilityPinned(true)
      suppressUtilityHoverRef.current = false
    }
  }
  const dismissUtility = () => {
    setUtilityPinned(false)
    setUtilityHover(false)
    const active = document.activeElement as HTMLElement | null
    if (active?.closest('[data-gw-menu-root]')) active.blur()
  }

  const enterCall = () => {
    if (suppressCallHoverRef.current) return
    setCallHover(true)
  }
  const leaveCall = () => {
    suppressCallHoverRef.current = false
    setCallHover(false)
  }
  const toggleCall = () => {
    if (callPinned) {
      setCallPinned(false)
      setCallHover(false)
      suppressCallHoverRef.current = true
      const active = document.activeElement as HTMLElement | null
      if (active?.closest('[data-gw-menu-root]')) active.blur()
    } else {
      setCallPinned(true)
      suppressCallHoverRef.current = false
    }
  }
  const dismissCall = () => {
    setCallPinned(false)
    setCallHover(false)
    const active = document.activeElement as HTMLElement | null
    if (active?.closest('[data-gw-menu-root]')) active.blur()
  }

  const triggerWrapCls = 'group relative flex shrink-0 items-center'
  const triggerItemCls =
    'relative inline-flex items-center whitespace-nowrap uppercase leading-[normal] transition-colors duration-300 px-[7px] py-[18px] min-[1200px]:px-[10px] min-[1200px]:py-[20px] min-[1340px]:px-[12px] min-[1441px]:px-4 min-[1551px]:px-4 min-[1681px]:px-5 min-[1760px]:px-[25px] min-[1760px]:py-[22px]'
  const panelCls =
    'invisible pointer-events-none absolute top-full z-50 translate-y-[13px] whitespace-normal bg-white normal-case tracking-normal text-[#241c16] opacity-0 transition-all duration-300'
  const panelOpenCls = 'visible pointer-events-auto translate-y-0 opacity-100'
  const dropLinkCls =
    'block whitespace-normal border-b border-[#e3e3e3] px-5 py-[15px] text-[14px] font-medium uppercase leading-[normal] text-black transition-colors duration-300 last:border-b-0 hover:bg-[#5a3522] hover:text-white'

  return (
    <>
      <header
        className={cn(
          'inset-x-0 top-0 z-[60] w-full transition-[background-color,box-shadow,color] duration-300',
          scrolled ? 'fixed max-[991px]:bg-[#5a3522] min-[992px]:bg-white max-[467px]:h-0 max-[467px]:overflow-hidden' : 'absolute',
          !scrolled && (onHero ? 'bg-transparent text-white' : 'bg-white text-[#4a4038]'),
          scrolled && 'header-sticky-in shadow-[0_0_25px_rgba(0,0,0,0.1)]',
        )}
      >
        {/* D'LIFE #Header::before: 234px 2-stop soft black fade over the hero (desktop/tablet only) */}
        {onHero ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[234px] bg-[linear-gradient(180deg,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0)_100%)] max-[467px]:hidden"
          />
        ) : null}

        <div
          className={cn(
            'relative z-10 flex w-full items-stretch pl-[22px] min-[576px]:pl-[42px] min-[992px]:px-10 min-[1441px]:px-[70px]',
            onHero || scrolled ? 'shadow-[inset_0_3px_20px_0_rgba(0,0,0,0.06)]' : undefined,
          )}
        >
          {/* D'LIFE .LogoSec: white mobile block with purple wordmark; purple desktop block with white wordmark */}
          <div
            className={cn(
              'gw-header-logo flex shrink-0 items-center justify-center bg-white transition-[width,height] duration-300 min-[992px]:self-stretch min-[992px]:bg-[#5a3522]',
              scrolled
                ? 'h-[75px] w-[160px] min-[769px]:h-[80px] min-[769px]:w-[170px] min-[992px]:h-auto min-[992px]:w-[130px] min-[1200px]:w-[160px] min-[1441px]:w-[200px] max-[467px]:hidden'
                : 'h-[84px] w-[152px] min-[576px]:h-[95px] min-[576px]:w-[175px] min-[992px]:h-auto min-[992px]:w-[130px] min-[1200px]:w-[160px] min-[1441px]:w-[200px]',
            )}
          >
            <Link
              href="/"
              aria-label="Gracewood Industry: Home"
              className="flex h-full w-full items-center justify-center gap-[6px] px-1.5 min-[576px]:gap-[8px] min-[992px]:gap-[4px] min-[992px]:px-1 min-[1200px]:gap-[6px] min-[1200px]:px-2 min-[1441px]:gap-[8px]"
            >
              <Logo
                tone="purple"
                variant="mark"
                href={null}
                priority={false}
                sizes="(min-width: 576px) 44px, 36px"
                className="size-[36px] min-[576px]:size-[44px] min-[992px]:hidden"
              />
              <Logo
                tone="white"
                variant="mark"
                href={null}
                priority={false}
                sizes="(min-width: 1441px) 52px, (min-width: 1200px) 40px, 32px"
                className="hidden size-[32px] min-[992px]:inline-flex min-[1200px]:size-[40px] min-[1441px]:size-[52px]"
              />
              <span className="flex min-w-0 flex-col items-start justify-center whitespace-nowrap leading-none">
                <span className="text-[12px] font-bold uppercase leading-none tracking-[0.04em] text-[#5a3522] min-[576px]:text-[13px] min-[992px]:text-[10px] min-[992px]:text-white min-[1200px]:text-[12px] min-[1441px]:text-[15px]">
                  Gracewood
                </span>
                <span className="mt-[2px] text-[7.5px] font-semibold uppercase leading-none tracking-[0.22em] text-[#5a3522]/80 min-[576px]:text-[8.5px] min-[992px]:text-[7px] min-[992px]:text-[#d9a441] min-[1200px]:mt-[3px] min-[1200px]:text-[8.5px] min-[1441px]:mt-[4px] min-[1441px]:text-[10px]">
                  Industry
                </span>
              </span>
            </Link>
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* Mobile: 60px purple strip with hamburger flush to the right edge */}
            {!scrolled ? (
              <div className="gw-header-burger-strip ml-auto hidden h-[84px] w-[60px] items-center justify-center bg-[#5a3522] min-[468px]:flex min-[576px]:h-[95px] min-[992px]:hidden">
                <HeaderHamburger
                  className="text-white"
                  open={false}
                  expanded={open}
                  ariaControls="gw-mobile-drawer"
                  onClick={(e) => openDrawer(e.currentTarget)}
                />
              </div>
            ) : (
              <div className="gw-header-burger-strip ml-auto flex h-[75px] w-[60px] items-center justify-center bg-[#5a3522] min-[769px]:h-[80px] min-[992px]:hidden max-[467px]:hidden">
                <HeaderHamburger
                  className="text-white"
                  open={false}
                  expanded={open}
                  ariaControls="gw-mobile-drawer"
                  onClick={(e) => openDrawer(e.currentTarget)}
                />
              </div>
            )}

            {/* Top utility strip (.TopMenu): 41px single line; the ticker ellipsizes on laptop widths. */}
            {!scrolled ? (
              <div
                className={cn(
                  'hidden min-h-[41px] shrink-0 items-center justify-end border-b px-0 py-[7px] text-[14px] min-[992px]:flex min-[1551px]:text-[15px]',
                  lightText ? 'border-white/20 text-white' : 'border-[#e9e0d3] text-[#4a4038]',
                )}
              >
                <p className="gw-header-ticker m-0 min-w-0 uppercase leading-[26px]" title={citiesText}>
                  {citiesText}
                </p>
                <LanguageSwitcher variant="header" className="ml-[18px] shrink-0 min-[1551px]:ml-[25px]" />
                <div
                  data-gw-menu-root
                  data-open={callVisible}
                  className={cn('relative ml-[18px] shrink-0 min-[1551px]:ml-[25px]', callVisible && 'group')}
                  onMouseEnter={enterCall}
                  onMouseLeave={leaveCall}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setCallPinned(false)
                      setCallHover(false)
                    }
                  }}
                >
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={callVisible}
                    aria-controls="header-callnow-panel"
                    onClick={toggleCall}
                    className={cn(
                      'flex h-[25px] items-center transition-colors duration-300',
                      lightText ? 'text-white' : 'text-[#4a4038]',
                    )}
                  >
                    <span className="mr-2.5 grid size-[25px] place-items-center rounded-full bg-[#5a3522]">
                      <Phone className="size-[11px] fill-white text-white" aria-hidden="true" />
                    </span>
                    <span className="text-[14px] uppercase leading-none min-[1551px]:text-[15px]">Call Now</span>
                  </button>
                  <div
                    id="header-callnow-panel"
                    className={cn(
                      'absolute right-0 top-full z-50 w-[252px] origin-top rounded-[6px] border border-black/[0.176] bg-white px-[16px] py-3.5 text-[11px] font-normal leading-[17px] text-[#241c16] shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300',
                      callVisible ? 'visible pointer-events-auto translate-y-0 opacity-100' : 'invisible pointer-events-none translate-y-[13px] opacity-0',
                    )}
                  >
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#5a3522]">
                      Nagercoil factory &amp; pickup point
                    </p>
                    <a
                      href={`tel:${phoneE164}`}
                      onClick={dismissCall}
                      className="mt-1.5 block text-[14px] font-medium leading-[20px] text-[#241c16] transition-colors hover:text-[#5a3522]"
                    >
                      {phone}
                    </a>
                    <p className="mt-1.5 text-[10px] leading-[15px] text-[#4a4038]">{addressLines.slice(0, 2).join(', ')}</p>
                    <p className="mt-1 text-[10px] leading-[15px] text-[#6e665c]">{hours}</p>
                    {mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={dismissCall}
                        className="mt-2 inline-flex text-[10px] font-medium uppercase tracking-[0.08em] text-[#5a3522] hover:underline"
                      >
                        Get directions →
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Desktop navigation: 992px ladder - 13/15/17/16/18/19/20px with padding-driven row heights */}
            <nav
              aria-label="Primary"
              className={cn(
                'gw-primary-nav hidden w-full items-stretch justify-between whitespace-nowrap pl-5 pr-0 text-[13px] uppercase leading-[normal] tracking-normal transition-[color] duration-300 min-[992px]:flex min-[1200px]:text-[15px] min-[1340px]:text-[17px] min-[1441px]:pl-[30px] min-[1441px]:text-[16px] min-[1551px]:text-[18px] min-[1681px]:text-[19px] min-[1760px]:text-[20px]',
                navText,
              )}
            >
              <Link
                href="/"
                aria-current={pathname === '/' ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Home
                <span className="dl-nav-underline" data-active={pathname === '/' ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link
                href="/about"
                aria-current={isActive('/about') ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Company
                <span className="dl-nav-underline" data-active={isActive('/about') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <div
                data-gw-menu-root
                data-open={menuOpen('wwd')}
                className={triggerWrapCls}
                onMouseEnter={() => enterMenu('wwd')}
                onMouseLeave={() => leaveMenu('wwd')}
                onBlur={onMenuWrapperBlur}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={menuOpen('wwd')}
                  aria-controls="desk-menu-wwd"
                  aria-current={whatWeDoActive ? 'true' : undefined}
                  onClick={() => toggleMenu('wwd')}
                  className={cn(triggerItemCls, navText)}
                >
                  Job Work
                  <DlChevron className={cn('ml-[6px] min-[1200px]:ml-[10px]', menuOpen('wwd') && 'rotate-180')} />
                  <span className="dl-nav-underline" data-active={whatWeDoActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div id="desk-menu-wwd" className={cn(panelCls, 'left-0 w-[225px]', menuOpen('wwd') && panelOpenCls)}>
                  {WHAT_WE_DO_LINKS.map((l) => (
                    <Link key={l.label} href={l.href} className={dropLinkCls} onClick={dismissMenus}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div
                data-gw-menu-root
                data-open={menuOpen('products')}
                className={triggerWrapCls}
                onMouseEnter={() => enterMenu('products')}
                onMouseLeave={() => leaveMenu('products')}
                onBlur={onMenuWrapperBlur}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={menuOpen('products')}
                  aria-controls="desk-menu-products"
                  aria-current={productsActive ? 'true' : undefined}
                  onClick={() => toggleMenu('products')}
                  className={cn(triggerItemCls, navText)}
                >
                  Components
                  <DlChevron className={cn('ml-[6px] min-[1200px]:ml-[10px]', menuOpen('products') && 'rotate-180')} />
                  <span className="dl-nav-underline" data-active={productsActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div id="desk-menu-products" className={cn(panelCls, 'left-0 w-[225px]', menuOpen('products') && panelOpenCls)}>
                  {orderedRooms.slice(0, 6).map((r) => (
                    <Link key={r.slug} href={`/products/${r.slug}`} className={dropLinkCls} onClick={dismissMenus}>
                      {r.name}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href="/offers"
                aria-current={isActive('/offers') ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Price List
                <span className="dl-nav-underline" data-active={isActive('/offers') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link
                href="/gallery"
                aria-current={isActive('/gallery') ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Gallery
                <span className="dl-nav-underline" data-active={isActive('/gallery') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link
                href="/locations"
                aria-current={visitActive ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Visit
                <span className="dl-nav-underline" data-active={visitActive ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link
                href="/blog"
                aria-current={isActive('/blog') ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Guides
                <span className="dl-nav-underline" data-active={isActive('/blog') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link
                href="/contact"
                aria-current={isActive('/contact') ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Contact
                <span className="dl-nav-underline" data-active={isActive('/contact') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <div
                data-gw-menu-root
                data-open={utilityVisible}
                className={cn(triggerWrapCls, 'h-full')}
                onMouseEnter={enterUtility}
                onMouseLeave={leaveUtility}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setUtilityPinned(false)
                    setUtilityHover(false)
                  }
                }}
              >
                <HeaderHamburger
                  variant="desktop"
                  className={cn(lightText ? 'text-white' : scrolled ? 'text-black' : 'text-[#5a3522]')}
                  open={false}
                  expanded={utilityVisible}
                  ariaControls="desk-utility-panel"
                  ariaHasPopup="menu"
                  onClick={() => toggleUtility()}
                />
                <span className="dl-nav-underline" data-active="false" aria-hidden="true" />
                <div
                  id="desk-utility-panel"
                  className={cn(
                    'invisible pointer-events-none absolute right-0 top-full z-50 w-[225px] translate-y-[13px] whitespace-normal rounded-b-[6px] bg-white normal-case tracking-normal text-black opacity-0 transition-all duration-300',
                    utilityVisible && panelOpenCls,
                  )}
                >
                  {DESKTOP_UTILITY_LINKS.map((l) => (
                    <Link key={l.label} href={l.href} onClick={dismissUtility} className={dropLinkCls}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Left-sliding purple side drawer (D'LIFE #HeaderMenu) */}
      <div
        ref={drawerRootRef}
        className={cn('fixed inset-0 z-[80]', open || drawerMounted ? 'visible' : 'invisible')}
        style={{ pointerEvents: open ? 'auto' : 'none' }}
        aria-hidden={!open}
      >
        {/* D'LIFE's backdrop is visually transparent; clicking the 60px strip closes the drawer */}
        <div onClick={closeDrawer} aria-hidden="true" className="absolute inset-0 bg-transparent" />
        <div
          ref={drawerPanelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          id="gw-mobile-drawer"
          inert={!open}
          style={{ transform: open ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.3s ease-out' }}
          className="absolute inset-y-0 left-0 flex w-[calc(100vw-60px)] flex-col overflow-hidden bg-[#5a3522] text-white"
        >
          <button
            ref={drawerCloseRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close menu"
            className="absolute right-0 top-0 z-10 flex size-[50px] items-center justify-center text-white"
          >
            <span className="flex w-[22px] flex-col min-[468px]:-translate-x-[14px]" aria-hidden="true">
              <span className="block h-[2px] w-full bg-current [transform:rotate(45deg)_translate(0px,0px)]" />
              <span className="block h-[2px] w-full bg-current [transform:rotate(-45deg)_translate(2px,-2px)]" />
            </span>
          </button>

          {/* Quiet Search entry (desktop uses the utility panel / blog search) */}
          <Link
            href="/search"
            onClick={closeDrawer}
            className="absolute left-0 top-0 z-10 flex h-[50px] items-center gap-2 pl-10 pr-4 text-[13px] font-medium uppercase tracking-[0.08em] text-white/90 transition-colors duration-200 hover:text-white"
          >
            <Search className="size-4" aria-hidden="true" />
            Search
          </Link>

          <nav
            aria-label="Mobile menu"
            className="dl-drawer-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-0 pb-[30px]"
          >
            <div className="my-auto flex flex-col">
              <MobileLink href="/" onNavigate={closeDrawer}>
                Home
              </MobileLink>
              <MobileLink href="/about" onNavigate={closeDrawer}>
                Company
              </MobileLink>
              <MobileGroup title="Job Work" href="/design-and-build" onNavigate={closeDrawer} links={WHAT_WE_DO_LINKS} />
              <MobileGroup
                title="Components"
                href="/products"
                onNavigate={closeDrawer}
                links={orderedRooms.map((r) => ({ label: r.name, href: `/products/${r.slug}` }))}
              />
              <MobileLink href="/offers" onNavigate={closeDrawer}>
                Price List
              </MobileLink>
              <MobileLink href="/gallery" onNavigate={closeDrawer}>
                Gallery
              </MobileLink>
              <MobileLink href="/testimonials" onNavigate={closeDrawer} className="min-[991px]:hidden">
                Testimonials
              </MobileLink>
              <MobileLink href="/locations" onNavigate={closeDrawer}>
                Factory &amp; Pickup Point
              </MobileLink>
              <MobileGroup title="Quick Links" href="/estimate" onNavigate={closeDrawer} links={DESKTOP_UTILITY_LINKS} />
              <MobileLink href="/blog" onNavigate={closeDrawer}>
                Guides
              </MobileLink>
              <MobileLink href="/contact" onNavigate={closeDrawer}>
                Contact
              </MobileLink>
            </div>
          </nav>
          <div className="shrink-0 border-t border-white/15 px-10 py-4">
            <LanguageSwitcher variant="drawer" />
          </div>
        </div>
      </div>
    </>
  )
}

function MobileLink({
  href,
  children,
  onNavigate,
  className,
}: {
  href: string
  children: React.ReactNode
  onNavigate?: () => void
  className?: string
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'block px-10 py-3 text-[20px] font-normal uppercase leading-6 text-white transition-colors duration-200',
        className,
      )}
    >
      {children}
    </Link>
  )
}

function MobileGroup({
  title,
  href,
  links,
  onNavigate,
}: {
  title: string
  href: string
  links: { label: string; href: string }[]
  onNavigate?: () => void
}) {
  if (!links.length)
    return (
      <MobileLink href={href} onNavigate={onNavigate}>
        {title}
      </MobileLink>
    )
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between px-10 py-3 text-[20px] font-normal uppercase leading-6 text-white [&::-webkit-details-marker]:hidden">
        {title}
        <DlChevron />
      </summary>
      <div className="pb-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={onNavigate}
            className="block px-[50px] py-[5px] text-[14px] font-normal uppercase leading-[normal] text-white transition-colors hover:bg-[#5a3522] hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </details>
  )
}
