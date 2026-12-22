import type { MetadataRoute } from 'next'
import {
  getAllCategories,
  getAllProducts,
  getBlogCategories,
  getBlogPosts,
  getJobs,
  getProjects,
  getRooms,
  getServices,
  getShowrooms,
  getTestimonials,
  one,
} from '@/lib/data'
import { LOCALES, localizePath } from '@/i18n/config'
import { SITE_URL, absoluteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type DateInput = string | Date | null | undefined

function validDate(value?: DateInput): Date | undefined {
  if (!value) return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function latest(...values: DateInput[]): Date | undefined {
  const times = values
    .map(validDate)
    .filter((date): date is Date => Boolean(date))
    .map((date) => date.getTime())
  return times.length ? new Date(Math.max(...times)) : undefined
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [rooms, allCats, products, services, projects, posts, categories, showrooms, jobs, testimonials] = await Promise.all([
    getRooms(),
    getAllCategories(),
    getAllProducts(),
    getServices(),
    getProjects(),
    getBlogPosts({ limit: 500, page: 1, mode: 'sitemap' }),
    getBlogCategories(),
    getShowrooms(),
    getJobs(),
    getTestimonials(),
  ])

  const entries: MetadataRoute.Sitemap = []

  const add = (
    path: string,
    opts?: { lastmod?: DateInput; priority?: number; changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency'] },
  ) => {
    const lastModified = validDate(opts?.lastmod)
    const enUrl = absoluteUrl(localizePath(path, 'en'))
    const taUrl = absoluteUrl(localizePath(path, 'ta'))
    const hiUrl = absoluteUrl(localizePath(path, 'hi'))
    const languages = {
      'en-IN': enUrl,
      'ta-IN': taUrl,
      'hi-IN': hiUrl,
      'x-default': enUrl,
    }
    for (const locale of LOCALES) {
      const localizedPath = localizePath(path, locale)
      const url = localizedPath === '/' ? SITE_URL : `${SITE_URL}${localizedPath}`
      const entry: MetadataRoute.Sitemap[number] = {
        url,
        alternates: { languages },
        changeFrequency: opts?.changeFrequency ?? 'weekly',
        priority: opts?.priority ?? 0.6,
      }
      if (lastModified) entry.lastModified = lastModified
      entries.push(entry)
    }
  }

  const productsUpdated = latest(
    ...rooms.map((room) => room.updatedAt),
    ...allCats.map((category) => category.updatedAt),
    ...products.map((product) => product.updatedAt),
  )
  const postsUpdated = latest(...posts.docs.map((post) => post.updatedAt || post.publishedAt))
  const projectsUpdated = latest(...projects.map((project) => project.updatedAt))
  const servicesUpdated = latest(...services.map((service) => service.updatedAt))
  const showroomsUpdated = latest(...showrooms.map((showroom) => showroom.updatedAt))
  const testimonialsUpdated = latest(...testimonials.map((testimonial) => testimonial.updatedAt))
  const jobsUpdated = latest(...jobs.map((job) => job.updatedAt || job.postedAt))
  const siteUpdated = latest(
    productsUpdated,
    postsUpdated,
    projectsUpdated,
    servicesUpdated,
    showroomsUpdated,
    jobsUpdated,
    testimonialsUpdated,
  )

  // Static pages. Hubs inherit the latest CMS update where a relevant collection exists.
  add('/', { lastmod: siteUpdated, priority: 1.0, changeFrequency: 'daily' })
  add('/offers', { lastmod: siteUpdated, priority: 0.9 })
  add('/estimate', { lastmod: siteUpdated, priority: 0.9 })
  add('/products', { lastmod: productsUpdated, priority: 0.8 })
  add('/projects', { lastmod: projectsUpdated, priority: 0.7 })
  add('/gallery', { priority: 0.6 })
  add('/testimonials', { lastmod: testimonialsUpdated, priority: 0.6 })
  add('/blog', { lastmod: postsUpdated, priority: 0.8 })
  add('/locations', { lastmod: showroomsUpdated, priority: 0.7 })
  add('/services', { lastmod: servicesUpdated, priority: 0.7 })
  add('/about', { priority: 0.6 })
  add('/factory', { priority: 0.6 })
  add('/contact', { priority: 0.8 })
  add('/faq', { priority: 0.6 })
  add('/careers', { lastmod: jobsUpdated, priority: 0.5 })
  add('/style-quiz', { lastmod: projectsUpdated, priority: 0.7 })
  add('/design-and-build', { priority: 0.7 })
  add('/videos', { priority: 0.6 })
  add('/referrals', { priority: 0.4 })

  // Catalog
  services.forEach((s) => add(`/services/${s.slug}`, { lastmod: s.updatedAt, priority: 0.6 }))

  // Products
  const catById = new Map(allCats.map((c) => [c.id, c]))
  const typesWithProducts = new Set(
    products.map((p) => one(p.category)?.id).filter((id): id is number => typeof id === 'number'),
  )
  rooms.forEach((room) => {
    add(`/products/${room.slug}`, { lastmod: room.updatedAt, priority: 0.8 })
    allCats
      .filter((c) => one(c.parent)?.id === room.id && typesWithProducts.has(c.id))
      .forEach((type) => add(`/products/${room.slug}/${type.slug}`, { lastmod: type.updatedAt, priority: 0.7 }))
  })
  products.forEach((p) => {
    const type = one(p.category)
    if (!type) return
    const parent = one(type.parent)
    const room = parent ? catById.get(parent.id) : null
    if (!room) return
    add(`/products/${room.slug}/${type.slug}/${p.slug}`, { lastmod: p.updatedAt, priority: 0.6 })
  })

  // Portfolio and content
  projects.forEach((p) => add(`/projects/${p.slug}`, { lastmod: p.updatedAt, priority: 0.7 }))
  posts.docs.forEach((p) => add(`/blog/${p.slug}`, { lastmod: p.updatedAt || p.publishedAt, priority: 0.7 }))
  categories.forEach((c) => add(`/blog/category/${c.slug}`, { lastmod: c.updatedAt, priority: 0.5 }))
  for (let i = 2; i <= posts.totalPages; i++) add(`/blog/page/${i}`, { priority: 0.4 })

  // Client stories (detail pages)
  testimonials.forEach((t) => add(`/testimonials/${t.slug}`, { lastmod: t.updatedAt, priority: 0.5 }))

  // Single Nagercoil factory and pickup point (the /locations hub is listed above).
  showrooms.forEach((s) => add(`/showrooms/${s.slug}`, { lastmod: s.updatedAt, priority: 0.8 }))

  // Careers and legal
  jobs.forEach((j) => add(`/careers/${j.slug}`, { lastmod: j.updatedAt || j.postedAt, priority: 0.5 }))
  add('/privacy-policy', { priority: 0.2, changeFrequency: 'yearly' })
  add('/terms', { priority: 0.2, changeFrequency: 'yearly' })
  add('/sitemap', { priority: 0.3 })

  // De-dupe by URL while preserving order.
  const seen = new Set<string>()
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
