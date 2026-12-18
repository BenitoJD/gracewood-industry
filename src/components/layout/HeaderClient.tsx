'use client'

import { ChevronDown, Menu, Phone, Search, X } from 'lucide-react'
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
  return fallback.replace(/^\+/, '+')
}

export function HeaderClient(props: HeaderProps) {
  const { phone, phoneE164, whatsappHref, rooms, packages, locations } = props
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const closeDrawer = () => setOpen(false)
  const isHome = pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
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
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
  const companyActive =
    ['/about', '/factory', '/services', '/design-and-build', '/videos', '/testimonials', '/blog', '/careers', '/faq', '/contact', '/referrals'].some(
      (p) => pathname === p || pathname.startsWith(p + '/'),
    ) || pathname.startsWith('/projects')
  const productsActive = pathname.startsWith('/products')
  const locationsActive = pathname.startsWith('/locations') || pathname.startsWith('/showrooms')
  const whatWeDoActive = ['/design-and-build', '/factory', '/services'].some((p) => pathname === p || pathname.startsWith(p + '/'))
  const citiesText = locations.length
    ? locations.map((l) => l.city.toUpperCase()).join(' - ')
    : 'NAGERCOIL - KANYAKUMARI - TIRUNELVELI - THIRUVANANTHAPURAM'

  const groupedLocations = locations.reduce<Record<string, HeaderLocation[]>>((acc, l) => {
    const key = l.state || 'Tamil Nadu'
    acc[key] = acc[key] || []
    acc[key].push(l)
    return acc
  }, {})

  const navLinkCls = (active: boolean) =>
    cn(
      'relative inline-flex h-full items-center whitespace-nowrap transition-colors hover:text-brass',
      active ? 'text-brass' : 'text-white',
    )
  const triggerCls = (active: boolean) =>
    cn(
      'relative inline-flex h-full items-center gap-1 whitespace-nowrap uppercase transition-colors hover:text-brass',
      active ? 'text-brass' : 'text-white',
    )
  const activeBar = <span className="absolute inset-x-0 bottom-[17px] h-[2px] bg-brass" aria-hidden="true" />

  const panelWrap = 'invisible absolute top-full z-50 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
  const panelCls = 'rounded-[8px] border border-[#e5e5e5] bg-white p-2 normal-case tracking-normal text-[#212529] shadow-xl'
  const dropLinkCls = 'block rounded-[4px] px-3 py-2 text-[14px] leading-snug text-[#212529] transition-colors hover:bg-[#f7eff7] hover:text-[#814882]'

  return (
    <header
      className={cn(
        'sticky top-0 z-[60] w-full text-white transition-[background-color,box-shadow] duration-300',
        isHome && !scrolled
          ? 'bg-gradient-to-b from-black/75 via-black/35 to-transparent'
          : 'bg-[#2b172c] shadow-[0_2px_18px_rgba(0,0,0,0.22)]',
      )}
    >
      <div className="flex w-full items-stretch lg:px-10">
        {/* Logo block */}
        <div className="flex h-[68px] w-[132px] shrink-0 items-center justify-center bg-white lg:h-[101px] lg:w-[160px] lg:bg-[#814882]">
          <Logo tone="purple" size="sm" className="lg:hidden" />
          <Logo tone="white" className="hidden lg:inline-flex" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top utility strip (desktop) */}
          <div className="hidden h-[32px] items-center justify-end gap-4 border-b border-white/20 px-3 text-white lg:flex xl:gap-5 xl:px-5">
            <p className="min-w-0 flex-1 truncate text-[11px] uppercase tracking-[0.03em] text-white/95 xl:text-[13px]">{citiesText}</p>
            <div className="group relative shrink-0">
              <button type="button" className="flex items-center gap-2.5 text-white" aria-haspopup="true">
                <span className="grid size-[25px] place-items-center rounded-full bg-[#814882]">
                  <Phone className="size-3 fill-white text-white" aria-hidden="true" />
                </span>
                <span className="text-[12px] uppercase leading-none tracking-[0.04em] xl:text-[14px]">Call Now</span>
                <ChevronDown className="size-3 opacity-80 transition-transform group-hover:rotate-180" aria-hidden="true" />
              </button>
              <div className={cn(panelWrap, 'right-0 w-64')}>
                <div className={panelCls}>
                  {locations.length ? (
                    locations.map((l) => (
                      <a
                        key={l.slug}
                        href={`tel:${telHref(l.phone, phoneE164)}`}
                        className="flex items-center justify-between gap-3 rounded-[4px] px-3 py-2 text-[13px] transition-colors hover:bg-[#f7eff7]"
                      >
                        <span className="font-medium uppercase text-[#814882]">{l.city}</span>
                        <span className="text-[#4c4c4c]">{prettyPhone(l.phone, phone)}</span>
                      </a>
                    ))
                  ) : (
                    <a href={`tel:${phoneE164}`} className="block rounded-[4px] px-3 py-2 text-[13px] text-[#4c4c4c]">
                      {phone}
                    </a>
                  )}
                </div>
              </div>
            </div>
            <Link
              href="/search"
              aria-label="Search the website"
              className="grid size-7 shrink-0 place-items-center rounded-full text-white transition-colors hover:text-brass"
            >
              <Search className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary"
            className="hidden h-[69px] items-center gap-x-2 whitespace-nowrap px-3 text-[12px] uppercase tracking-[0.015em] text-white lg:flex xl:gap-x-6 xl:px-5 xl:text-[16px]"
          >
            <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} className={navLinkCls(pathname === '/')}>
              Home
            </Link>

            <div className="group relative flex h-full items-center">
              <button type="button" className={triggerCls(companyActive)} aria-haspopup="true">
                Company
                <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {companyActive ? activeBar : null}
              </button>
              <div className={cn(panelWrap, 'left-0 w-56')}>
                <div className={panelCls}>
                  {COMPANY_LINKS.map((l) => (
                    <Link key={l.label} href={l.href} className={dropLinkCls}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="group relative flex h-full items-center">
              <button type="button" className={triggerCls(whatWeDoActive)} aria-haspopup="true">
                What We Do
                <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {whatWeDoActive ? activeBar : null}
              </button>
              <div className={cn(panelWrap, 'left-0 w-60')}>
                <div className={panelCls}>
                  {WHAT_WE_DO_LINKS.map((l) => (
                    <Link key={l.href} href={l.href} className={dropLinkCls}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="group relative flex h-full items-center">
              <button type="button" className={triggerCls(productsActive)} aria-haspopup="true">
                Products
                <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {productsActive ? activeBar : null}
              </button>
              <div className={cn(panelWrap, 'left-1/2 w-[560px] -translate-x-1/2')}>
                <div className={cn(panelCls, 'p-4')}>
                  <div className="grid grid-cols-2 gap-1">
                    {rooms.slice(0, 8).map((r) => (
                      <Link key={r.slug} href={`/products/${r.slug}`} className="rounded-[4px] px-3 py-2.5 transition-colors hover:bg-[#f7eff7]">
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
            </div>

            <Link href="/offers" aria-current={isActive('/offers') ? 'page' : undefined} className={navLinkCls(isActive('/offers'))}>
              Offers
              {isActive('/offers') ? activeBar : null}
            </Link>

            <Link href="/gallery" aria-current={isActive('/gallery') ? 'page' : undefined} className={navLinkCls(isActive('/gallery'))}>
              Gallery
              {isActive('/gallery') ? activeBar : null}
            </Link>

            <div className="group relative flex h-full items-center">
              <button type="button" className={triggerCls(locationsActive)} aria-haspopup="true">
                Locations
                <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {locationsActive ? activeBar : null}
              </button>
              <div className={cn(panelWrap, 'left-1/2 w-[440px] -translate-x-1/2')}>
                <div className={cn(panelCls, 'p-4')}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {Object.entries(groupedLocations).map(([state, list]) => (
                      <div key={state}>
                        <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#814882]">{state}</p>
                        <div className="mt-1">
                          {list.map((l) => (
                            <Link key={l.slug} href={`/locations/${l.slug}`} className={dropLinkCls}>
                              Interiors in {l.city}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                    {locations.length === 0 ? (
                      <div>
                        <Link href="/locations" className={dropLinkCls}>
                          All locations
                        </Link>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-3 border-t border-[#e8e8e8] px-3 pt-3 text-[13px]">
                    <Link href="/locations" className="font-medium text-[#814882] hover:underline">
                      All locations &amp; showroom
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <Link href="/blog" aria-current={isActive('/blog') ? 'page' : undefined} className={navLinkCls(isActive('/blog'))}>
              Blogs
              {isActive('/blog') ? activeBar : null}
            </Link>

            <Link href="/contact" aria-current={isActive('/contact') ? 'page' : undefined} className={navLinkCls(isActive('/contact'))}>
              Contact
              {isActive('/contact') ? activeBar : null}
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="ml-auto hidden size-9 shrink-0 items-center justify-center text-white transition-colors hover:text-brass lg:inline-flex"
            >
              <Menu className="size-7" strokeWidth={1.35} aria-hidden="true" />
            </button>
          </nav>

          {/* Mobile header controls */}
          <div className="flex h-[68px] items-center justify-end gap-1 px-2 lg:hidden">
            <Link
              href="/search"
              aria-label="Search the website"
              className="grid size-10 place-items-center text-white transition-colors hover:text-brass"
            >
              <Search className="size-[19px]" aria-hidden="true" />
            </Link>
            <a
              href={`tel:${phoneE164}`}
              aria-label={`Call ${phone}`}
              className="grid size-10 place-items-center text-white transition-colors hover:text-brass"
            >
              <Phone className="size-[18px]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Side drawer (desktop hamburger + mobile MENU button) */}
      {open ? (
        <div className="fixed inset-0 z-[80] flex justify-end bg-black/55 backdrop-blur-[2px]" onClick={closeDrawer}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="relative flex h-full w-full max-w-[390px] flex-col bg-white text-[#212529] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-[68px] shrink-0 items-center justify-between bg-[#814882] px-5 text-white">
              <Logo tone="white" size="sm" href="/" />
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
                className="mb-5 flex h-11 items-center gap-2.5 border border-[#e0e0e0] bg-[#fafafa] px-3.5 text-[14px] text-[#818285] transition-colors hover:border-[#814882]"
              >
                <Search className="size-4 text-[#814882]" aria-hidden="true" /> Search packages, products, guides…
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

              <div className="mt-7 bg-[#f7eff7] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#814882]">Free Estimate</p>
                <p className="mt-1 text-[19px] font-medium text-[#212529]">Know your budget before you talk to anyone.</p>
                <p className="mt-1 text-[13px] text-[#4c4c4c]">Takes under a minute. No phone number needed until you are ready.</p>
                <ButtonLink href="/estimate" variant="primary" className="mt-4 w-full" onClick={closeDrawer}>
                  Start Free Estimate
                </ButtonLink>
              </div>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#e8e8e8] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <ButtonLink href={`tel:${phoneE164}`} variant="outline" size="md" external onClick={closeDrawer}>
                <Phone className="size-4" aria-hidden="true" /> Call now
              </ButtonLink>
              <ButtonLink href={whatsappHref} variant="whatsapp" size="md" external onClick={closeDrawer}>
                WhatsApp
              </ButtonLink>
            </div>
          </div>
        </div>
      ) : null}
    </header>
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
      className="flex items-center justify-between border-b border-[#ececec] py-3.5 text-[16px] font-normal uppercase tracking-[0.02em] text-[#212529] transition-colors hover:text-[#814882]"
    >
      {children}
      <span aria-hidden="true" className="text-[#814882]">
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
    <details className="group border-b border-[#ececec]">
      <summary className="flex cursor-pointer items-center justify-between py-3.5 text-[16px] font-normal uppercase tracking-[0.02em] text-[#212529]">
        {title}
        <ChevronDown className="size-4 text-[#814882] transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-3 pl-3">
        <Link href={href} onClick={onNavigate} className="block py-2 text-[14px] font-medium text-[#814882]">
          View all {title.toLowerCase()} →
        </Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={onNavigate} className="block py-2 text-[15px] text-[#4c4c4c] hover:text-[#814882]">
            {l.label}
          </Link>
        ))}
      </div>
    </details>
  )
}
