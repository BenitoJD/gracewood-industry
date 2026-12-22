import { describe, expect, it } from 'vitest'
import type { SiteSettingsView } from '@/lib/data'
import {
  SITE_URL,
  absoluteUrl,
  articleSchema,
  breadcrumbSchema,
  buildMetadata,
  faqSchema,
  gallerySchema,
  howToSchema,
  itemListSchema,
  localBusinessSchema,
  locationSchema,
  offerSchema,
  organizationSchema,
  productSchema,
  projectSchema,
  serviceSchema,
  websiteSchema,
} from '@/lib/seo'

const site: SiteSettingsView = {
  siteName: 'Gracewood Industry',
  tagline: 'Precision-made interiors, direct from our factory.',
  description: 'Factory-direct home interiors in Nagercoil.',
  logo: null,
  heroImage: null,
  phone: '+91 63740 43346',
  phoneE164: '+916374043346',
  whatsappNumber: '916374043346',
  whatsappMessage: 'Hi',
  email: 'info.gracewoodindustry@gmail.com',
  addressLines: ['26J, Rajjakamangalam Road', 'Chettikulam, Nagercoil', 'Tamil Nadu, India'],
  mapsUrl: 'https://maps.google.com',
  hours: 'Mon–Sat · 9:00 AM – 7:00 PM',
  instagram: 'https://www.instagram.com/gracewood_industry',
  trustStats: [],
  analytics: {},
  seo: {
    defaultTitle: 'Gracewood Industry',
    titleTemplate: '%s | Gracewood Industry',
    defaultDescription: 'Factory-direct home interiors in Nagercoil.',
    defaultOgImage: null,
  },
}

const media = (url: string, alt = 'alt text') =>
  ({ id: 1, url, alt, updatedAt: '2026-01-01', createdAt: '2026-01-01' }) as never

