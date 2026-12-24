import type { Metadata } from 'next'
import { LOCALE_META, localizePath, type Locale } from '@/i18n/config'
import { mediaAlt, mediaOgUrl, mediaUrl, one } from './relations'
import type { SiteSettingsView } from './data'
import type { Faq, GalleryAlbum, Location, Media, Post, Product, Project, Service, Showroom } from './types'

export const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
export const DEFAULT_OG_IMAGE = '/og/gracewood-og.jpg'
export const SITE_LOGO = '/logo/gracewood-logo.png'
export const SHOWROOM_FALLBACK_IMAGE = '/cnc/workshop-panorama.jpg'

/** Delivery and pickup coverage only. Gracewood operates one factory in Chettikulam, Nagercoil. */
export const SERVICE_AREA_CITIES = [
  { '@type': 'City', name: 'Nagercoil' },
  { '@type': 'City', name: 'Kanyakumari' },
  { '@type': 'City', name: 'Tirunelveli' },
]

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path
  if (!path || path === '/') return SITE_URL
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Machine-readable alternates advertised on every page: RSS feed + llms.txt for AI/retrieval crawlers. */
export function alternateTypes() {
  return {
    'application/rss+xml': [
      {
        url: absoluteUrl('/feed.xml'),
        title: 'Gracewood Industry: Trade Guides & Job-Work Notes',
      },
    ],
    'text/plain': [
      {
        url: absoluteUrl('/llms.txt'),
        title: 'Gracewood Industry LLM context (llms.txt)',
      },
    ],
  }
}

export type BuildMetadataInput = {
  title: string
  description?: string | null
  path: string
  image?: Media | number | null
  noIndex?: boolean | null
  site?: SiteSettingsView
  type?: 'website' | 'article'
  locale?: Locale
  article?: {
    publishedTime?: string | null
    modifiedTime?: string | null
    authors?: (string | null | undefined)[]
    section?: string | null
  }
}

const OG_LOCALE: Record<Locale, string> = { en: 'en_IN', ta: 'ta_IN', hi: 'hi_IN' }

