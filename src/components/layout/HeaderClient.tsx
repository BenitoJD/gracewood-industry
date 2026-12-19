'use client'

import { Phone, Search } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/format'
import { Logo } from './Logo'

export type HeaderRoom = { name: string; slug: string; tagline?: string | null }
export type HeaderPackage = { title: string; slug: string; bhk: string; offerPrice: number }
export type HeaderLocation = { city: string; slug: string; state?: string | null; phone?: string | null }

export type HeaderProps = {
  siteName: string
  phone: string
  phoneE164: string
  whatsappHref: string
  email: string
  hours: string
  addressLines: string[]
  tickerCities: string[]
  rooms: HeaderRoom[]
  packages: HeaderPackage[]
  locations: HeaderLocation[]
}

const WHAT_WE_DO_LINKS = [
  { label: 'Customized Interiors', href: '/products' },
  { label: 'Design and Build', href: '/design-and-build' },
]

/** D'LIFE `.deskCatDropdown` (#Cat0): 6-row white 225px utility list under the desktop hamburger. */
const DESKTOP_UTILITY_LINKS = [
  { label: 'Instant Estimate', href: '/estimate' },
  { label: 'Style Quiz', href: '/style-quiz' },
  { label: 'Referral Programme', href: '/referrals' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: "FAQ's", href: '/faq' },
  { label: 'Careers', href: '/careers' },
]

const PRODUCT_ORDER = ['kitchen', 'bedroom', 'dining-room', 'living-room', 'decorative-units', 'kids-room']

/**
 * Gracewood's factory/service-area ticker. The CMS fallback historically holds only the two
 * seed cities; we top it up with real Gracewood service towns so the top strip wraps at
 * 992–1339px exactly like D'LIFE's long city ticker (and stays one line from 1340px).
 */
const TICKER_FALLBACK = [
  'Nagercoil',
  'Kanyakumari',
  'Tirunelveli',
  'Thiruvananthapuram',
  'Suchindram',
  'Kottar',
  'Thovalai',
  'Vallioor',
  'Nanguneri',
  'Parassala',
]

function buildTickerCities(cities: string[]) {
  const base = cities.map((c) => c.trim()).filter(Boolean)
  if (base.length > 2) return base
  const merged = [...base]
  for (const city of TICKER_FALLBACK) {
    if (!merged.some((x) => x.toLowerCase() === city.toLowerCase())) merged.push(city)
  }
  return merged
}