describe('absoluteUrl / buildMetadata', () => {
  it('builds absolute URLs', () => {
    expect(absoluteUrl('/offers')).toBe(`${SITE_URL}/offers`)
    expect(absoluteUrl('https://other.example/x')).toBe('https://other.example/x')
  })

  it('produces canonical, OG, Twitter tags with natural absolute paths', () => {
    const m = buildMetadata({
      title: 'Package Offers',
      description: 'Compare packages',
      path: '/offers',
      image: media('https://cdn.example.com/og.png', 'OG alt'),
    })
    expect(m.title).toBe('Package Offers')
    expect(m.description).toBe('Compare packages')
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/offers`)
    expect(m.robots).toBeUndefined()
    expect(m.openGraph?.url).toBe(`${SITE_URL}/offers`)
    expect((m.openGraph as { locale?: string })?.locale).toBe('en_IN')
    expect((m.openGraph as { images?: { url: string; alt?: string; width?: number; height?: number }[] })?.images?.[0]).toEqual({
      url: 'https://cdn.example.com/og.png',
      alt: 'OG alt',
      width: 1200,
      height: 630,
    })
    expect((m.twitter as { card?: string })?.card).toBe('summary_large_image')
  })

  it('localizes canonical, OG locale and hreflang alternates for Tamil and Hindi', () => {
    const ta = buildMetadata({ title: 'Price List', description: 'Rates', path: '/offers', locale: 'ta' })
    expect(ta.alternates?.canonical).toBe(`${SITE_URL}/ta/offers`)
    expect((ta.alternates as { languages?: Record<string, string> })?.languages).toMatchObject({
      'en-IN': `${SITE_URL}/offers`,
      'ta-IN': `${SITE_URL}/ta/offers`,
      'hi-IN': `${SITE_URL}/hi/offers`,
      'x-default': `${SITE_URL}/offers`,
    })
    expect((ta.openGraph as { locale?: string; url?: string; alternateLocale?: string[] })?.locale).toBe('ta_IN')
    expect((ta.openGraph as { url?: string })?.url).toBe(`${SITE_URL}/ta/offers`)
    expect((ta.openGraph as { alternateLocale?: string[] })?.alternateLocale).toEqual(['en_IN', 'hi_IN'])

    const hi = buildMetadata({ title: 'Price List', path: '/offers', locale: 'hi' })
    expect(hi.alternates?.canonical).toBe(`${SITE_URL}/hi/offers`)
    expect((hi.openGraph as { locale?: string })?.locale).toBe('hi_IN')
    const en = buildMetadata({ title: 'Price List', path: '/offers' })
    expect(en.alternates?.canonical).toBe(`${SITE_URL}/offers`)
    expect((en.openGraph as { alternateLocale?: string[] })?.alternateLocale).toEqual(['ta_IN', 'hi_IN'])
  })

  it('sets noindex when requested and falls back to the default OG image when none provided', () => {
    const m = buildMetadata({ title: 'Search', path: '/search', noIndex: true })
    expect(m.robots).toEqual({ index: false, follow: false })
    expect((m.openGraph as { images?: { url: string }[] })?.images?.[0]?.url).toBe(`${SITE_URL}/og/gracewood-og.jpg`)
  })
})

describe('structured data builders', () => {
  it('organization: NAP, area served, contact point and sameAs', () => {
    const org = organizationSchema(site) as Record<string, any>
    expect(org['@type']).toBe('Organization')
    expect(org['@id']).toBe(`${SITE_URL}/#organization`)
    expect(org.telephone).toBe('+916374043346')
    expect(org.address.addressLocality).toBe('Nagercoil')
    expect(org.address.addressRegion).toBe('Tamil Nadu')
    expect(org.areaServed.map((a: { name: string }) => a.name)).toEqual(['Nagercoil', 'Kanyakumari', 'Tirunelveli'])
    expect(org.contactPoint.contactType).toBe('sales')
    expect(org.contactPoint.availableLanguage).toEqual(['English', 'Tamil', 'Hindi'])
    expect(org.sameAs).toContain(site.instagram)
    expect(org.knowsAbout.length).toBeGreaterThan(3)
  })

  it('website & breadcrumb', () => {
    expect((websiteSchema(site) as Record<string, any>)['@id']).toBe(`${SITE_URL}/#website`)
    const bc = breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Offers', path: '/offers' },
      { name: 'Signature', path: '/offers/signature' },
    ]) as Record<string, any>
    expect(bc.itemListElement).toHaveLength(3)
    expect(bc.itemListElement[1]).toMatchObject({ position: 2, name: 'Offers', item: `${SITE_URL}/offers` })
  })

  it('FAQ, HowTo and ItemList', () => {
    const faq = faqSchema([{ question: 'Cost?', answer: 'From ₹5.65 Lac.' }]) as Record<string, any>
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe('From ₹5.65 Lac.')
    const how = howToSchema({ name: 'Process', steps: [{ title: 'A', description: 'a' }, { title: 'B', description: 'b' }] }) as Record<string, any>
    expect(how.step).toHaveLength(2)
    expect(how.step[1].position).toBe(2)
    const list = itemListSchema([{ name: 'Craft', url: '/offers/craft' }], 'Offers') as Record<string, any>
    expect(list.numberOfItems).toBe(1)
    expect(list.itemListElement[0].url).toBe(`${SITE_URL}/offers/craft`)
  })

  it('offer / product schemas only emit prices when known', () => {
    const offer = offerSchema({ title: 'Signature', slug: 'signature', tagline: '3BHK', offerPrice: 1140000, originalPrice: 1580000 }) as Record<string, any>
    expect(offer['@type']).toBe('Product')
    expect(offer.offers.price).toBe(1140000)
    expect(offer.offers.priceCurrency).toBe('INR')
    expect(offer.offers.url).toBe(`${SITE_URL}/offers/signature`)

    const priced = productSchema({ name: 'Ivory Arch', startingPrice: 185000 } as never, `${SITE_URL}/products/x`) as Record<string, any>
    expect(priced.offers.price).toBe(185000)
    const unpriced = productSchema({ name: 'Custom', startingPrice: null } as never, `${SITE_URL}/products/y`) as Record<string, any>
    expect(unpriced.offers).toBeUndefined()
  })

  it('service, article, project, gallery and location schemas', () => {
    const svc = serviceSchema({ name: 'CNC Cutting', slug: 'cnc-cutting', tagline: 'Precision' }, 'Nagercoil') as Record<string, any>
    expect(svc['@type']).toBe('Service')
    expect(svc.areaServed).toEqual({ '@type': 'City', name: 'Nagercoil' })
    expect(svc.url).toContain('/services/cnc-cutting')

    const art = articleSchema(
      {
        title: 'Cost guide',
        slug: 'cost',
        excerpt: 'Summary',
        quickAnswer: 'Direct answer.',
        publishedAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-10T00:00:00.000Z',
        author: { name: 'Gracewood Design Team' },
      } as never,
      `${SITE_URL}/blog/cost`,
      site,
    ) as Record<string, any>
    expect(art['@type']).toBe('Article')
    expect(art.abstract).toBe('Direct answer.')
    expect(art.author).toMatchObject({ '@type': 'Person', name: 'Gracewood Design Team' })
    expect(art.publisher['@id']).toBe(`${SITE_URL}/#organization`)

    const proj = projectSchema({ title: 'Home', city: 'Nagercoil', challenge: 'Brief' } as never, `${SITE_URL}/projects/home`) as Record<string, any>
    expect(proj['@type']).toBe('CreativeWork')
    expect(proj.locationCreated.name).toBe('Nagercoil')

    const gallery = gallerySchema(
      [{ images: [{ image: media('https://cdn.example.com/a.png'), caption: 'Kitchen' }, { image: 5 }] }] as never,
      `${SITE_URL}/gallery`,
    ) as Record<string, any>
    expect(gallery['@type']).toBe('ImageGallery')
    expect(gallery.associatedMedia).toHaveLength(1)

    const svcArea = locationSchema({ city: 'Tirunelveli', slug: 'tirunelveli', isServiceArea: true } as never, `${SITE_URL}/locations/tirunelveli`, site) as Record<string, any>
    expect(svcArea['@type']).toBe('Service')
    const showroomLoc = locationSchema({ city: 'Nagercoil', slug: 'nagercoil', isServiceArea: false, phone: '+91 63740 43346' } as never, `${SITE_URL}/locations/nagercoil`, site) as Record<string, any>
    expect(showroomLoc['@type']).toBe('LocalBusiness')

    const lb = localBusinessSchema(
      {
        slug: 'nagercoil',
        name: 'Gracewood Factory & Experience Centre',
        address: '26J, Rajjakamangalam Road',
        phones: ['+91 63740 43346'],
        hours: 'Mon–Sat 9–7',
        location: { city: 'Nagercoil', state: 'Tamil Nadu' },
      } as never,
      site,
    ) as Record<string, any>
    expect(lb['@type']).toBe('LocalBusiness')
    expect(lb.address.addressLocality).toBe('Nagercoil')
    expect(lb.parentOrganization['@id']).toBe(`${SITE_URL}/#organization`)
  })
})