export function buildMetadata(input: BuildMetadataInput): Metadata {
  const { title, description, path, image, noIndex, type = 'website', article, locale = 'en' } = input
  const desc = description || undefined
  const media = one<Media>(image)
  const img = mediaOgUrl(image) || DEFAULT_OG_IMAGE
  const width = media?.sizes?.og?.url ? media.sizes.og.width || 1200 : media?.width || 1200
  const height = media?.sizes?.og?.url ? media.sizes.og.height || 630 : media?.height || 630
  const canonical = absoluteUrl(localizePath(path, locale))
  const enUrl = absoluteUrl(localizePath(path, 'en'))
  const taUrl = absoluteUrl(localizePath(path, 'ta'))
  const hiUrl = absoluteUrl(localizePath(path, 'hi'))
  const alternateLocale = (['en', 'ta', 'hi'] as Locale[])
    .filter((code) => code !== locale)
    .map((code) => OG_LOCALE[code])
  const articleAuthors = article?.authors?.filter((name): name is string => Boolean(name))
  return {
    title,
    description: desc,
    alternates: {
      canonical,
      types: alternateTypes(),
      languages: {
        'en-IN': enUrl,
        'ta-IN': taUrl,
        'hi-IN': hiUrl,
        'x-default': enUrl,
      },
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description: desc,
      url: canonical,
      siteName: 'Gracewood Industry',
      locale: OG_LOCALE[locale],
      alternateLocale,
      type,
      images: [{ url: absoluteUrl(img), width, height, alt: mediaAlt(image) || title }],
      ...(type === 'article' && article
        ? {
            publishedTime: article.publishedTime || undefined,
            modifiedTime: article.modifiedTime || undefined,
            authors: articleAuthors?.length ? articleAuthors : undefined,
            section: article.section || undefined,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      images: [absoluteUrl(img)],
    },
  }
}

/* ----------------------------- schema helpers ----------------------------- */

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
const DAY_NAMES: Record<(typeof DAY_KEYS)[number], string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

function dayKey(value: string): (typeof DAY_KEYS)[number] | null {
  const key = value.trim().toLowerCase().slice(0, 3) as (typeof DAY_KEYS)[number]
  return DAY_KEYS.includes(key) ? key : null
}

function daysFromText(value: string): string[] {
  const days: string[] = []
  for (const part of value.split(/\s*(?:,|&|\band\b)\s*/i)) {
    const token = part.trim()
    if (!token) continue
    const range = token.match(/^([A-Za-z]{3,9})\s*(?:\u2013|-|to)\s*([A-Za-z]{3,9})$/i)
    if (range) {
      const from = dayKey(range[1])
      const to = dayKey(range[2])
      if (from && to) {
        const start = DAY_KEYS.indexOf(from)
        const end = DAY_KEYS.indexOf(to)
        const finalEnd = end >= start ? end : end + 7
        for (let i = start; i <= finalEnd; i++) days.push(DAY_NAMES[DAY_KEYS[i % 7]])
        continue
      }
    }
    const single = dayKey(token)
    if (single) days.push(DAY_NAMES[single])
  }
  return Array.from(new Set(days))
}

function to24Hour(value: string): string | null {
  const match = value.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i)
  if (!match) return null
  let hour = Number(match[1])
  const minute = Number(match[2] || 0)
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || hour > 23 || minute > 59) return null
  const meridiem = match[3]?.toLowerCase()
  if (meridiem === 'pm' && hour < 12) hour += 12
  if (meridiem === 'am' && hour === 12) hour = 0
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/**
 * Turns human opening-hours strings such as
 * "Mon-Sat: 9:00 AM - 7:00 PM · Sunday: By appointment" into schema.org OpeningHoursSpecification entries.
 * Appointment-only or closed days without a time range are intentionally omitted.
 */
export function parseOpeningHours(hours?: string | null) {
  if (!hours) return []
  const specs: { '@type': 'OpeningHoursSpecification'; dayOfWeek: string[]; opens: string; closes: string }[] = []
  for (const segment of hours.split(/[\n·|]/)) {
    const text = segment.trim()
    if (!text) continue
    const separator = text.indexOf(':')
    if (separator < 1) continue
    const days = daysFromText(text.slice(0, separator))
    const timeText = text.slice(separator + 1).trim()
    if (!days.length) continue
    const range = timeText.match(/^(.+?)\s*(?:\u2013|-|\bto\b)\s*(.+)$/i)
    if (!range) continue
    const opens = to24Hour(range[1])
    const closes = to24Hour(range[2])
    if (!opens || !closes) continue
    specs.push({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days,
      opens,
      closes,
    })
  }
  return specs
}

function stripSuffix(value: string, suffix?: string | null): string {
  if (!suffix) return value
  const pattern = new RegExp(`\\s*,?\\s*${suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i')
  return value.replace(pattern, '').trim()
}

function postalAddress(fullAddress: string, locality: string, region: string) {
  const parts = fullAddress
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  const localityIndex = parts.findIndex((part) => part.toLowerCase() === locality.toLowerCase())
  const regionIndex = parts.findIndex((part) => part.toLowerCase() === region.toLowerCase())
  const cutIndexes = [localityIndex, regionIndex].filter((index) => index >= 0)
  const streetParts = parts.slice(0, cutIndexes.length ? Math.min(...cutIndexes) : parts.length)
  const streetAddress = streetParts.join(', ') || stripSuffix(stripSuffix(fullAddress, locality), region)
  return {
    '@type': 'PostalAddress',
    streetAddress,
    addressLocality: locality,
    addressRegion: region,
    addressCountry: 'IN',
  }
}

function sitePostalAddress(site: SiteSettingsView) {
  return postalAddress(site.addressLines.join(', '), 'Nagercoil', 'Tamil Nadu')
}

function organizationLogo(site: SiteSettingsView) {
  const cmsLogo = mediaUrl(site.logo)
  return absoluteUrl(cmsLogo || SITE_LOGO)
}

/* ----------------------------- JSON-LD ----------------------------- */

export function organizationSchema(site: SiteSettingsView) {
  const hoursAvailable = parseOpeningHours(site.hours)
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: site.siteName,
    alternateName: 'Gracewood',
    slogan: site.tagline,
    description: site.description,
    url: SITE_URL,
    logo: organizationLogo(site),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    email: site.email,
    telephone: site.phoneE164,
    address: sitePostalAddress(site),
    areaServed: SERVICE_AREA_CITIES,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phoneE164,
      contactType: 'sales',
      email: site.email,
      url: absoluteUrl('/contact'),
      availableLanguage: ['English', 'Tamil', 'Hindi'],
      areaServed: SERVICE_AREA_CITIES,
      ...(hoursAvailable.length ? { hoursAvailable } : {}),
    },
    knowsAbout: [
      'CNC job work',
      'CNC cutting and nesting',
      'Cold press lamination',
      'Edge banding',
      'Side boring',
      'CNC panel processing',
      'Trade-only panel machining',
      'CNC nesting for kitchens and wardrobes',
      'Cut-list review and DXF machining',
      'Quality control and labelled packing',
    ],
    sameAs: [site.instagram, site.facebook, site.youtube, site.linkedin].filter((url): url is string => Boolean(url)),
  }
}

export function howToSchema(input: {
  name: string
  description?: string
  url?: string
  steps: { title: string; description: string }[]
}) {
  const canonical = input.url ? absoluteUrl(input.url) : null
  return {
    '@type': 'HowTo',
    ...(canonical ? { '@id': `${canonical}#howto`, url: canonical } : {}),
    name: input.name,
    description: input.description,
    step: input.steps
      .filter((step) => step.title && step.description)
      .map((step, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: step.title,
        text: step.description,
      })),
  }
}