function shortCity(city: string) {
  return city.trim().toLowerCase() === 'thiruvananthapuram' ? 'Trivandrum' : city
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

function prettyPhone(raw: string | null | undefined, fallback: string) {
  if (!raw) return fallback
  const d = raw.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`
  if (d.length === 10) return `+91 ${d.slice(0, 5)} ${d.slice(5)}`
  return raw
}

function telHref(raw: string | null | undefined, fallback: string) {
  if (!raw) return fallback
  const d = raw.replace(/\D/g, '')
  if (d.length === 10) return `+91${d}`
  if (d.length >= 11) return `+${d}`
  return fallback
}

type MenuId = 'wwd' | 'products' | 'locations'

export function HeaderClient(props: HeaderProps) {
  const { phone, phoneE164, rooms, locations, tickerCities } = props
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

  const pathname = usePathname() || '/'
  // D'LIFE shows a transparent header over the banner, then swaps to a white sticky header on scroll.
  const [hasHero, setHasHero] = useState(() => !NO_HERO_RE.test(pathname))

  const onHero = !scrolled && hasHero
  const lightText = onHero
  const navText = lightText ? 'text-white' : scrolled ? 'text-black' : 'text-[#4c4c4c]'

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
  const locationsActive = pathname.startsWith('/locations') || pathname.startsWith('/showrooms')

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

  const groupedLocations = locations.reduce<Record<string, HeaderLocation[]>>((acc, l) => {
    const key = l.state || 'Tamil Nadu'
    acc[key] = acc[key] || []
    acc[key].push(l)
    return acc
  }, {})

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
    'invisible pointer-events-none absolute top-full z-50 translate-y-[13px] bg-white normal-case tracking-normal text-[#212529] opacity-0 transition-all duration-300'
  const panelOpenCls = 'visible pointer-events-auto translate-y-0 opacity-100'
  const dropLinkCls =
    'block border-b border-[#e3e3e3] px-5 py-[15px] text-[14px] font-medium uppercase leading-[normal] text-black transition-colors duration-300 last:border-b-0 hover:bg-[#814882] hover:text-white'

  return (
    <>
      <header
        className={cn(
          'inset-x-0 top-0 z-[60] w-full transition-[background-color,box-shadow,color] duration-300',
          scrolled ? 'fixed max-[991px]:bg-[#814882] min-[992px]:bg-white max-[467px]:h-0 max-[467px]:overflow-hidden' : 'absolute',
          !scrolled && (onHero ? 'bg-transparent text-white' : 'bg-white text-[#4c4c4c]'),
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
              'flex shrink-0 items-center justify-center bg-white transition-[width,height] duration-300 min-[992px]:self-stretch min-[992px]:bg-[#814882]',
              scrolled
                ? 'h-[75px] w-[160px] min-[769px]:h-[80px] min-[769px]:w-[170px] min-[992px]:h-auto min-[992px]:w-[130px] min-[1200px]:w-[160px] min-[1441px]:w-[200px] max-[467px]:hidden'
                : 'h-[84px] w-[152px] min-[576px]:h-[95px] min-[576px]:w-[175px] min-[992px]:h-auto min-[992px]:w-[130px] min-[1200px]:w-[160px] min-[1441px]:w-[200px]',
            )}
          >
            <Link href="/" aria-label="Gracewood Industry: Home" className="flex h-full w-full items-center justify-center">
              <Logo
                tone="purple"
                variant="wordmark"
                href={null}
                priority
                className={cn(
                  'min-[992px]:hidden',
                  scrolled ? 'w-[115px] min-[769px]:w-[125px]' : 'w-[120px] min-[576px]:w-[135px]',
                )}
              />
              <Logo
                tone="white"
                variant="wordmark"
                href={null}
                priority
                className="hidden w-[110px] min-[992px]:inline-flex min-[1200px]:w-[130px] min-[1441px]:w-[155px]"
              />
            </Link>
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* Mobile: 60px purple strip with hamburger flush to the right edge */}
            {!scrolled ? (
              <div className="ml-auto hidden h-[84px] w-[60px] items-center justify-center bg-[#814882] min-[468px]:flex min-[576px]:h-[95px] min-[992px]:hidden">
                <HeaderHamburger
                  className="text-white"
                  open={false}
                  expanded={open}
                  ariaControls="gw-mobile-drawer"
                  onClick={(e) => openDrawer(e.currentTarget)}
                />
              </div>
            ) : (
              <div className="ml-auto flex h-[75px] w-[60px] items-center justify-center bg-[#814882] min-[769px]:h-[80px] min-[992px]:hidden max-[467px]:hidden">
                <HeaderHamburger
                  className="text-white"
                  open={false}
                  expanded={open}
                  ariaControls="gw-mobile-drawer"
                  onClick={(e) => openDrawer(e.currentTarget)}
                />
              </div>
            )}

            {/* Top utility strip (.TopMenu): 41px single line, 67px when the ticker wraps at 992–1339 */}
            {!scrolled ? (
              <div
                className={cn(
                  'hidden min-h-[41px] items-center justify-end border-b px-0 py-[7px] text-[14px] min-[992px]:flex min-[1551px]:text-[15px]',
                  lightText ? 'border-white/20 text-white' : 'border-[#e5e5e5] text-[#4c4c4c]',
                )}
              >
                <p className="m-0 min-w-0 uppercase leading-[26px]">{citiesText}</p>
                <div
                  data-gw-menu-root
                  data-open={callVisible}
                  className={cn('relative ml-[25px] shrink-0', callVisible && 'group')}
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
                      lightText ? 'text-white' : 'text-[#4c4c4c]',
                    )}
                  >
                    <span className="mr-2.5 grid size-[25px] place-items-center rounded-full bg-[#814882]">
                      <Phone className="size-[11px] fill-white text-white" aria-hidden="true" />
                    </span>
                    <span className="text-[14px] uppercase leading-none min-[1551px]:text-[15px]">Call Now</span>
                  </button>
                  <div
                    id="header-callnow-panel"
                    className={cn(
                      'absolute right-0 top-full z-50 w-[195px] origin-top rounded-[6px] border border-black/[0.176] bg-white px-[15px] py-3 text-[10px] font-normal leading-[normal] text-[#212529] transition-all duration-300',
                      callVisible ? 'visible pointer-events-auto translate-y-0 opacity-100' : 'invisible pointer-events-none translate-y-[13px] opacity-0',
                    )}
                  >
                    {(locations.length ? locations : []).map((l) => (
                      <a
                        key={l.slug}
                        href={`tel:${telHref(l.phone, phoneE164)}`}
                        onClick={dismissCall}
                        className="mb-[5px] flex items-center text-[10px] font-normal leading-[normal] text-[#212529] transition-colors last:mb-0 hover:bg-[#f8f9fa] hover:text-[#212529]"
                      >
                        <span className="min-w-[80px] shrink-0 pr-[5px] font-normal uppercase">{shortCity(l.city)}</span>
                        <span className="whitespace-nowrap">{prettyPhone(l.phone, phone)}</span>
                      </a>
                    ))}
                    {!locations.length ? (
                      <a
                        href={`tel:${phoneE164}`}
                        onClick={dismissCall}
                        className="block text-[10px] font-normal leading-[normal] text-[#212529] hover:bg-[#f8f9fa] hover:text-[#212529]"
                      >
                        {phone}
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Desktop navigation: 992px ladder — 13/15/17/16/18/19/20px with padding-driven row heights */}
            <nav
              aria-label="Primary"
              className={cn(
                'hidden w-full items-stretch justify-between whitespace-nowrap pl-5 pr-0 text-[13px] uppercase leading-[normal] tracking-normal transition-[color] duration-300 min-[992px]:flex min-[1200px]:text-[15px] min-[1340px]:text-[17px] min-[1441px]:pl-[30px] min-[1441px]:text-[16px] min-[1551px]:text-[18px] min-[1681px]:text-[19px] min-[1760px]:text-[20px]',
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
                  What We Do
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
                  Products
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
                Offers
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

              <div
                data-gw-menu-root
                data-open={menuOpen('locations')}
                className={triggerWrapCls}
                onMouseEnter={() => enterMenu('locations')}
                onMouseLeave={() => leaveMenu('locations')}
                onBlur={onMenuWrapperBlur}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={menuOpen('locations')}
                  aria-controls="desk-menu-locations"
                  aria-current={locationsActive ? 'true' : undefined}
                  onClick={() => toggleMenu('locations')}
                  className={cn(triggerItemCls, navText)}
                >
                  Locations
                  <DlChevron className={cn('ml-[6px] min-[1200px]:ml-[10px]', menuOpen('locations') && 'rotate-180')} />
                  <span className="dl-nav-underline" data-active={locationsActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div
                  id="desk-menu-locations"
                  className={cn(
                    panelCls,
                    'left-auto right-0 w-[600px] max-w-[calc(100vw-24px)] p-5',
                    menuOpen('locations') && panelOpenCls,
                  )}
                >
                  <div className="grid grid-cols-4 gap-0">
                    {Object.entries(groupedLocations).map(([state, list]) => (
                      <div key={state} className="min-w-0">
                        <p className="mb-[6px] text-[16px] font-bold uppercase leading-[19px] text-[#555]">{state}</p>
                        <div>
                          {list.map((l) => (
                            <Link
                              key={l.slug}
                              href={`/locations/${l.slug}`}
                              onClick={dismissMenus}
                              className="block py-[6px] text-[13px] font-normal uppercase leading-[normal] text-black transition-colors duration-300 hover:text-[#814882]"
                            >
                              {l.city}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                    {locations.length === 0 ? (
                      <div className="min-w-0">
                        <Link href="/locations" className={dropLinkCls} onClick={dismissMenus}>
                          All locations
                        </Link>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <Link
                href="/blog"
                aria-current={isActive('/blog') ? 'page' : undefined}
                className={cn(triggerWrapCls, triggerItemCls, navText)}
              >
                Blogs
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
                  className={cn(lightText ? 'text-white' : scrolled ? 'text-black' : 'text-[#814882]')}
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
                    'invisible pointer-events-none absolute right-0 top-full z-50 w-[225px] translate-y-[13px] rounded-b-[6px] bg-white normal-case tracking-normal text-black opacity-0 transition-all duration-300',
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
          className="absolute inset-y-0 left-0 flex w-[calc(100vw-60px)] flex-col overflow-hidden bg-[#814882] text-white"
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
              <MobileGroup title="What We Do" href="/design-and-build" onNavigate={closeDrawer} links={WHAT_WE_DO_LINKS} />
              <MobileGroup
                title="Products"
                href="/products"
                onNavigate={closeDrawer}
                links={orderedRooms.map((r) => ({ label: r.name, href: `/products/${r.slug}` }))}
              />
              <MobileLink href="/offers" onNavigate={closeDrawer}>
                Offers
              </MobileLink>
              <MobileLink href="/gallery" onNavigate={closeDrawer}>
                Gallery
              </MobileLink>
              <MobileLink href="/testimonials" onNavigate={closeDrawer} className="min-[991px]:hidden">
                Testimonials
              </MobileLink>
              <MobileGroup
                title="Locations"
                href="/locations"
                onNavigate={closeDrawer}
                links={[
                  { label: 'All Locations', href: '/locations' },
                  ...locations.map((l) => ({ label: `Interiors in ${l.city}`, href: `/locations/${l.slug}` })),
                ]}
              />
              <MobileGroup title="More" href="/estimate" onNavigate={closeDrawer} links={DESKTOP_UTILITY_LINKS} />
              <MobileLink href="/blog" onNavigate={closeDrawer}>
                Blogs
              </MobileLink>
              <MobileLink href="/contact" onNavigate={closeDrawer}>
                Contact
              </MobileLink>
            </div>
          </nav>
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
            className="block px-[50px] py-[5px] text-[14px] font-normal uppercase leading-[normal] text-white transition-colors hover:bg-[#814882] hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </details>
  )
}
