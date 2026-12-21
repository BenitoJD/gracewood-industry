import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from './cache'
import type {
  Author,
  BlogCategory,
  BlogPost,
  EstimatorSetting,
  Faq,
  GalleryAlbum,
  HomePage,
  Job,
  LeadSetting,
  Location,
  Media,
  Package as PackageDoc,
  Page as PageDoc,
  Product,
  ProductCategory,
  Project,
  Service,
  Showroom,
  Testimonial,
  Video,
} from '@/payload-types'
import { RATE_ITEMS, type RateItem } from './rates'
import { DEFAULT_WHATSAPP_MESSAGE, SITE_FALLBACK } from './site'

/* ------------------------------------------------------------------ */
/* helpers (re-exported from relations.ts so existing imports keep working) */
/* ------------------------------------------------------------------ */

import { many, mediaAlt, mediaUrl, one } from './relations'
export { many, mediaAlt, mediaUrl, one }

async function db() {
  return getPayload({ config })
}

const PUBLISHED = { _status: { equals: 'published' } }

/* ------------------------------------------------------------------ */
/* site settings                                                       */
/* ------------------------------------------------------------------ */

export type SiteSettingsView = {
  siteName: string
  tagline: string
  description: string
  logo: Media | null
  heroImage: Media | null
  phone: string
  phoneE164: string
  whatsappNumber: string
  whatsappMessage: string
  email: string
  addressLines: string[]
  mapsUrl: string
  hours: string
  instagram?: string
  facebook?: string
  youtube?: string
  linkedin?: string
  tickerCities?: string[]
  trustStats: { value: string; label: string; note?: string | null }[]
  analytics: { ga4Id?: string | null; gtmId?: string | null; metaPixelId?: string | null }
  seo: {
    defaultTitle: string
    titleTemplate: string
    defaultDescription: string
    defaultOgImage: Media | null
  }
}

const FALLBACK_STATS = [
  { value: '0.1 mm', label: 'CNC positioning accuracy', note: 'Programmed and checked on our own machines' },
  { value: '4', label: 'Core machine processes', note: 'Cold press · nesting · edge banding · side boring' },
  { value: '5+', label: 'Years of experience', note: 'Based at our Chettikulam, Nagercoil factory' },
  { value: '500+', label: 'Jobs machined', note: 'Kitchens, wardrobes, furniture & components' },
  { value: 'Trade-only', label: 'B2B trade focus', note: 'We machine your parts, never your finished interiors' },
]

export const getSiteSettings = cache(async (): Promise<SiteSettingsView> => {
  const fallback: SiteSettingsView = {
    siteName: SITE_FALLBACK.name,
    tagline: SITE_FALLBACK.tagline,
    description: SITE_FALLBACK.description,
    logo: null,
    heroImage: null,
    phone: SITE_FALLBACK.phoneDisplay,
    phoneE164: SITE_FALLBACK.phoneE164,
    whatsappNumber: SITE_FALLBACK.whatsappNumber,
    whatsappMessage: DEFAULT_WHATSAPP_MESSAGE,
    email: SITE_FALLBACK.email,
    addressLines: [...SITE_FALLBACK.addressLines],
    mapsUrl: SITE_FALLBACK.mapsUrl,
    hours: SITE_FALLBACK.hours,
    instagram: SITE_FALLBACK.instagram,
    tickerCities: ['Chettikulam, Nagercoil', 'Factory & Pickup Point', 'Mon–Sat · 9:00 AM – 7:00 PM', 'Pickup or delivery at actuals'],
    trustStats: FALLBACK_STATS,
    analytics: {},
    seo: {
      defaultTitle: 'Gracewood Industry | CNC Job Work & Panel Processing in Nagercoil',
      titleTemplate: '%s | Gracewood Industry',
      defaultDescription: SITE_FALLBACK.description,
      defaultOgImage: null,
    },
  }

  try {
    const payload = await db()
    const s = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    return {
      siteName: s.brand?.siteName || fallback.siteName,
      tagline: s.brand?.tagline || fallback.tagline,
      description: s.brand?.defaultDescription || fallback.description,
      logo: one(s.brand?.logo) ?? null,
      heroImage: one(s.brand?.heroImage) ?? null,
      phone: s.contact?.primaryPhone || fallback.phone,
      phoneE164: s.contact?.primaryPhoneE164 || fallback.phoneE164,
      whatsappNumber: s.contact?.whatsappNumber || fallback.whatsappNumber,
      whatsappMessage: s.contact?.whatsappMessage || fallback.whatsappMessage,
      email: s.contact?.email || fallback.email,
      addressLines: s.contact?.addressLines?.length ? s.contact.addressLines : fallback.addressLines,
      mapsUrl: s.contact?.mapsUrl || fallback.mapsUrl,
      hours: s.contact?.hours || fallback.hours,
      instagram: s.socials?.instagram || undefined,
      facebook: s.socials?.facebook || undefined,
      youtube: s.socials?.youtube || undefined,
      linkedin: s.socials?.linkedin || undefined,
      tickerCities: s.header?.tickerCities?.length
        ? s.header.tickerCities.map((c) => c.city).filter(Boolean)
        : fallback.tickerCities,
      trustStats: s.trustStats?.length
        ? s.trustStats.map((t) => ({ value: t.value, label: t.label, note: t.note }))
        : fallback.trustStats,
      analytics: {
        ga4Id: s.analytics?.ga4Id,
        gtmId: s.analytics?.gtmId,
        metaPixelId: s.analytics?.metaPixelId,
      },
      seo: {
        defaultTitle: s.seo?.defaultTitle || fallback.seo.defaultTitle,
        titleTemplate: s.seo?.titleTemplate || fallback.seo.titleTemplate,
        defaultDescription: s.seo?.defaultDescription || fallback.seo.defaultDescription,
        defaultOgImage: one(s.seo?.defaultOgImage) ?? null,
      },
    }
  } catch (err) {
    console.error('[data] getSiteSettings failed, using fallback', err)
    return fallback
  }
})