export function itemListSchema(items: { name: string; url: string; description?: string | null }[], name?: string) {
  const validItems = items.filter((item) => item.name && item.url)
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: validItems.length,
    itemListElement: validItems.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.url),
      ...(item.description ? { description: item.description } : {}),
    })),
  }
}

export function websiteSchema(site: SiteSettingsView, locale: Locale = 'en') {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: site.siteName,
    description: site.description,
    publisher: { '@id': `${SITE_URL}/#organization` },
    copyrightHolder: { '@id': `${SITE_URL}/#organization` },
    inLanguage: LOCALE_META[locale].htmlLang,
  }
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  const validItems = items.filter((item) => item.name && item.path)
  return {
    '@type': 'BreadcrumbList',
    itemListElement: validItems.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function faqSchema(faqs: Pick<Faq, 'question' | 'answer'>[]) {
  const seen = new Set<string>()
  const entries = faqs
    .map((faq) => ({
      question: String(faq.question || '').trim(),
      answer: String(faq.answer || '').trim(),
    }))
    .filter((faq) => {
      if (!faq.question || !faq.answer) return false
      const key = faq.question.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  return {
    '@type': 'FAQPage',
    mainEntity: entries.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  }
}

export function localBusinessSchema(showroom: Showroom, site: SiteSettingsView) {
  const loc = one(showroom.location)
  const locality = loc?.city || 'Nagercoil'
  const region = loc?.state || 'Tamil Nadu'
  const canonical = absoluteUrl(`/showrooms/${showroom.slug}`)
  const cover = mediaUrl(showroom.coverImage)
  const openingHours = parseOpeningHours(showroom.hours || site.hours)
  const lat = typeof showroom.lat === 'number' && Number.isFinite(showroom.lat) ? showroom.lat : null
  const lng = typeof showroom.lng === 'number' && Number.isFinite(showroom.lng) ? showroom.lng : null
  return {
    '@type': 'LocalBusiness',
    '@id': `${canonical}#localbusiness`,
    name: showroom.name,
    description:
      'Trade-only CNC job-work factory and pickup point in Chettikulam, Nagercoil. Pickup at Chettikulam; delivery or Porter arranged at actuals.',
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    url: canonical,
    logo: organizationLogo(site),
    image: absoluteUrl(cover || SHOWROOM_FALLBACK_IMAGE),
    telephone: showroom.phones?.[0] || site.phoneE164,
    email: showroom.email || site.email,
    address: postalAddress(showroom.address, locality, region),
    ...(lat !== null && lng !== null ? { geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } } : {}),
    hasMap: showroom.mapsUrl || site.mapsUrl || undefined,
    priceRange: '₹₹',
    areaServed: SERVICE_AREA_CITIES,
    ...(openingHours.length ? { openingHoursSpecification: openingHours } : {}),
  }
}

export function serviceSchema(service: Pick<Service, 'name' | 'slug' | 'tagline'>, city?: string) {
  const canonical = absoluteUrl(`/services/${service.slug}`)
  return {
    '@type': 'Service',
    '@id': `${canonical}#service`,
    name: service.name,
    serviceType: service.name,
    description: service.tagline,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: city ? { '@type': 'City', name: city } : SERVICE_AREA_CITIES,
    url: canonical,
  }
}

export function offerSchema(pkg: {
  title: string
  slug: string
  tagline: string
  offerPrice: number
  originalPrice: number
  heroImage?: Media | number | null
}) {
  const canonical = absoluteUrl(`/offers/${pkg.slug}`)
  const image = mediaUrl(pkg.heroImage)
  return {
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name: pkg.title,
    description: pkg.tagline,
    category: 'CNC job-work package',
    brand: { '@type': 'Brand', name: 'Gracewood Industry' },
    image: image ? absoluteUrl(image) : undefined,
    url: canonical,
    offers: {
      '@type': 'Offer',
      '@id': `${canonical}#offer`,
      priceCurrency: 'INR',
      price: pkg.offerPrice,
      availability: 'https://schema.org/InStock',
      url: canonical,
      seller: { '@id': `${SITE_URL}/#organization` },
      priceSpecification: {
        '@type': 'PriceSpecification',
        price: pkg.offerPrice,
        priceCurrency: 'INR',
        valueAddedTaxIncluded: false,
      },
    },
  }
}

export function productSchema(product: Product, url: string) {
  const canonical = absoluteUrl(url)
  const type = one(product.category)
  const firstImage = (product.gallery || []).map((item) => mediaUrl(item)).find((value): value is string => Boolean(value))
  const specs = (product.specs || [])
    .filter((spec) => spec.label && spec.value)
    .map((spec) => ({ '@type': 'PropertyValue', name: spec.label, value: spec.value }))
  return {
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.description || undefined,
    brand: { '@type': 'Brand', name: 'Gracewood Industry' },
    ...(type?.name ? { category: type.name } : {}),
    ...(product.materials?.length ? { material: product.materials.join(', ') } : {}),
    ...(specs.length ? { additionalProperty: specs } : {}),
    ...(firstImage ? { image: absoluteUrl(firstImage) } : {}),
    url: canonical,
    ...(product.startingPrice
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: product.startingPrice,
            availability: 'https://schema.org/InStock',
            url: canonical,
            seller: { '@id': `${SITE_URL}/#organization` },
          },
        }
      : {}),
  }
}

