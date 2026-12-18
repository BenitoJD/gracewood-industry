import Link from 'next/link'
import type { ReactNode } from 'react'
import { getLocations, getRooms, getServices, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { waLink } from '@/lib/format'
import { Logo } from './Logo'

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

function BrandGlyph({ name, className = 'size-[17px]' }: { name: 'Facebook' | 'Instagram' | 'YouTube' | 'LinkedIn'; className?: string }) {
  if (name === 'Instagram') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  const paths: Record<'Facebook' | 'YouTube' | 'LinkedIn', string> = {
    Facebook:
      'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
    YouTube:
      'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    LinkedIn:
      'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

export async function Footer() {
  const [site, rooms, locations, showrooms, services] = await Promise.all([
    getSiteSettings(),
    getRooms(),
    getLocations(),
    getShowrooms(),
    getServices(),
  ])

  const entries: { city: string; area: string; address?: string | null; phone: string; href: string }[] = []
  showrooms.forEach((s) => {
    const loc = one(s.location)
    entries.push({
      city: loc?.city || s.name,
      area: s.landmark || 'Factory & Experience Centre',
      address: s.address,
      phone: prettyPhone(s.phones?.[0], site.phone),
      href: `tel:${telHref(s.phones?.[0], site.phoneE164)}`,
    })
  })
  locations.forEach((l) => {
    if (!showrooms.some((s) => one(s.location)?.slug === l.slug)) {
      entries.push({
        city: l.city,
        area: l.state || 'Service area',
        phone: prettyPhone(l.phone, site.phone),
        href: `tel:${telHref(l.phone, site.phoneE164)}`,
      })
    }
  })

  const usefulLinks = [
    ...locations.map((l) => ({ label: `Interior Designers in ${l.city}`, href: `/locations/${l.slug}` })),
    ...rooms.slice(0, 4).map((r) => ({ label: `${r.name} in Nagercoil`, href: `/products/${r.slug}` })),
    ...services.slice(0, 2).map((s) => ({ label: `${s.name} Services`, href: `/services/${s.slug}` })),
  ]

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Company', href: '/about' },
    { label: 'Custom Made', href: '/products' },
    { label: 'Design ’N’ Build', href: '/design-and-build' },
    { label: 'Products', href: '/products' },
    { label: 'Offers', href: '/offers' },
    { label: 'Projects', href: '/projects' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Testimonials', href: '/testimonials' },
    { label: 'Video Gallery', href: '/videos' },
    { label: 'Blogs', href: '/blog' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'FAQ’s', href: '/faq' },
    { label: 'Careers', href: '/careers' },
    { label: 'Refer a Friend', href: '/referrals' },
    { label: 'Sitemap', href: '/sitemap' },
  ]

  const socials = [
    site.facebook ? { label: 'Facebook', href: site.facebook, cls: 'bg-[#1877f2]', icon: <BrandGlyph name="Facebook" /> } : null,
    site.instagram
      ? { label: 'Instagram', href: site.instagram, cls: 'bg-[linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)]', icon: <BrandGlyph name="Instagram" /> }
      : null,
    site.youtube ? { label: 'YouTube', href: site.youtube, cls: 'bg-[#ff0000]', icon: <BrandGlyph name="YouTube" className="size-[18px]" /> } : null,
    site.linkedin ? { label: 'LinkedIn', href: site.linkedin, cls: 'bg-[#0a66c2]', icon: <BrandGlyph name="LinkedIn" /> } : null,
    { label: 'WhatsApp', href: waLink(site.whatsappNumber, site.whatsappMessage), cls: 'bg-[#25d366]', icon: <WhatsAppGlyph className="size-[17px]" /> },
  ].filter(Boolean) as { label: string; href: string; cls: string; icon: ReactNode }[]

  return (
    <footer className="bg-[#ececec] text-[#4c4c4c]">
      <div className="container-page grid gap-10 py-10 lg:grid-cols-12 lg:gap-8 lg:pb-[65px] lg:pt-[65px]">
        {/* Direct showrooms */}
        <div className="lg:col-span-6 lg:pr-10">
          <h2 className="font-display text-[21px] font-light uppercase leading-tight tracking-[0.02em] text-[#4c4c4c] md:text-[23px]">
            Company Direct Showrooms
          </h2>
          <p className="mt-1 text-[11px] font-light uppercase tracking-[0.08em] text-[#818285] md:text-[12px]">
            (*Our own factory &amp; experience centre — no franchise in India)
          </p>
          <div className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {entries.map((e) => (
              <div key={`${e.city}-${e.area}`} className="min-w-0">
                <p className="text-[14px] font-semibold uppercase leading-tight text-[#212529] md:text-[15px]">{e.city}</p>
                <div className="mt-1.5 flex items-baseline justify-between gap-3 text-[13px] md:text-[14px]">
                  <span className="min-w-0 text-[#4c4c4c]">{e.area}</span>
                  <a href={e.href} className="shrink-0 whitespace-nowrap font-light text-[#212529] transition-colors hover:text-[#814882]">
                    {e.phone}
                  </a>
                </div>
                {e.address ? <p className="mt-1 text-[12px] leading-relaxed text-[#818285]">{e.address}</p> : null}
              </div>
            ))}
            {entries.length === 0 ? (
              <div>
                <p className="text-[14px] font-semibold uppercase text-[#212529]">Nagercoil</p>
                <p className="mt-1 text-[13px]">{site.addressLines.join(', ')}</p>
                <a href={`tel:${site.phoneE164}`} className="mt-1 block text-[13px] text-[#212529] hover:text-[#814882]">
                  {site.phone}
                </a>
              </div>
            ) : null}
          </div>
        </div>

        {/* Useful links */}
        <div className="lg:col-span-3">
          <h3 className="font-display text-[20px] font-light uppercase leading-tight tracking-[0.02em] text-[#4c4c4c] md:text-[22px]">
            Useful Links
          </h3>
          <ul className="mt-4 space-y-2 text-[13.5px] leading-snug md:mt-6 md:text-[14px]">
            {usefulLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-[#814882]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick links */}
        <div className="lg:col-span-3">
          <h3 className="font-display text-[20px] font-light uppercase leading-tight tracking-[0.02em] text-[#4c4c4c] md:text-[22px]">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2 text-[13.5px] leading-snug md:mt-6 md:text-[14px]">
            {quickLinks.map((l) => (
              <li key={`${l.label}-${l.href}`}>
                <Link href={l.href} className="transition-colors hover:text-[#814882]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Dark bottom bar */}
      <div className="bg-[#4c4c4c] text-white">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-4 md:min-h-[78px] md:flex-row md:gap-6">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <Logo size="sm" className="size-[44px] rounded-full bg-white" priority={false} />
            <p className="text-center text-[12px] leading-relaxed text-white/85 md:text-[13px]">
              © {new Date().getFullYear()} Gracewood Industry. All Rights Reserved.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] text-white/75">
            <Link href="/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>
            <Link href="/feed.xml" className="transition-colors hover:text-white">
              RSS
            </Link>
          </div>
          <ul className="flex items-center gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className={`grid size-[30px] place-items-center rounded-full text-white transition-transform hover:scale-110 ${s.cls}`}
                >
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
