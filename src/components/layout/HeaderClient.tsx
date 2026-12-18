'use client'

import { ChevronDown, Clock, Mail, Menu, Phone, Search, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
// Note: usePathname is used only for active-link highlighting (no state sync in effects).
import { cn } from '@/lib/format'
import { ButtonLink } from '@/components/ui/Button'
import { Logo } from './Logo'

export type HeaderRoom = { name: string; slug: string; tagline?: string | null }
export type HeaderPackage = { title: string; slug: string; bhk: string; offerPrice: number }
export type HeaderLocation = { city: string; slug: string }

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
  { label: 'About us', href: '/about' },
  { label: 'Design ’N’ Build', href: '/design-and-build' },
  { label: 'Our factory & quality', href: '/factory' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Video gallery', href: '/videos' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Blog', href: '/blog' },
  { label: 'Refer a friend', href: '/referrals' },
  { label: 'Careers', href: '/careers' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
]

export function HeaderClient(props: HeaderProps) {
  const { phone, phoneE164, whatsappHref, email, hours, rooms, packages, locations } = props
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const closeDrawer = () => setOpen(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
  const navLink = (href: string, label: string) => {
    const active = isActive(href)
    return (
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative rounded-md px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-evergreen',
          active ? 'text-evergreen' : 'text-ink/80',
        )}
      >
        {label}
        {active ? <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brass" aria-hidden="true" /> : null}
      </Link>
    )
  }
  const roomsActive = pathname.startsWith('/products')
  const locationsActive = pathname.startsWith('/locations') || pathname.startsWith('/showrooms')
  const companyActive =
    ['/about', '/factory', '/services', '/design-and-build', '/videos', '/testimonials', '/blog', '/careers', '/faq', '/contact', '/referrals'].some(
      (p) => pathname === p || pathname.startsWith(p + '/'),
    )
  const triggerCls = (active: boolean) =>
    cn(
      'relative inline-flex items-center gap-1 rounded-md px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-evergreen',
      active ? 'text-evergreen' : 'text-ink/80',
    )
  const triggerUnderline = <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brass" aria-hidden="true" />

  return (
    <header className="sticky top-0 z-40">
      {/* Utility bar */}
      <div className="hidden bg-evergreen-deep text-canvas/75 md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <p className="tracking-wide">Factory-direct interiors · Nagercoil, Tamil Nadu</p>
          <div className="flex items-center gap-5">
            <a href={`tel:${phoneE164}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-brass-light">
              <Phone className="size-3.5" aria-hidden="true" />
              {phone}
            </a>
            <a href={`mailto:${email}`} className="hidden items-center gap-1.5 transition-colors hover:text-brass-light lg:inline-flex">
              <Mail className="size-3.5" aria-hidden="true" />
              {email}
            </a>
            <span className="hidden items-center gap-1.5 lg:inline-flex">
              <Clock className="size-3.5" aria-hidden="true" />
              {hours}
            </span>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-line/80 bg-canvas/95 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-2 md:h-[4.5rem] sm:gap-4">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            <div className="group relative">
              <button type="button" className={triggerCls(roomsActive)} aria-haspopup="true">
                Rooms <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {roomsActive ? triggerUnderline : null}
              </button>
              <div className="invisible absolute left-1/2 top-full z-50 w-[560px] -translate-x-1/2 translate-y-2 rounded-card border border-line bg-card p-5 opacity-0 shadow-overlay transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="grid grid-cols-2 gap-1">
                  {rooms.slice(0, 8).map((r) => (
                    <Link
                      key={r.slug}
                      href={`/products/${r.slug}`}
                      className="rounded-lg px-3 py-2.5 transition-colors hover:bg-sand"
                    >
                      <span className="block text-sm font-semibold text-ink">{r.name}</span>
                      {r.tagline ? <span className="mt-0.5 line-clamp-1 block text-xs text-muted">{r.tagline}</span> : null}
                    </Link>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <Link href="/products" className="text-sm font-semibold text-evergreen link-underline">
                    Explore all products
                  </Link>
                  <Link href="/offers" className="text-sm font-medium text-muted hover:text-evergreen">
                    View package offers →
                  </Link>
                </div>
              </div>
            </div>

            {navLink('/offers', 'Offers')}
            {navLink('/projects', 'Projects')}
            {navLink('/gallery', 'Gallery')}

            <div className="group relative">
              <button type="button" className={triggerCls(locationsActive)} aria-haspopup="true">
                Locations <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {locationsActive ? triggerUnderline : null}
              </button>
              <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 translate-y-2 rounded-card border border-line bg-card p-3 opacity-0 shadow-overlay transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                {locations.slice(0, 8).map((l) => (
                  <Link key={l.slug} href={`/locations/${l.slug}`} className="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-sand">
                    Interiors in {l.city}
                  </Link>
                ))}
                <Link href="/locations" className="mt-1 block border-t border-line px-3 pt-3 pb-1 text-sm font-semibold text-evergreen link-underline">
                  All locations & showroom
                </Link>
              </div>
            </div>

            <div className="group relative">
              <button type="button" className={triggerCls(companyActive)} aria-haspopup="true">
                Company <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                {companyActive ? triggerUnderline : null}
              </button>
              <div className="invisible absolute right-0 top-full z-50 w-56 translate-y-2 rounded-card border border-line bg-card p-3 opacity-0 shadow-overlay transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                {COMPANY_LINKS.map((l) => (
                  <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-sand">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-1 min-[380px]:gap-2 sm:gap-2.5">
            <Link
              href="/search"
              aria-label="Search the website"
              className="grid size-9 place-items-center rounded-full text-evergreen transition-colors hover:bg-sand min-[380px]:size-10"
            >
              <Search className="size-[18px]" aria-hidden="true" />
            </Link>
            <a
              href={`tel:${phoneE164}`}
              className="hidden items-center gap-2 text-sm font-semibold text-evergreen transition-colors hover:text-brass-dark xl:inline-flex"
              aria-label={`Call ${phone}`}
            >
              <span className="grid size-9 place-items-center rounded-full bg-sand">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              {phone}
            </a>
            <ButtonLink href="/estimate" variant="brass" size="sm" className="hidden sm:inline-flex">
              Free Estimate
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-10 place-items-center rounded-control border border-line text-ink min-[380px]:size-11 lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-canvas lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-11 place-items-center rounded-control border border-line text-ink"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6">
            <Link
              href="/search"
              onClick={closeDrawer}
              className="mb-4 flex h-12 items-center gap-2.5 rounded-control border border-line bg-card px-4 text-sm text-muted"
            >
              <Search className="size-4 text-evergreen" aria-hidden="true" /> Search packages, products, guides…
            </Link>
            <MobileGroup
              title="Rooms"
              href="/products"
              onNavigate={closeDrawer}
              links={rooms.map((r) => ({ label: r.name, href: `/products/${r.slug}` }))}
            />
            <MobileGroup
              title="Offers"
              href="/offers"
              onNavigate={closeDrawer}
              links={packages.slice(0, 4).map((p) => ({ label: `${p.title} · ${p.bhk}`, href: `/offers/${p.slug}` }))}
            />
            <MobileLink href="/projects" onNavigate={closeDrawer}>Projects</MobileLink>
            <MobileLink href="/gallery" onNavigate={closeDrawer}>Gallery</MobileLink>
            <MobileLink href="/testimonials" onNavigate={closeDrawer}>Testimonials</MobileLink>
            <MobileGroup
              title="Locations"
              href="/locations"
              onNavigate={closeDrawer}
              links={locations.map((l) => ({ label: `Interiors in ${l.city}`, href: `/locations/${l.slug}` }))}
            />
            <MobileGroup title="Company" href="/about" onNavigate={closeDrawer} links={COMPANY_LINKS} />
            <div className="mt-8 rounded-card bg-sand p-5">
              <p className="font-display text-xl text-ink">Get a free estimate</p>
              <p className="mt-1 text-sm text-body">Know your budget before you talk to anyone. Takes under a minute.</p>
              <ButtonLink href="/estimate" variant="primary" className="mt-4 w-full" onClick={closeDrawer}>
                Start free estimate
              </ButtonLink>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-line bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ButtonLink href={`tel:${phoneE164}`} variant="outline" size="md" external onClick={closeDrawer}>
              <Phone className="size-4" aria-hidden="true" /> Call now
            </ButtonLink>
            <ButtonLink href={whatsappHref} variant="whatsapp" size="md" external onClick={closeDrawer}>
              WhatsApp
            </ButtonLink>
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
      className="flex items-center justify-between border-b border-line py-4 text-lg font-medium text-ink"
    >
      {children}
      <span aria-hidden="true" className="text-brass">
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
  if (!links.length) return <MobileLink href={href} onNavigate={onNavigate}>{title}</MobileLink>
  return (
    <details className="group border-b border-line">
      <summary className="flex cursor-pointer items-center justify-between py-4 text-lg font-medium text-ink">
        {title}
        <ChevronDown className="size-4 text-brass transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-3 pl-3">
        <Link href={href} onClick={onNavigate} className="block py-2 text-sm font-semibold text-evergreen">
          View all {title.toLowerCase()} →
        </Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={onNavigate} className="block py-2 text-[0.9375rem] text-body">
            {l.label}
          </Link>
        ))}
      </div>
    </details>
  )
}
