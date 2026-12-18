'use client'

import { ChevronDown, Clock, Mail, MapPin, Phone, Search, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'
import { ButtonLink } from '@/components/ui/Button'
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

const COMPANY_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Design ’N’ Build', href: '/design-and-build' },
  { label: 'Our Factory', href: '/factory' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Video Gallery', href: '/videos' },
  { label: 'Blog', href: '/blog' },
  { label: 'Refer a Friend', href: '/referrals' },
  { label: 'Careers', href: '/careers' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact Us', href: '/contact' },
]

const WHAT_WE_DO_LINKS = [
  { label: 'Customized Interiors', href: '/products' },
  { label: 'Design & Build', href: '/design-and-build' },
  { label: 'Our Factory', href: '/factory' },
  { label: 'Our Services', href: '/services' },
]

/** Routes that start with a plain white header instead of an image banner. Everything else starts with PageHero or the home hero. */
const NO_HERO_RE = /^\/thank-you$|^\/blog\/(?!category(?:\/|$))[^/]+$/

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

export function HeaderClient(props: HeaderProps) {
  const { phone, phoneE164, whatsappHref, email, hours, addressLines, rooms, packages, locations, tickerCities } = props
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname() || '/'
  const closeDrawer = () => setOpen(false)
  // D'LIFE shows a transparent header over the banner, then swaps to a white sticky header on scroll.
  const [hasHero, setHasHero] = useState(() => !NO_HERO_RE.test(pathname))

  useEffect(() => {
    // Confirm from the rendered DOM (PageHero renders `.hero-under-header`) so CMS/fallback routes stay accurate.
    const id = window.requestAnimationFrame(() => setHasHero(Boolean(document.querySelector('main .hero-under-header'))))
    return () => window.cancelAnimationFrame(id)
  }, [pathname])

  const onHero = !scrolled && hasHero
  const lightText = onHero
  const isHome = pathname === '/'
  const navText = lightText ? 'text-white' : scrolled ? 'text-[#212529]' : 'text-[#4c4c4c]'

  useEffect(() => {
    // D'LIFE swaps to the sticky header once pageYOffset >= 400.
    const onScroll = () => setScrolled(window.scrollY >= 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const openMenu = () => setOpen(true)
    window.addEventListener('gw:open-menu', openMenu)
    return () => window.removeEventListener('gw:open-menu', openMenu)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
  const whatWeDoActive = ['/design-and-build', '/factory', '/services'].some((p) => pathname === p || pathname.startsWith(p + '/'))
  const companyActive =
    ['/about', '/factory', '/services', '/design-and-build', '/videos', '/testimonials', '/blog', '/careers', '/faq', '/contact', '/referrals'].some(
      (p) => pathname === p || pathname.startsWith(p + '/'),
    ) || pathname.startsWith('/projects')
  const productsActive = pathname.startsWith('/products')
  const locationsActive = pathname.startsWith('/locations') || pathname.startsWith('/showrooms')
  // Service area shown in the top utility bar: editable in Admin → Site Settings → Header & service area.
  const tickerLocations = locations.filter((l) => tickerCities.some((c) => c.toLowerCase() === l.city.toLowerCase()))
  const citiesText = tickerCities.length
    ? tickerCities.map((c) => c.toUpperCase()).join(' - ')
    : 'NAGERCOIL - KANYAKUMARI'
  // Top utility bar: locality from the saved address (e.g. "Chettikulam, Nagercoil").
  const locality = addressLines[1] || addressLines[0] || 'Chettikulam, Nagercoil'
  const metaLinkCls = cn(
    'inline-flex min-w-0 items-center gap-1.5 uppercase leading-none tracking-[0.02em] transition-colors duration-300',
    lightText ? 'text-white/90 hover:text-white' : 'text-[#4c4c4c] hover:text-[#814882]',
  )
  const metaTextCls = lightText ? 'text-white/90' : 'text-[#4c4c4c]'
  const metaRuleCls = cn('h-3.5 w-px shrink-0', lightText ? 'bg-white/25' : 'bg-[#d9d9d9]')

  const groupedLocations = locations.reduce<Record<string, HeaderLocation[]>>((acc, l) => {
    const key = l.state || 'Tamil Nadu'
    acc[key] = acc[key] || []
    acc[key].push(l)
    return acc
  }, {})

  const triggerCls = 'group relative flex h-full shrink-0 items-center px-1.5 xl:px-2.5 3xl:px-3'
  const triggerBtnCls = cn(
    'relative inline-flex h-full items-center gap-1 whitespace-nowrap uppercase transition-colors duration-300',
    navText,
  )
  const linkCls = triggerBtnCls
  const panelCls =
    'invisible absolute top-full z-50 translate-y-[13px] border border-[#e6e6e6] bg-white normal-case tracking-normal text-[#212529] opacity-0 shadow-[0_10px_30px_rgba(0,0,0,0.14)] transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100'
  const dropLinkCls =
    'block border-b border-[#e3e3e3] px-5 py-[15px] text-[14px] font-medium uppercase leading-snug text-black transition-colors duration-300 last:border-b-0 hover:bg-[#814882] hover:text-white'

  return (
    <>
      <header
        className={cn(
          'inset-x-0 top-0 z-[60] w-full transition-[background-color,box-shadow,color,transform] duration-300',
          scrolled ? 'fixed' : 'absolute',
          onHero ? 'bg-transparent text-white' : 'bg-white text-[#212529]',
          !onHero && scrolled && 'shadow-[0_0_25px_rgba(0,0,0,0.1)]',
          scrolled && 'header-sticky-in max-lg:-translate-y-full',
        )}
      >
        {/* D'LIFE #Header::before: 234px soft black fade over the hero when the header is transparent */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 h-[234px] bg-gradient-to-b from-black/60 via-black/25 to-transparent transition-opacity duration-300',
            onHero ? 'opacity-100' : 'opacity-0',
          )}
        />

        <div className="relative z-10 flex w-full items-stretch pl-[22px] lg:px-10">
          {/* Logo block: white card with the official GW logo on mobile, white circular badge around the transparent mark on desktop */}
          <div
            className={cn(
              'flex shrink-0 items-center justify-center bg-white transition-[height] duration-300 lg:w-[160px] lg:bg-transparent',
              'w-[152px]',
              scrolled
                ? 'h-[68px] min-[380px]:h-[84px] lg:h-[60px]'
                : 'h-[68px] min-[380px]:h-[84px] lg:h-[101px]',
            )}
          >
            <Logo className="size-[62px] min-[380px]:size-[70px] lg:hidden" priority />
            <Logo
              className={cn(
                'hidden rounded-full bg-white shadow-[0_4px_18px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.06] transition-all duration-300 lg:inline-flex',
                scrolled ? 'size-[54px] p-[6px]' : 'size-[78px] p-[9px]',
              )}
              priority
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top utility strip (.TopMenu): 41px, hidden when scrolled, like D'LIFE #TopHeader */}
            {!scrolled ? (
              <div
                className={cn(
                  'hidden h-[41px] items-center justify-between gap-5 border-b px-0 text-[12.5px] lg:flex xl:text-[13.5px]',
                  lightText ? 'border-white/20 text-white' : 'border-[#e5e5e5] text-[#4c4c4c]',
                )}
              >
                {/* Left: visit / call / write details from Site Settings → Contact */}
                <div className="flex min-w-0 items-center gap-4 xl:gap-5">
                  <Link href="/contact" className={metaLinkCls}>
                    <MapPin className="size-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    <span className="truncate">{locality}</span>
                  </Link>
                  <span className={cn('hidden xl:block', metaRuleCls)} aria-hidden="true" />
                  {hours ? (
                    <span className={cn('hidden items-center gap-1.5 whitespace-nowrap uppercase leading-none tracking-[0.02em] xl:inline-flex', metaTextCls)}>
                      <Clock className="size-3.5 shrink-0 opacity-80" aria-hidden="true" />
                      {hours}
                    </span>
                  ) : null}
                  <span className={cn('hidden min-[1500px]:block', metaRuleCls)} aria-hidden="true" />
                  <a
                    href={`mailto:${email}`}
                    className={cn(metaLinkCls, 'hidden min-[1500px]:inline-flex normal-case tracking-normal')}
                  >
                    <Mail className="size-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    <span className="truncate">{email}</span>
                  </a>
                </div>

                {/* Right: service area, call dropdown and search */}
                <div className="flex shrink-0 items-center gap-5 text-[13px] xl:text-[14px]">
                  <p className="min-w-0 truncate uppercase leading-none tracking-[0.02em]">{citiesText}</p>
                  <div className="group relative shrink-0">
                    <button
                      type="button"
                      className={cn(
                        'flex h-[25px] items-center gap-2.5 transition-colors duration-300',
                        lightText ? 'text-white' : 'text-[#4c4c4c] hover:text-[#814882]',
                      )}
                      aria-haspopup="true"
                    >
                      <span className="grid size-[25px] place-items-center rounded-full bg-[#814882]">
                        <Phone className="size-[11px] fill-white text-white" aria-hidden="true" />
                      </span>
                      <span className="text-[14px] uppercase leading-none tracking-[0.02em] xl:text-[15px]">Call Now</span>
                      <ChevronDown className="size-3 opacity-70 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
                    </button>
                    <div className={cn(panelCls, 'right-0 w-[260px]')}>
                      {tickerLocations.length ? (
                        tickerLocations.map((l) => (
                          <a
                            key={l.slug}
                            href={`tel:${telHref(l.phone, phoneE164)}`}
                            className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13px] transition-colors duration-200 hover:bg-[#814882] hover:text-white"
                          >
                            <span className="font-medium uppercase">{l.city}</span>
                            <span>{prettyPhone(l.phone, phone)}</span>
                          </a>
                        ))
                      ) : (
                        <a href={`tel:${phoneE164}`} className="block px-5 py-2.5 text-[13px] text-[#4c4c4c]">
                          {phone}
                        </a>
                      )}
                    </div>
                  </div>
                  <Link
                    href="/search"
                    aria-label="Search the website"
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300',
                      lightText ? 'text-white' : 'text-[#4c4c4c] hover:text-[#814882]',
                    )}
                  >
                    <Search className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}

            {/* Desktop navigation: 60px row, 17px uppercase links at 1440px with 12px horizontal padding (D'LIFE) */}
            <nav
              aria-label="Primary"
              className={cn(
                'hidden h-[60px] items-center whitespace-nowrap pl-2 pr-0 text-[12px] uppercase tracking-[0.015em] transition-[color] duration-300 lg:flex lg:text-[12.5px] xl:pl-3 xl:text-[15px] 3xl:pl-5 3xl:text-[17px]',
                navText,
              )}
            >
              <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} className={cn(triggerCls, linkCls)}>
                Home
                <span className="dl-nav-underline" data-active={pathname === '/' ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <div className={triggerCls}>
                <button type="button" className={triggerBtnCls} aria-haspopup="true">
                  Company
                  <ChevronDown className="size-3.5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
                  <span className="dl-nav-underline" data-active={companyActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div className={cn(panelCls, 'left-0 w-[225px]')}>
                  {COMPANY_LINKS.map((l) => (
                    <Link key={l.label} href={l.href} className={dropLinkCls}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className={triggerCls}>
                <button type="button" className={triggerBtnCls} aria-haspopup="true">
                  What We Do
                  <ChevronDown className="size-3.5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
                  <span className="dl-nav-underline" data-active={whatWeDoActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div className={cn(panelCls, 'left-0 w-[225px]')}>
                  {WHAT_WE_DO_LINKS.map((l) => (
                    <Link key={l.href} href={l.href} className={dropLinkCls}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className={triggerCls}>
                <button type="button" className={triggerBtnCls} aria-haspopup="true">
                  Products
                  <ChevronDown className="size-3.5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
                  <span className="dl-nav-underline" data-active={productsActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div className={cn(panelCls, 'left-1/2 w-[560px] -translate-x-1/2 p-4 group-hover:-translate-x-1/2 group-focus-within:-translate-x-1/2')}>
                  <div className="grid grid-cols-2 gap-1">
                    {rooms.slice(0, 8).map((r) => (
                      <Link key={r.slug} href={`/products/${r.slug}`} className="px-3 py-2.5 transition-colors duration-200 hover:bg-[#f7eff7]">
                        <span className="block text-[15px] font-medium uppercase text-[#814882]">{r.name}</span>
                        {r.tagline ? <span className="mt-0.5 line-clamp-1 block text-[12px] text-[#818285]">{r.tagline}</span> : null}
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#e8e8e8] px-3 pt-3 text-[13px]">
                    <Link href="/products" className="font-medium text-[#814882] hover:underline">
                      Explore all products
                    </Link>
                    <Link href="/offers" className="text-[#4c4c4c] hover:text-[#814882]">
                      View package offers →
                    </Link>
                  </div>
                </div>
              </div>

              <Link href="/offers" aria-current={isActive('/offers') ? 'page' : undefined} className={cn(triggerCls, linkCls)}>
                Offers
                <span className="dl-nav-underline" data-active={isActive('/offers') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link href="/gallery" aria-current={isActive('/gallery') ? 'page' : undefined} className={cn(triggerCls, linkCls)}>
                Gallery
                <span className="dl-nav-underline" data-active={isActive('/gallery') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <div className={triggerCls}>
                <button type="button" className={triggerBtnCls} aria-haspopup="true">
                  Locations
                  <ChevronDown className="size-3.5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
                  <span className="dl-nav-underline" data-active={locationsActive ? 'true' : 'false'} aria-hidden="true" />
                </button>
                <div className={cn(panelCls, 'left-auto right-0 w-[600px] max-w-[calc(100vw-24px)] p-5')}>
                  <div className="grid grid-cols-2 items-start gap-x-8 gap-y-4">
                    {Object.entries(groupedLocations).map(([state, list]) => (
                      <div key={state} className="min-w-0">
                        <p className="text-[16px] font-bold uppercase leading-none text-[#555]">{state}</p>
                        <div className="mt-1.5">
                          {list.map((l) => (
                            <Link
                              key={l.slug}
                              href={`/locations/${l.slug}`}
                              className="block py-[6px] text-[13px] font-normal leading-snug text-black transition-colors duration-300 hover:text-[#814882]"
                            >
                              Interiors in {l.city}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                    {locations.length === 0 ? (
                      <div className="min-w-0">
                        <Link href="/locations" className={dropLinkCls}>
                          All locations
                        </Link>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-4 border-t border-[#e8e8e8] pt-3 text-[13px]">
                    <Link href="/locations" className="font-medium text-[#814882] hover:underline">
                      All locations &amp; showroom
                    </Link>
                  </div>
                </div>
              </div>

              <Link href="/blog" aria-current={isActive('/blog') ? 'page' : undefined} className={cn(triggerCls, linkCls)}>
                Blogs
                <span className="dl-nav-underline" data-active={isActive('/blog') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              <Link href="/contact" aria-current={isActive('/contact') ? 'page' : undefined} className={cn(triggerCls, linkCls)}>
                Contact
                <span className="dl-nav-underline" data-active={isActive('/contact') ? 'true' : 'false'} aria-hidden="true" />
              </Link>

              {/* D'LIFE hamburger: 22px wide, 2px lines, short middle bar that expands on hover */}
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
                className={cn(
                  'group/ml flex h-full w-[60px] shrink-0 items-center justify-center transition-colors duration-300',
                  lightText ? 'text-white' : scrolled ? 'text-[#000]' : 'text-[#4c4c4c]',
                )}
              >
                <span className="flex w-[22px] flex-col items-start gap-[4px]" aria-hidden="true">
                  <span className="block h-[2px] w-full bg-current transition-all duration-300" />
                  <span className="block h-[2px] w-1/2 bg-current transition-all duration-300 group-hover/ml:w-full" />
                  <span className="block h-[2px] w-full bg-current transition-all duration-300" />
                </span>
              </button>
            </nav>

            {/* Mobile: transparent header shows only the logo card, then hides on scroll (D'LIFE) */}
            <div className="h-[68px] min-[380px]:h-[84px] lg:hidden" aria-hidden="true" />
          </div>
        </div>
      </header>

      {/* Left-sliding purple side drawer (D'LIFE #HeaderMenu), always mounted for smooth transitions */}
      <div className={cn('fixed inset-0 z-[80]', open ? 'visible' : 'invisible')} aria-hidden={!open}>
        <div
          onClick={closeDrawer}
          className={cn('absolute inset-0 bg-black/55 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            'dl-drawer-panel absolute inset-y-0 left-0 flex w-[min(88vw,390px)] flex-col bg-[#814882] text-white shadow-2xl',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-white/15 px-5">
            <div className="flex items-center gap-3">
              <Logo className="size-[52px]" priority={false} />
              <span className="font-display text-[17px] font-normal uppercase leading-none tracking-[0.06em] text-white">
                Gracewood <span className="font-light">Industry</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-white/15"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            <Link
              href="/search"
              onClick={closeDrawer}
              className="mb-5 flex h-12 items-center gap-2.5 border border-white/25 bg-white/10 px-4 text-[14px] text-white/85 transition-colors hover:border-white/60 hover:bg-white/15"
            >
              <Search className="size-4 text-white" aria-hidden="true" /> Search packages, products, guides…
            </Link>

            <MobileLink href="/" onNavigate={closeDrawer}>
              Home
            </MobileLink>
            <MobileGroup
              title="Offers"
              href="/offers"
              onNavigate={closeDrawer}
              links={packages.slice(0, 4).map((p) => ({ label: `${p.title} · ${p.bhk}`, href: `/offers/${p.slug}` }))}
            />
            <MobileGroup
              title="Products"
              href="/products"
              onNavigate={closeDrawer}
              links={rooms.map((r) => ({ label: r.name, href: `/products/${r.slug}` }))}
            />
            <MobileLink href="/gallery" onNavigate={closeDrawer}>
              Gallery
            </MobileLink>
            <MobileGroup
              title="Locations"
              href="/locations"
              onNavigate={closeDrawer}
              links={locations.map((l) => ({ label: `Interiors in ${l.city}`, href: `/locations/${l.slug}` }))}
            />
            <MobileGroup title="What We Do" href="/design-and-build" onNavigate={closeDrawer} links={WHAT_WE_DO_LINKS} />
            <MobileGroup title="Company" href="/about" onNavigate={closeDrawer} links={COMPANY_LINKS} />
            <MobileLink href="/blog" onNavigate={closeDrawer}>
              Blogs
            </MobileLink>
            <MobileLink href="/contact" onNavigate={closeDrawer}>
              Contact
            </MobileLink>

            <div className="mt-7 border border-white/20 bg-white/10 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#fcc524]">Free Estimate</p>
              <p className="mt-1 text-[19px] font-medium text-white">Know your budget before you talk to anyone.</p>
              <p className="mt-1 text-[13px] text-white/75">Takes under a minute. No phone number needed until you are ready.</p>
              <ButtonLink href="/estimate" variant="brass" className="mt-4 w-full" onClick={closeDrawer}>
                Start Free Estimate
              </ButtonLink>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-white/15 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ButtonLink
              href={`tel:${phoneE164}`}
              variant="outline"
              size="md"
              external
              onClick={closeDrawer}
              className="border-white/60 text-white hover:bg-white hover:text-[#814882]"
            >
              <Phone className="size-4" aria-hidden="true" /> Call now
            </ButtonLink>
            <ButtonLink href={whatsappHref} variant="whatsapp" size="md" external onClick={closeDrawer}>
              WhatsApp
            </ButtonLink>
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
}: {
  href: string
  children: React.ReactNode
  onNavigate?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="group/ml flex items-center justify-between border-b border-white/15 py-3.5 text-[18px] font-normal uppercase tracking-[0.02em] text-white transition-colors duration-200 hover:text-[#fcc524]"
    >
      {children}
      <span aria-hidden="true" className="text-white/70 transition-transform duration-200 group-hover/ml:translate-x-1">
        →
      </span>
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
    <details className="group border-b border-white/15">
      <summary className="flex cursor-pointer items-center justify-between py-3.5 text-[18px] font-normal uppercase tracking-[0.02em] text-white">
        {title}
        <ChevronDown className="size-4 text-white/80 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-3 pl-3">
        <Link href={href} onClick={onNavigate} className="block py-2 text-[14px] font-medium text-[#fcc524]">
          View all {title.toLowerCase()} →
        </Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={onNavigate} className="block py-2 text-[15px] text-white/85 hover:text-white">
            {l.label}
          </Link>
        ))}
      </div>
    </details>
  )
}
