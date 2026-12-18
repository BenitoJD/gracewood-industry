import type { Metadata } from 'next'
import { mediaAlt, mediaUrl, one, type SiteSettingsView } from './data'
import type { Faq, GalleryAlbum, Location, Media, Post, Product, Project, Service, Showroom } from './types'

export const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export function absoluteUrl(path = '/'): string {
  if (path.startsWith('http')) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function buildMetadata(input: {
  title: string
  description?: string | null
  path: string
  image?: Media | number | null
  noIndex?: boolean | null
  site?: SiteSettingsView
  type?: 'website' | 'article'
}): Metadata {
  const { title, description, path, image, noIndex, type = 'website' } = input
  const desc = description || undefined
  const img = mediaUrl(image)
  return {
    title,
    description: desc,
    alternates: { canonical: absoluteUrl(path) },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description: desc,
      url: absoluteUrl(path),
      siteName: 'Gracewood Industry',
      locale: 'en_IN',
      type,
      images: img ? [{ url: absoluteUrl(img), alt: mediaAlt(image) || title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      images: img ? [absoluteUrl(img)] : undefined,
    },
  }
}

/* ----------------------------- JSON-LD ----------------------------- */

export function organizationSchema(site: SiteSettingsView) {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: site.siteName,
    url: SITE_URL,
    logo: site.logo?.url ? absoluteUrl(site.logo.url) : undefined,
    email: site.email,
    telephone: site.phoneE164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.addressLines[0],
      addressLocality: 'Nagercoil',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    sameAs: [site.instagram, site.facebook, site.youtube, site.linkedin].filter(Boolean),
  }
}

export function websiteSchema(site: SiteSettingsView) {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: site.siteName,
    description: site.description,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en-IN',
  }
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function faqSchema(faqs: Pick<Faq, 'question' | 'answer'>[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export function localBusinessSchema(showroom: Showroom, site: SiteSettingsView) {
  const loc = one(showroom.location)
  return {
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/showrooms/${showroom.slug}#localbusiness`,
    name: showroom.name,
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    url: `${SITE_URL}/showrooms/${showroom.slug}`,
    telephone: showroom.phones?.[0] || site.phoneE164,
    email: showroom.email || site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: showroom.address,
      addressLocality: loc?.city || 'Nagercoil',
      addressRegion: loc?.state || 'Tamil Nadu',
      addressCountry: 'IN',
    },
    geo: showroom.lat && showroom.lng ? { '@type': 'GeoCoordinates', latitude: showroom.lat, longitude: showroom.lng } : undefined,
    image: showroom.coverImage && typeof showroom.coverImage === 'object' ? absoluteUrl(showroom.coverImage.url || '') : undefined,
    openingHours: showroom.hours || site.hours,
  }
}

export function serviceSchema(service: Pick<Service, 'name' | 'slug' | 'tagline'>, city?: string) {
  return {
    '@type': 'Service',
    name: service.name,
    serviceType: service.name,
    description: service.tagline,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: city ? { '@type': 'City', name: city } : { '@type': 'State', name: 'Tamil Nadu' },
    url: city ? `${SITE_URL}/locations/${city}/services/${service.slug}` : `${SITE_URL}/services/${service.slug}`,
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
  return {
    '@type': 'Product',
    name: pkg.title,
    description: pkg.tagline,
    brand: { '@type': 'Brand', name: 'Gracewood Industry' },
    image: pkg.heroImage && typeof pkg.heroImage === 'object' && pkg.heroImage.url ? absoluteUrl(pkg.heroImage.url) : undefined,
    url: `${SITE_URL}/offers/${pkg.slug}`,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: pkg.offerPrice,
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/offers/${pkg.slug}`,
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
  return {
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.description || undefined,
    brand: { '@type': 'Brand', name: 'Gracewood Industry' },
    url,
    offers: product.startingPrice
      ? {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: product.startingPrice,
          availability: 'https://schema.org/InStock',
          url,
        }
      : undefined,
  }
}

export function articleSchema(post: Post, url: string, site: SiteSettingsView) {
  const author = one(post.author)
  return {
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || undefined,
    image: post.heroImage && typeof post.heroImage === 'object' && post.heroImage.url ? absoluteUrl(post.heroImage.url) : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: author ? { '@type': 'Person', name: author.name } : { '@type': 'Organization', name: site.siteName },
    publisher: { '@id': `${SITE_URL}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }
}

export function projectSchema(project: Project, url: string) {
  return {
    '@type': 'CreativeWork',
    name: project.title,
    description: project.challenge || project.outcome || undefined,
    url,
    locationCreated: project.city ? { '@type': 'Place', name: project.city } : undefined,
    image:
      project.heroImage && typeof project.heroImage === 'object' && project.heroImage.url
        ? absoluteUrl(project.heroImage.url)
        : undefined,
  }
}

export function gallerySchema(albums: GalleryAlbum[], url: string) {
  return {
    '@type': 'ImageGallery',
    name: 'Gracewood Industry — Project Gallery',
    url,
    associatedMedia: albums
      .flatMap((a) => a.images || [])
      .map((img) => {
        const m = one(img.image)
        return m?.url ? { '@type': 'ImageObject', contentUrl: absoluteUrl(m.url), description: img.caption || m.alt } : null
      })
      .filter(Boolean)
      .slice(0, 60),
  }
}

export function locationSchema(location: Location, url: string, site: SiteSettingsView) {
  const base = organizationSchema(site)
  return {
    '@type': location.isServiceArea === false ? 'LocalBusiness' : 'Service',
    '@id': `${url}#local`,
    name: location.isServiceArea === false ? site.siteName : `Home Interiors in ${location.city}`,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: location.city },
    url,
    ...(location.isServiceArea === false
      ? {
          telephone: location.phone || base.telephone,
          address: base.address,
          parentOrganization: { '@id': `${SITE_URL}/#organization` },
        }
      : {}),
  }
}
