import Image from 'next/image'
import Link from 'next/link'
import { getLocations, getRooms, getServices, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { cn, waLink } from '@/lib/format'
import { FooterAccordion, FooterAccordionGroup } from './FooterAccordion'
import { FooterSocialIcon, type FooterSocialName } from './footer/SocialIcon'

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

type ShowroomEntry = {
  city: string
  area: string
  phone: string
  href: string
  pageHref: string
}

const listLinkCls =
  'flex w-full text-[13px] leading-[normal] text-[#4c4c4c] transition-all duration-300 hover:text-[#814882] min-[768px]:text-[14px] min-[1200px]:text-[15px] min-[1441px]:text-[16px]'

const listItemSpacingCls = 'mb-[5px] min-[768px]:mb-[8px] min-[1200px]:mb-[10px] min-[1441px]:mb-[12px]'

export async function Footer() {
  const [site, rooms, locations, showrooms, services] = await Promise.all([
    getSiteSettings(),
    getRooms(),
    getLocations(),
    getShowrooms(),
    getServices(),
  ])

  const entries: ShowroomEntry[] = []
  showrooms.forEach((s) => {
    const loc = one(s.location)
    entries.push({
      city: loc?.city || s.name,
      area: s.landmark?.trim() || 'Factory & Experience Centre',
      phone: prettyPhone(s.phones?.[0], site.phone),
      href: `tel:${telHref(s.phones?.[0], site.phoneE164)}`,
      pageHref: loc ? `/locations/${loc.slug}` : `/showrooms/${s.slug}`,
    })
  })
  locations.forEach((l) => {
    if (!showrooms.some((s) => one(s.location)?.slug === l.slug)) {
      entries.push({
        city: l.city,
        area: l.isServiceArea ? 'Service area' : l.state || 'Service area',
        phone: prettyPhone(l.phone, site.phone),
        href: `tel:${telHref(l.phone, site.phoneE164)}`,
        pageHref: `/locations/${l.slug}`,
      })
    }
  })

  const displayEntries: ShowroomEntry[] = entries.length
    ? entries
    : [
        {
          city: 'Nagercoil',
          area: 'Factory & Experience Centre',
          phone: prettyPhone(null, site.phone),
          href: `tel:${telHref(null, site.phoneE164)}`,
          pageHref: '/locations/nagercoil',
        },
      ]

  const half = Math.ceil(displayEntries.length / 2)
  const showroomColumns = [displayEntries.slice(0, half), displayEntries.slice(half)]

  const usefulLinks = [
    ...locations.map((l) => ({ label: `Interior Designers in ${l.city}`, href: `/locations/${l.slug}` })),
    ...rooms.slice(0, 4).map((r) => ({ label: `${r.name} Interiors`, href: `/products/${r.slug}` })),
    ...services.slice(0, 2).map((s) => ({ label: `${s.name} Services`, href: `/services/${s.slug}` })),
  ]

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Company', href: '/about' },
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
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Sitemap', href: '/sitemap' },
  ]

  const pinterest = (site as typeof site & { pinterest?: string | null }).pinterest
  const socials: { label: string; href: string; name: FooterSocialName }[] = []
  if (site.facebook) socials.push({ label: 'Facebook', href: site.facebook, name: 'facebook' })
  if (pinterest) socials.push({ label: 'Pinterest', href: pinterest, name: 'pinterest' })
  if (site.youtube) socials.push({ label: 'YouTube', href: site.youtube, name: 'youtube' })
  if (site.linkedin) socials.push({ label: 'LinkedIn', href: site.linkedin, name: 'linkedin' })
  if (site.instagram) socials.push({ label: 'Instagram', href: site.instagram, name: 'instagram' })
  socials.push({
    label: 'WhatsApp',
    href: waLink(site.whatsappNumber, site.whatsappMessage),
    name: 'whatsapp',
  })

  const showroomColumnPadding =
    'min-w-0 pr-[10px] min-[390px]:pr-[15px] min-[469px]:pr-[20px] min-[576px]:pr-[40px] min-[768px]:pr-[20px] min-[1200px]:pr-[15px] min-[1441px]:pr-[60px]'

  return (
    <footer className="bg-[#ececec] text-[#4c4c4c]">
      <div className="container-page pb-0 pt-[10px] min-[468px]:pt-[25px] min-[576px]:pb-[50px] min-[576px]:pt-[65px]">
        <FooterAccordionGroup defaultOpen="showrooms">
          <div className="grid grid-cols-12 gap-0">
            {/* Direct showrooms: 100% <768, 75% 768–991, 50% ≥992 */}
            <FooterAccordion
              id="showrooms"
              title="Company Direct Showrooms"
              subtitle="(*We Don't Have any Franchise in INDIA)"
              defaultOpen
              className={cn(
                'col-span-12 border-b border-[#d3d3d3] min-[576px]:border-b-0',
                'mb-0 min-[577px]:mb-[25px] min-[769px]:mb-0',
                'min-[768px]:col-span-9 min-[992px]:col-span-6',
                'min-[768px]:pr-[45px] min-[1200px]:pr-[25px] min-[1441px]:pr-[54px]',
              )}
            >
              <div className="grid grid-cols-2">
                {showroomColumns.map((column, colIndex) => (
                  <div key={colIndex} className={showroomColumnPadding}>
                    {column.map((e) => (
                      <div key={`${e.city}-${e.area}`} className="mb-[15px] min-w-0 min-[576px]:mb-[20px]">
                        <Link
                          href={e.pageHref}
                          className="mb-[5px] block text-[13px] font-medium uppercase leading-[normal] text-[#4c4c4c] min-[390px]:text-[14px] min-[576px]:mb-[8px] min-[576px]:text-[15px] min-[1200px]:mb-[10px] min-[1200px]:text-[16px]"
                        >
                          {e.city}
                        </Link>
                        <div className="flex flex-col text-[11px] leading-[normal] text-[#4c4c4c] min-[416px]:text-[12px] min-[469px]:text-[13px] min-[768px]:text-[14px] min-[1200px]:flex-row min-[1200px]:justify-between min-[1200px]:gap-3 min-[1200px]:text-[15px] min-[1441px]:text-[16px]">
                          <span className="min-w-0 break-words pr-[3px] min-[1200px]:flex-1">{e.area}</span>
                          <a
                            href={e.href}
                            className="shrink-0 whitespace-nowrap text-[#4c4c4c] transition-all duration-300 hover:text-[#814882] min-[1200px]:text-right"
                          >
                            {e.phone}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Mobile-only (<468px) email + franchise note, mirroring D'LIFE .mailSec */}
              <div className="pb-4 pt-2 text-center min-[468px]:hidden">
                <a
                  href={`mailto:${site.email}`}
                  className="mb-[5px] block text-[14px] leading-[normal] text-[#4c4c4c] transition-all duration-300 hover:text-[#814882]"
                >
                  {site.email}
                </a>
                <span className="block text-[13px] font-light italic leading-[normal] text-[#4c4c4c]/50">
                  (*We Don&apos;t Have any Franchise in INDIA)
                </span>
              </div>
            </FooterAccordion>

            {/* Useful links: 50% 576–767, full-width row 2 at 768–991, 25% ≥992 */}
            <FooterAccordion
              id="useful"
              title="Useful Links"
              className={cn(
                'col-span-12 border-b border-[#d3d3d3] min-[576px]:border-b-0',
                'min-[576px]:col-span-6 min-[768px]:order-3 min-[768px]:col-span-12 min-[992px]:order-none min-[992px]:col-span-3',
                'min-[992px]:pl-[15px] min-[1200px]:pl-[30px] min-[1441px]:pl-[78px]',
              )}
            >
              <ul className="m-0 mb-[15px] list-none p-0 min-[576px]:mb-0">
                {usefulLinks.map((l, index) => (
                  <li
                    key={`${l.label}-${l.href}`}
                    className={cn('leading-[normal]', index < usefulLinks.length - 1 && listItemSpacingCls)}
                  >
                    <Link href={l.href} className={listLinkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>

            {/* Quick links: 50% 576–767, 25% top row at 768–991, 25% ≥992 */}
            <FooterAccordion
              id="quick"
              title="Quick Links"
              className={cn(
                'col-span-12 border-b border-[#d3d3d3] min-[576px]:border-b-0',
                'min-[575px]:pl-[20px] min-[576px]:col-span-6 min-[768px]:order-2 min-[768px]:col-span-3',
                'min-[992px]:order-none min-[992px]:col-span-3 min-[992px]:pl-[40px] min-[1200px]:pl-[70px] min-[1441px]:pl-[122px]',
              )}
            >
              <ul className="m-0 mb-[15px] list-none p-0 min-[576px]:mb-0">
                {quickLinks.map((l, index) => (
                  <li
                    key={`${l.label}-${l.href}`}
                    className={cn('leading-[normal]', index < quickLinks.length - 1 && listItemSpacingCls)}
                  >
                    <Link href={l.href} className={listLinkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>
          </div>
        </FooterAccordionGroup>
      </div>

      {/* Dark bottom bar — extends behind the <468px fixed bottom nav */}
      <div className="bg-[#4c4c4c] text-white">
        <div className="container-page flex flex-col items-center justify-between gap-1 pb-[110px] pt-[15px] min-[390px]:pb-[125px] min-[468px]:pb-5 min-[468px]:pt-5 md:flex-row md:gap-0">
          <div className="flex w-full items-center justify-center md:w-7/12 min-[992px]:justify-start">
            <Link
              href="/"
              aria-label="Gracewood Industry: Home"
              className="hidden w-[95px] shrink-0 min-[992px]:block min-[1200px]:w-[115px] min-[1441px]:w-[131px]"
            >
              <Image
                src="/logo/gracewood-wordmark-white.svg"
                alt=""
                width={156}
                height={51}
                loading="eager"
                unoptimized
                className="h-auto w-full"
              />
            </Link>
            <p className="text-center text-[13px] leading-[22px] text-white min-[768px]:leading-[26px] min-[992px]:flex-1 min-[992px]:pl-3 min-[992px]:text-left min-[992px]:text-[14px] min-[1200px]:text-[15px] min-[1441px]:text-[16px]">
              © {new Date().getFullYear()} Gracewood Industry. All Rights Reserved.
            </p>
          </div>
          <div className="flex w-full items-center justify-center md:w-5/12 md:justify-end">
            <ul className="flex items-center gap-[10px] min-[1200px]:gap-3 min-[1441px]:gap-5">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="block size-[26px] rounded-full transition-transform duration-300 hover:scale-110 min-[992px]:size-[30px] min-[1200px]:size-[34px] min-[1441px]:size-[38px]"
                  >
                    <FooterSocialIcon name={s.name} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