export function articleSchema(post: Post, url: string, site: SiteSettingsView, locale: Locale = 'en') {
  const author = one(post.author)
  const category = one(post.category)
  const canonical = absoluteUrl(url)
  const image = mediaUrl(post.heroImage)
  return {
    '@type': 'Article',
    '@id': `${canonical}#article`,
    headline: post.title,
    description: post.excerpt || undefined,
    abstract: post.quickAnswer || undefined,
    image: image ? absoluteUrl(image) : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: author
      ? {
          '@type': 'Person',
          name: author.name,
          ...(author.role ? { jobTitle: author.role } : {}),
          worksFor: { '@id': `${SITE_URL}/#organization` },
        }
      : { '@type': 'Organization', name: site.siteName, url: SITE_URL },
    publisher: { '@id': `${SITE_URL}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    url: canonical,
    ...(category?.name ? { articleSection: category.name } : {}),
    isPartOf: { '@id': `${SITE_URL}/#website` },
    inLanguage: LOCALE_META[locale].htmlLang,
    isAccessibleForFree: true,
  }
}

export function projectSchema(project: Project, url: string) {
  const canonical = absoluteUrl(url)
  const image = mediaUrl(project.heroImage)
  return {
    '@type': 'CreativeWork',
    name: project.title,
    description: project.challenge || project.outcome || undefined,
    url: canonical,
    creator: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    ...(project.city ? { locationCreated: { '@type': 'Place', name: project.city } } : {}),
    ...(image ? { image: absoluteUrl(image) } : {}),
    ...(project.startDate ? { dateCreated: project.startDate } : {}),
    ...(project.handoverDate ? { datePublished: project.handoverDate } : {}),
    ...(project.scope?.length ? { keywords: project.scope.join(', ') } : {}),
    ...(project.materials?.length ? { material: project.materials.join(', ') } : {}),
  }
}

export function gallerySchema(albums: GalleryAlbum[], url: string) {
  const canonical = absoluteUrl(url)
  const media = albums
    .flatMap((album) => album.images || [])
    .map((img) => {
      const item = one(img.image)
      const src = mediaUrl(img.image)
      return src
        ? {
            '@type': 'ImageObject',
            contentUrl: absoluteUrl(src),
            description: img.caption || item?.alt || undefined,
          }
        : null
    })
    .filter((value): value is { '@type': 'ImageObject'; contentUrl: string; description: string | undefined } =>
      Boolean(value),
    )
    .slice(0, 60)
  return {
    '@type': 'ImageGallery',
    '@id': `${canonical}#gallery`,
    name: 'Gracewood Industry: Machined Components Gallery',
    url: canonical,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    associatedMedia: media,
  }
}

export function locationSchema(location: Location, url: string, site: SiteSettingsView) {
  const canonical = absoluteUrl(url)
  if (location.isServiceArea !== false) {
    return {
      '@type': 'Service',
      '@id': `${SITE_URL}/locations#service-area-${location.slug}`,
      name: `CNC Job Work Service Area: ${location.city}`,
      serviceType: 'CNC job work and panel processing',
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: { '@type': 'City', name: location.city },
      url: `${SITE_URL}/locations#service-areas`,
    }
  }
  const base = organizationSchema(site)
  const openingHours = parseOpeningHours(site.hours)
  return {
    '@type': 'LocalBusiness',
    '@id': `${canonical}#localbusiness`,
    name: site.siteName,
    url: canonical,
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    telephone: location.phone || base.telephone,
    email: site.email,
    address: base.address,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    areaServed: { '@type': 'City', name: location.city },
    ...(openingHours.length ? { openingHoursSpecification: openingHours } : {}),
  }
}
