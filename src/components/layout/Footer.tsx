import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import { getLocations, getRooms, getSiteSettings } from '@/lib/data'
import { Logo } from './Logo'

export async function Footer() {
  const [site, rooms, locations] = await Promise.all([getSiteSettings(), getRooms(), getLocations()])

  return (
    <footer className="relative bg-evergreen-deep text-canvas/70">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{site.tagline} Complete home interiors, modular kitchens, wardrobes and custom furniture, precision-made at our own factory.</p>
          <div className="mt-6 space-y-3 text-sm">
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brass-light" aria-hidden="true" />
              <span>{site.addressLines.join(', ')}</span>
            </p>
            <p>
              <a href={`tel:${site.phoneE164}`} className="inline-flex items-center gap-2.5 transition-colors hover:text-brass-light">
                <Phone className="size-4 text-brass-light" aria-hidden="true" />
                {site.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2.5 transition-colors hover:text-brass-light">
                <Mail className="size-4 text-brass-light" aria-hidden="true" />
                {site.email}
              </a>
            </p>
            <p className="inline-flex items-center gap-2.5">
              <Clock className="size-4 text-brass-light" aria-hidden="true" />
              {site.hours}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {site.instagram ? (
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-full border border-canvas/20 px-4 text-xs font-medium transition-colors hover:border-brass-light hover:text-brass-light">
                Instagram
              </a>
            ) : null}
            {site.facebook ? (
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-full border border-canvas/20 px-4 text-xs font-medium transition-colors hover:border-brass-light hover:text-brass-light">
                Facebook
              </a>
            ) : null}
            {site.youtube ? (
              <a href={site.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-full border border-canvas/20 px-4 text-xs font-medium transition-colors hover:border-brass-light hover:text-brass-light">
                YouTube
              </a>
            ) : null}
          </div>
        </div>

        <FooterCol title="Rooms">
          <FooterLink href="/products">All products</FooterLink>
          {rooms.map((r) => (
            <FooterLink key={r.slug} href={`/products/${r.slug}`}>
              {r.name}
            </FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Explore">
          <FooterLink href="/offers">Package offers</FooterLink>
          <FooterLink href="/estimate">Instant estimate</FooterLink>
          <FooterLink href="/style-quiz">Style quiz</FooterLink>
          <FooterLink href="/projects">Projects</FooterLink>
          <FooterLink href="/gallery">Gallery</FooterLink>
          <FooterLink href="/testimonials">Testimonials</FooterLink>
          <FooterLink href="/blog">Blog</FooterLink>
        </FooterCol>

        <FooterCol title="Company">
          <FooterLink href="/about">About us</FooterLink>
          <FooterLink href="/design-and-build">Design ’N’ Build</FooterLink>
          <FooterLink href="/factory">Factory & quality</FooterLink>
          <FooterLink href="/services">Services</FooterLink>
          <FooterLink href="/videos">Video gallery</FooterLink>
          <FooterLink href="/referrals">Refer a friend</FooterLink>
          <FooterLink href="/careers">Careers</FooterLink>
          <FooterLink href="/faq">FAQ</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href="/locations">Locations</FooterLink>
        </FooterCol>

        <FooterCol title="Locations">
          {locations.map((l) => (
            <FooterLink key={l.slug} href={`/locations/${l.slug}`}>
              Interiors in {l.city}
            </FooterLink>
          ))}
          <FooterLink href="/locations">View all</FooterLink>
        </FooterCol>
      </div>

      <div className="border-t border-canvas/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Gracewood Industry. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5">
            <Link href="/privacy-policy" className="inline-flex h-9 items-center hover:text-brass-light">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-flex h-9 items-center hover:text-brass-light">
              Terms of Service
            </Link>
            <Link href="/sitemap" className="inline-flex h-9 items-center hover:text-brass-light">
              Sitemap
            </Link>
            <Link href="/feed.xml" className="inline-flex h-9 items-center hover:text-brass-light">
              RSS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="lg:col-span-2">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brass-light" style={{ fontFamily: 'var(--font-sans)' }}>
        {title}
      </h3>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="transition-colors hover:text-brass-light">
        {children}
      </Link>
    </li>
  )
}