export const getHomePage = cache(async (): Promise<HomePage | null> => {
  try {
    const payload = await db()
    return await payload.findGlobal({ slug: 'home-page', depth: 1 })
  } catch (err) {
    console.error('[data] getHomePage failed, using default layout', err)
    return null
  }
})

export const getLeadSettings = cache(async (): Promise<LeadSetting> => {
  try {
    const payload = await db()
    return await payload.findGlobal({ slug: 'lead-settings', depth: 0 })
  } catch {
    return {
      id: 0,
      notificationEmails: ['info.gracewoodindustry@gmail.com'],
      responseSlaMinutes: 5,
      businessHours: 'Mon–Sat · 9:00 AM – 7:00 PM',
      autoReplyText:
        'Thank you for reaching out to Gracewood Industry. Our production team will review your cut list or drawing and call or WhatsApp you within 5 minutes during business hours.',
      updatedAt: '',
      createdAt: '',
    } as LeadSetting
  }
})

export const getEstimatorSettings = cache(async (): Promise<EstimatorSetting> => {
  const defaults: EstimatorSetting = {
    id: 0,
    bhkOptions: [
      { id: 'b1', label: 'Up to 5 sheets', factor: 5 },
      { id: 'b2', label: '6–10 sheets', factor: 10 },
      { id: 'b3', label: '11–25 sheets', factor: 20 },
      { id: 'b4', label: '25+ sheets', factor: 40 },
    ],
    cityOptions: [
      { id: 'c1', name: 'Nagercoil', factor: 1 },
      { id: 'c2', name: 'Kanyakumari', factor: 1.04 },
      { id: 'c3', name: 'Tirunelveli', factor: 1.06 },
      { id: 'c4', name: 'Thiruvananthapuram', factor: 1.1 },
    ],
    emi: { downPaymentPercent: 20, annualInterestRate: 12, tenureMonths: 36 },
    disclaimer:
      'Indicative estimate for machine work only, based on standard rates and assumed sheet counts. Customer-supplied boards; material supply, GST, packing, delivery and custom setup quoted separately. Final quote confirmed after cut-list review.',
    whatsappTemplate:
      'Hi Gracewood Industry, I built a job-work estimate: {tier} for {bhk} in {city}. Indicative total: {total}. Please confirm the quote.',
    updatedAt: '',
    createdAt: '',
  } as EstimatorSetting
  try {
    const payload = await db()
    const s = await payload.findGlobal({ slug: 'estimator-settings', depth: 0 })
    return {
      ...defaults,
      ...s,
      bhkOptions: s.bhkOptions?.length ? s.bhkOptions : defaults.bhkOptions,
      cityOptions: s.cityOptions?.length ? s.cityOptions : defaults.cityOptions,
      emi: s.emi ?? defaults.emi,
      disclaimer: s.disclaimer || defaults.disclaimer,
      whatsappTemplate: s.whatsappTemplate || defaults.whatsappTemplate,
    }
  } catch {
    return defaults
  }
})

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

export const getPackages = cache(async (): Promise<PackageDoc[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'packages',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      limit: 20,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch (err) {
    console.error('[data] getPackages failed', err)
    return []
  }
})

