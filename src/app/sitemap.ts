import type { MetadataRoute } from 'next'
import {
  getAllCategories,
  getAllProducts,
  getBlogCategories,
  getBlogPosts,
  getJobs,
  getLocations,
  getPackages,
  getProjects,
  getRooms,
  getServices,
  getShowrooms,
  getTestimonials,
  one,
} from '@/lib/data'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [packages, rooms, allCats, products, services, projects, posts, categories, locations, showrooms, jobs, testimonials] = await Promise.all([
    getPackages(),
    getRooms(),
    getAllCategories(),
    getAllProducts(),
    getServices(),
    getProjects(),
    getBlogPosts({ limit: 500, page: 1 }),
    getBlogCategories(),
    getLocations(),
    getShowrooms(),
    getJobs(),
    getTestimonials(),
  ])

  const now = new Date()
  const entries: MetadataRoute.Sitemap = []

  const add = (
    path: string,
    opts?: { lastmod?: string | Date | null; priority?: number; changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency'] },
  ) => {
    entries.push({
      url: `${SITE_URL}${path}`,
      lastModified: opts?.lastmod ? new Date(opts.lastmod) : now,
      changeFrequency: opts?.changeFrequency ?? 'weekly',
      priority: opts?.priority ?? 0.6,
    })
  }

  // Static pages
  add('/', { priority: 1.0, changeFrequency: 'daily' })
  add('/offers', { priority: 0.9 })
  add('/estimate', { priority: 0.9 })
  add('/products', { priority: 0.8 })
  add('/projects', { priority: 0.7 })
  add('/gallery', { priority: 0.6 })
  add('/testimonials', { priority: 0.6 })
  add('/blog', { priority: 0.8 })
  add('/locations', { priority: 0.7 })
  add('/services', { priority: 0.7 })
  add('/about', { priority: 0.6 })
  add('/factory', { priority: 0.6 })
  add('/contact', { priority: 0.8 })
  add('/faq', { priority: 0.6 })
  add('/careers', { priority: 0.5 })
  add('/style-quiz', { priority: 0.7 })
  add('/design-and-build', { priority: 0.7 })
  add('/videos', { priority: 0.6 })
  add('/referrals', { priority: 0.4 })

  // Catalog
  packages.forEach((p) => add(`/offers/${p.slug}`, { lastmod: p.updatedAt, priority: 0.9 }))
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

  // Portfolio & content
  projects.forEach((p) => add(`/projects/${p.slug}`, { lastmod: p.updatedAt, priority: 0.7 }))
  posts.docs.forEach((p) => add(`/blog/${p.slug}`, { lastmod: p.updatedAt || p.publishedAt, priority: 0.7 }))
  categories.forEach((c) => add(`/blog/category/${c.slug}`, { priority: 0.5 }))
  for (let i = 2; i <= posts.totalPages; i++) add(`/blog/page/${i}`, { priority: 0.4 })

  // Client stories (detail pages)
  testimonials.forEach((t) => add(`/testimonials/${t.slug}`, { lastmod: t.updatedAt, priority: 0.5 }))

  // Local (city hubs + city × service landing pages + showrooms)
  locations.forEach((l) => add(`/locations/${l.slug}`, { lastmod: l.updatedAt, priority: 0.8 }))
  locations.forEach((l) => {
    services.forEach((s) => add(`/locations/${l.slug}/services/${s.slug}`, { lastmod: l.updatedAt, priority: 0.7 }))
  })
  showrooms.forEach((s) => add(`/showrooms/${s.slug}`, { lastmod: s.updatedAt, priority: 0.7 }))

  // Careers & legal
  jobs.forEach((j) => add(`/careers/${j.slug}`, { lastmod: j.postedAt, priority: 0.5 }))
  add('/privacy-policy', { priority: 0.2, changeFrequency: 'yearly' })
  add('/terms', { priority: 0.2, changeFrequency: 'yearly' })
  add('/sitemap', { priority: 0.3 })

  // de-dupe by URL
  const seen = new Set<string>()
  return entries.filter((e) => {
    if (seen.has(e.url)) return false
    seen.add(e.url)
    return true
  })
}