export const getPackageBySlug = cache(async (slug: string): Promise<PackageDoc | null> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'packages',
      where: { slug: { equals: slug }, isActive: { equals: true } },
      limit: 1,
      pagination: false,
      depth: 1,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

export const getRooms = cache(async (): Promise<ProductCategory[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'product-categories',
      where: { isActive: { equals: true }, parent: { exists: false } },
      sort: 'sortOrder',
      limit: 50,
      pagination: false,
      depth: 1,
    })
    // parent exists:false can be unreliable for unset relationships in some adapters: filter defensively
    const rooms = res.docs.filter((c) => !c.parent)
    return rooms.length ? rooms : res.docs
  } catch (err) {
    console.error('[data] getRooms failed', err)
    return []
  }
})

export const getAllCategories = cache(async (): Promise<ProductCategory[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'product-categories',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      limit: 200,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getRoomBySlug = cache(async (slug: string): Promise<ProductCategory | null> => {
  const cats = await getAllCategories()
  return cats.find((c) => c.slug === slug && !c.parent) ?? null
})

export const getTypeBySlugs = cache(
  async (roomSlug: string, typeSlug: string): Promise<{ room: ProductCategory; type: ProductCategory } | null> => {
    const cats = await getAllCategories()
    const room = cats.find((c) => c.slug === roomSlug && !c.parent)
    if (!room) return null
    const type = cats.find((c) => c.slug === typeSlug && one(c.parent)?.id === room.id)
    if (!type) return null
    return { room, type }
  },
)

export const getTypesForRoom = cache(async (roomId: number): Promise<ProductCategory[]> => {
  const cats = await getAllCategories()
  return cats.filter((c) => one(c.parent)?.id === roomId)
})

export const getProductsByType = cache(async (typeId: number): Promise<Product[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'products',
      where: { isActive: { equals: true }, category: { equals: typeId } },
      sort: 'sortOrder',
      limit: 100,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getProductsByRoom = cache(async (roomId: number, typeIds: number[]): Promise<Product[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'products',
      where: { isActive: { equals: true }, category: { in: typeIds } },
      sort: 'sortOrder',
      limit: 200,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    void roomId
    return []
  }
})

export const getAllProducts = cache(async (): Promise<Product[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'products',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      limit: 500,
      // depth 2: product → category (type) → parent (room), needed to build /products/room/type/model URLs
      pagination: false,
      depth: 2,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getProductBySlugs = cache(
  async (
    roomSlug: string,
    typeSlug: string,
    modelSlug: string,
  ): Promise<{
    room: ProductCategory
    type: ProductCategory
    product: Product
    siblings: Product[]
  } | null> => {
    const pair = await getTypeBySlugs(roomSlug, typeSlug)
    if (!pair) return null
    try {
      const payload = await db()
      const res = await payload.find({
        collection: 'products',
        where: { slug: { equals: modelSlug }, category: { equals: pair.type.id }, isActive: { equals: true } },
        limit: 1,
        pagination: false,
        depth: 2,
      })
      const product = res.docs[0]
      if (!product) return null
      const siblings = (await getProductsByType(pair.type.id)).filter((p) => p.id !== product.id)
      return { ...pair, product, siblings }
    } catch {
      return null
    }
  },
)

export const getFeaturedProducts = cache(async (limit = 8): Promise<Product[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'products',
      where: { isActive: { equals: true }, isFeatured: { equals: true } },
      sort: 'sortOrder',
      limit,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getServices = cache(async (): Promise<Service[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'services',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      limit: 30,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getServiceBySlug = cache(async (slug: string): Promise<Service | null> => {
  const all = await getServices()
  return all.find((s) => s.slug === slug) ?? null
})

/* ------------------------------------------------------------------ */
/* portfolio & content                                                 */
/* ------------------------------------------------------------------ */

export const getProjects = cache(async (): Promise<Project[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'projects',
      where: { isActive: { equals: true } },
      sort: '-handoverDate',
      limit: 100,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'projects',
      where: { slug: { equals: slug }, isActive: { equals: true } },
      limit: 1,
      pagination: false,
      depth: 2,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

export const getGalleryAlbums = cache(async (): Promise<GalleryAlbum[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'gallery-albums',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      limit: 50,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'testimonials',
      where: { isApproved: { equals: true } },
      sort: '-createdAt',
      limit: 100,
      pagination: false,
      depth: 2,
    })
    return res.docs
  } catch {
    return []
  }
})

export const getTestimonialBySlug = cache(async (slug: string): Promise<Testimonial | null> => {
  const all = await getTestimonials()
  return all.find((t) => t.slug === slug) ?? null
})

export const getBlogCategories = cache(async (): Promise<BlogCategory[]> => {
  try {
    const payload = await db()
    const res = await payload.find({ collection: 'blog-categories', sort: 'name', limit: 50, pagination: false, depth: 0 })
    return res.docs
  } catch {
    return []
  }
})

/** Keep only the media fields cards/banners need, so listing payloads stay small. */
function slimCardMedia(media: BlogPost['heroImage']): BlogPost['heroImage'] {
  const m = one(media)
  if (!m) return media ?? null
  return {
    id: m.id,
    url: m.url,
    alt: m.alt,
    width: m.width,
    height: m.height,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  } as Media
}

const BLOG_CARD_SELECT = {
  title: true,
  slug: true,
  excerpt: true,
  heroImage: true,
  publishedAt: true,
  updatedAt: true,
  isFeatured: true,
  category: true,
  author: true,
  readTimeMinutes: true,
} as const

const BLOG_SITEMAP_SELECT = { slug: true, publishedAt: true, updatedAt: true } as const

export const getBlogPosts = cache(
  async (opts?: {
    limit?: number
    page?: number
    category?: string
    /** card: listing fields only (no Lexical body); sitemap: slug + dates only. */
    mode?: 'full' | 'card' | 'sitemap'
  }): Promise<{
    docs: BlogPost[]
    totalDocs: number
    totalPages: number
    page: number
  }> => {
    const { limit = 9, page = 1, category, mode = 'full' } = opts ?? {}
    try {
      const payload = await db()
      const where: Record<string, unknown> = { ...PUBLISHED }
      if (category) {
        const cats = await getBlogCategories()
        const cat = cats.find((c) => c.slug === category)
        if (cat) where.category = { equals: cat.id }
      }
      const res = await payload.find({
        collection: 'blog-posts',
        where: where as never,
        sort: '-publishedAt',
        limit,
        page,
        depth: mode === 'sitemap' ? 0 : 2,
        ...(mode === 'card'
          ? { select: BLOG_CARD_SELECT }
          : mode === 'sitemap'
            ? { select: BLOG_SITEMAP_SELECT }
            : {}),
      })
      const docs =
        mode === 'card'
          ? (res.docs as unknown as BlogPost[]).map((post) => ({ ...post, heroImage: slimCardMedia(post.heroImage) }))
          : (res.docs as unknown as BlogPost[])
      return { docs, totalDocs: res.totalDocs, totalPages: res.totalPages, page: res.page ?? page }
    } catch {
      return { docs: [], totalDocs: 0, totalPages: 0, page }
    }
  },
)

export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'blog-posts',
      where: { slug: { equals: slug }, ...PUBLISHED },
      limit: 1,
      pagination: false,
      depth: 2,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

export const getAuthorBySlug = cache(async (slug: string): Promise<Author | null> => {
  try {
    const payload = await db()
    const res = await payload.find({ collection: 'authors', where: { slug: { equals: slug } }, limit: 1, pagination: false, depth: 1 })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

export const getFAQs = cache(async (category?: string): Promise<Faq[]> => {
  try {
    const payload = await db()
    const where: Record<string, unknown> = { isActive: { equals: true } }
    if (category) where.category = { equals: category }
    const res = await payload.find({ collection: 'faqs', where: where as never, sort: 'sortOrder', limit: 100, pagination: false, depth: 0 })
    return res.docs
  } catch {
    return []
  }
})

export const getPageBySlug = cache(async (slug: string): Promise<PageDoc | null> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug }, isActive: { equals: true }, ...PUBLISHED },
      limit: 1,
      pagination: false,
      depth: 2,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

/* ------------------------------------------------------------------ */
/* locations & careers                                                 */
/* ------------------------------------------------------------------ */

export const getLocations = cache(async (): Promise<Location[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'locations',
      where: { isActive: { equals: true }, isServiceArea: { not_equals: true } },
      sort: 'sortOrder',
      limit: 100,
      pagination: false,
      depth: 1,
    })
    // Gracewood operates one physical factory & pickup point in Nagercoil; service areas are coverage only.
    return res.docs.filter((l) => l.isServiceArea !== true)
  } catch {
    return []
  }
})

export const getLocationBySlug = cache(async (slug: string): Promise<Location | null> => {
  const all = await getLocations()
  return all.find((l) => l.slug === slug) ?? null
})

export const getShowrooms = cache(async (locationId?: number): Promise<Showroom[]> => {
  try {
    const payload = await db()
    const where: Record<string, unknown> = { isActive: { equals: true } }
    if (locationId) where.location = { equals: locationId }
    const res = await payload.find({ collection: 'showrooms', where: where as never, sort: 'sortOrder', limit: 50, pagination: false, depth: 2 })
    return res.docs
  } catch {
    return []
  }
})

export const getShowroomBySlug = cache(async (slug: string): Promise<Showroom | null> => {
  try {
    const payload = await db()
    const res = await payload.find({ collection: 'showrooms', where: { slug: { equals: slug }, isActive: { equals: true } }, limit: 1, pagination: false, depth: 2 })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

export const getJobs = cache(async (): Promise<Job[]> => {
  try {
    const payload = await db()
    const res = await payload.find({ collection: 'jobs', where: { isActive: { equals: true } }, sort: '-postedAt', limit: 100, pagination: false, depth: 0 })
    return res.docs
  } catch {
    return []
  }
})

export const getJobBySlug = cache(async (slug: string): Promise<Job | null> => {
  try {
    const payload = await db()
    const res = await payload.find({ collection: 'jobs', where: { slug: { equals: slug }, isActive: { equals: true } }, limit: 1, pagination: false, depth: 0 })
    return res.docs[0] ?? null
  } catch {
    return null
  }
})

export const getVideos = cache(async (): Promise<Video[]> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'videos',
      where: { isActive: { equals: true } },
      sort: 'sortOrder',
      limit: 100,
      pagination: false,
      depth: 1,
    })
    return res.docs
  } catch {
    return []
  }
})

export type SearchResults = {
  query: string
  total: number
  rates: RateItem[]
  products: Product[]
  projects: Project[]
  posts: BlogPost[]
  services: Service[]
  locations: Location[]
  pages: PageDoc[]
}

/** Lightweight site-wide search across the main content collections (title-level LIKE match). */
export async function searchSite(query: string): Promise<SearchResults> {
  const q = query.trim().slice(0, 80)
  const empty: SearchResults = { query: q, total: 0, rates: [], products: [], projects: [], posts: [], services: [], locations: [], pages: [] }
  if (q.length < 2) return empty
  try {
    const payload = await db()
    const like = { like: q }
    const lower = q.toLowerCase()
    const rates = RATE_ITEMS.filter((item) =>
      `${item.label} ${item.category.replace(/-/g, ' ')} ${item.note}`.toLowerCase().includes(lower),
    )
    const [products, projects, posts, services, locations, pages] = await Promise.all([
      payload.find({ collection: 'products', where: { isActive: { equals: true }, or: [{ name: like }, { shortDescription: like }] }, limit: 8, depth: 2 }),
      // Note: `style` is a Postgres enum column: ILIKE is not supported on enums, so only text columns are matched.
      payload.find({ collection: 'projects', where: { isActive: { equals: true }, or: [{ title: like }, { city: like }, { challenge: like }, { outcome: like }] }, limit: 6, depth: 1 }),
      payload.find({ collection: 'blog-posts', where: { _status: { equals: 'published' }, or: [{ title: like }, { excerpt: like }, { quickAnswer: like }] }, limit: 6, depth: 1 }),
      payload.find({ collection: 'services', where: { isActive: { equals: true }, or: [{ name: like }, { tagline: like }] }, limit: 6, depth: 0 }),
      payload.find({ collection: 'locations', where: { isActive: { equals: true }, isServiceArea: { not_equals: true }, or: [{ city: like }, { tagline: like }] }, limit: 6, depth: 0 }),
      payload.find({ collection: 'pages', where: { isActive: { equals: true }, _status: { equals: 'published' }, or: [{ title: like }, { heroSubheading: like }] }, limit: 5, depth: 0 }),
    ])
    const results: SearchResults = {
      query: q,
      total: rates.length + products.totalDocs + projects.totalDocs + posts.totalDocs + services.totalDocs + locations.docs.filter((l) => l.isServiceArea !== true).length + pages.totalDocs,
      rates,
      products: products.docs,
      projects: projects.docs,
      posts: posts.docs,
      services: services.docs,
      locations: locations.docs.filter((l) => l.isServiceArea !== true),
      pages: pages.docs,
    }
    return results
  } catch (err) {
    console.error('[data] searchSite failed', err)
    return empty
  }
}

export const getRedirectFor = cache(async (from: string): Promise<{ to: string; type: string } | null> => {
  try {
    const payload = await db()
    const res = await payload.find({
      collection: 'redirects',
      where: { from: { equals: from }, isActive: { equals: true } },
      limit: 1,
      pagination: false,
      depth: 0,
    })
    const r = res.docs[0]
    return r ? { to: r.to, type: r.type || '301' } : null
  } catch {
    return null
  }
})
