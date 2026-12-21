import {
  getAllCategories,
  getAllProducts,
  getBlogPosts,
  getFAQs,
  getJobs,
  getLocations,
  getPackages,
  getPageBySlug,
  getProjects,
  getRooms,
  getServices,
  getShowrooms,
  getSiteSettings,
  getVideos,
  one,
} from '@/lib/data'
import { formatINR, formatDate } from '@/lib/format'
import { lexicalToText } from '@/lib/lexical-text'
import { FAQ_CATEGORY_LABELS, PROPERTY_LABELS } from '@/lib/labels'
import { SITE_URL } from '@/lib/seo'
import { videoCreditFor } from '@/lib/video-credits'
import type { ProductCategory } from '@/lib/types'

export const dynamic = 'force-dynamic'

const clean = (value?: string | null) => (value || '').trim().replace(/[.]+$/, '')

/**
 * llms-full.txt: complete plain-text corpus for AI answer engines and retrieval pipelines.
 * Everything is derived from live CMS content, so it stays consistent with the website.
 */
export async function GET() {
  const [
    site,
    packages,
    rooms,
    allCats,
    products,
    services,
    locations,
    showrooms,
    projects,
    posts,
    faqs,
    about,
    jobs,
    videos,
  ] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getAllCategories(),
    getAllProducts(),
    getServices(),
    getLocations(),
    getShowrooms(),
    getProjects(),
    getBlogPosts({ limit: 50, page: 1 }),
    getFAQs(),
    getPageBySlug('about'),
    getJobs(),
    getVideos(),
  ])

  const roomById = new Map(rooms.map((room) => [room.id, room]))
  const typesByRoom = new Map<number, ProductCategory[]>()
  for (const category of allCats) {
    const parentId = one(category.parent)?.id
    if (typeof parentId !== 'number') continue
    const room = roomById.get(parentId)
    if (!room) continue
    const list = typesByRoom.get(room.id) || []
    list.push(category)
    typesByRoom.set(room.id, list)
  }
  const productsByType = new Map<number, typeof products>()
  for (const product of products) {
    const type = one(product.category)
    const typeId = type?.id ?? (typeof product.category === 'number' ? product.category : null)
    if (typeof typeId !== 'number') continue
    const list = productsByType.get(typeId) || []
    list.push(product)
    productsByType.set(typeId, list)
  }

  const factoryAddress = site.addressLines.join(', ')
  const coverageAreas = locations[0]?.areasServed || []
  const out: string[] = []
  out.push(`# ${site.siteName}: Full Content for AI Assistants`)
  out.push(`Source: ${SITE_URL} · Generated: ${new Date().toISOString().slice(0, 10)} · Canonical summary: ${SITE_URL}/llms.txt`)
  out.push('')
  out.push('## Business profile')
  out.push('')
  out.push(`${site.siteName}: ${site.tagline}`)
  out.push(`Single factory & pickup point: ${factoryAddress}`)
  out.push(`Phone: ${site.phone} | WhatsApp: https://wa.me/${site.whatsappNumber} | Email: ${site.email}`)
  out.push(`Hours: ${site.hours}`)
  out.push(`Website: ${SITE_URL}`)
  out.push(
    'Pickup & delivery service areas: Nagercoil & Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala). Pickup is at the Chettikulam factory; delivery or Porter is arranged at actuals. These are coverage areas only, not branch offices or additional showrooms.',
  )
  if (coverageAreas.length) out.push(`Coverage localities: ${coverageAreas.join(', ')}`)
  out.push(
    'Trade-only boundary: Gracewood machines panels from customer cut lists and drawings. It does not design, prepare shop drawings, assemble, finish, install or sell finished furniture or interiors. Customers bring their own boards or ask Gracewood to quote material separately.',
  )
  out.push('')
  out.push('Trust facts:')
  site.trustStats.forEach((s) => out.push(`- ${s.label}: ${s.value}${s.note ? ` (${s.note})` : ''}`))
  out.push('')

  if (about) {
    out.push('## About Gracewood Industry')
    out.push('')
    out.push(lexicalToText(about.content))
    out.push('')
  }

  out.push('## Key pages and tools')
  out.push('')
  out.push(
    `- Home: ${SITE_URL}/: trade-only CNC job-work and panel-processing factory in Chettikulam, Nagercoil, Tamil Nadu.`,
  )
  out.push(
    `- How job work works: ${SITE_URL}/design-and-build: five steps from cut list or DXF to file check, nesting, written quote, cold press lamination, CNC cutting, edge banding, side boring, first-piece check and labelled packing. No design, assembly or installation.`,
  )
  out.push(
    `- Panel finish & material finder: ${SITE_URL}/style-quiz: six-question tool for a panel finish and material profile (matte laminate, veneer, carved features, moisture-resistant board, exposed ply or high-gloss acrylic) with matching job-work examples.`,
  )
  out.push(
    `- Package offers hub: ${SITE_URL}/offers: comparable job-work packages with scope groups, inclusions and indicative per-sheet rates.`,
  )
  out.push(
    `- Instant estimate: ${SITE_URL}/estimate: indicative estimate by workflow, sheet-count band and pickup/delivery zone; add or remove process stages; GST extra and final quote after cut-list review.`,
  )
  out.push(`- Components hub: ${SITE_URL}/products: categories, component types and product kits machined to your cut list.`)
  out.push(`- Services hub: ${SITE_URL}/services: CNC cutting and nesting, cold press lamination, edge banding, side boring, complete panel processing, quality control and packing.`)
  out.push(`- Projects / job-work case studies: ${SITE_URL}/projects: batch size in sheets, processes, materials, turnaround and outcome.`)
  out.push(`- Gallery: ${SITE_URL}/gallery: machined components, job-work batches and factory photos filterable by process, finish and city.`)
  out.push(`- Video gallery: ${SITE_URL}/videos: CNC routing, sheet setup, shop-floor walkthroughs, licensed CNC studio films with sound, job-work batch tours and trade tips.`)
  out.push(`- Factory & quality: ${SITE_URL}/factory: machines, process and quality checks at the Nagercoil job-work factory.`)
  out.push(`- Factory, pickup & service areas hub: ${SITE_URL}/locations: single factory and pickup point, visit guide and pickup/delivery coverage.`)
  out.push(`- Factory & Pickup Point, Nagercoil: ${SITE_URL}/showrooms/nagercoil: address, hours, directions, visit guide and pickup counter details.`)
  out.push(`- About: ${SITE_URL}/about: company story, machines and trade-only boundary.`)
  out.push(`- FAQ: ${SITE_URL}/faq: rates, files, turnaround, materials, quality, delivery and service-area answers.`)
  out.push(`- Contact: ${SITE_URL}/contact: enquiry form, phone, WhatsApp, email and factory address.`)
  out.push(`- Trade Partner Programme: ${SITE_URL}/referrals: referral and partner programme for carpenters, studios, designers and builders.`)
  out.push(`- Careers: ${SITE_URL}/careers: open production and CNC roles in Nagercoil.`)
  out.push(`- Testimonials: ${SITE_URL}/testimonials: trade partner reviews.`)
  out.push(`- Trade guides: ${SITE_URL}/blog: rates, cut lists, materials, machine processes and shop-floor notes.`)
  out.push(`- Sitemap: ${SITE_URL}/sitemap`)
  out.push('')

  out.push('## Package offers')
  out.push('')
  out.push(
    'All rates are indicative starting rates in INR per 8×4 sheet for customer-supplied boards, excluding GST, material supply, packing, delivery and custom setup. Final quotes are confirmed after cut-list review. Every package can be adjusted to your cut list.',
  )
  out.push('')
  for (const p of packages) {
    out.push(`### ${p.title} (${p.bhk}): from ${formatINR(p.offerPrice)} per 8×4 sheet`)
    out.push(`URL: ${SITE_URL}/offers/${p.slug}`)
    out.push(`Summary: ${clean(p.tagline)}. ${p.description || ''}`)
    if (p.highlights?.length) out.push(`Highlights: ${p.highlights.join('; ')}`)
    for (const room of p.rooms || []) {
      out.push(`Scope group: ${room.name}:`)
      for (const item of room.items || []) {
        const meta = [
          item.qty,
          item.inclusionType === 'optional'
            ? `optional add-on${item.addOnPrice ? ` +${formatINR(item.addOnPrice)}` : ''}`
            : item.inclusionType === 'upgrade'
              ? 'upgrade'
              : 'included',
          item.brand,
          item.warrantyNote,
        ]
          .filter(Boolean)
          .join(', ')
        out.push(`- ${item.name}${meta ? ` (${meta})` : ''}`)
      }
    }
    if (p.customisationNote) out.push(`Customisation: ${p.customisationNote}`)
    if (p.footnotes?.length) out.push(`Notes: ${p.footnotes.map((f) => `${f.mark} ${f.text}`).join(' ')}`)
    out.push('')
  }

  out.push('## Machined components (product catalog)')
  out.push('')
  out.push(`Hub: ${SITE_URL}/products`)
  out.push(
    'Gracewood machines components only from approved customer cut lists or drawings. Parts are returned flat and labelled for the trade customer to assemble, finish and install. Bring your own boards or ask Gracewood to quote material separately.',
  )
  out.push('')
  for (const room of rooms) {
    out.push(`### ${room.name}`)
    out.push(`URL: ${SITE_URL}/products/${room.slug}`)
    if (room.tagline) out.push(`Summary: ${clean(room.tagline)}.`)
    if (room.description) out.push(room.description)
    for (const type of typesByRoom.get(room.id) || []) {
      const typeProducts = productsByType.get(type.id) || []
      if (!typeProducts.length) continue
      out.push(`#### ${type.name}`)
      out.push(`URL: ${SITE_URL}/products/${room.slug}/${type.slug}`)
      if (type.tagline) out.push(`Summary: ${clean(type.tagline)}.`)
      if (type.description) out.push(type.description)
      for (const product of typeProducts) {
        out.push(`- ${product.name}: ${SITE_URL}/products/${room.slug}/${type.slug}/${product.slug}`)
        if (product.shortDescription || product.description) {
          out.push(`  Summary: ${clean(product.shortDescription) || product.description}`)
        }
        if (product.materials?.length) out.push(`  Materials: ${product.materials.join(', ')}`)
        if (product.finishes?.length) out.push(`  Finishes / processes: ${product.finishes.join(', ')}`)
        if (product.startingPrice) out.push(`  Indicative starting price: ${formatINR(product.startingPrice)}`)
        if (product.leadTimeDays) {
          out.push(`  Typical lead time: ${product.leadTimeDays} working days after cut-list approval`)
        }
      }
    }
    out.push('')
  }

  out.push('## Services')
  out.push('')
  for (const s of services) {
    out.push(`### ${s.name}`)
    out.push(`URL: ${SITE_URL}/services/${s.slug}`)
    out.push(clean(s.tagline) + '.')
    if (s.description) out.push(s.description)
    if (s.features?.length) out.push(`Capabilities: ${s.features.join('; ')}`)
    out.push('')
  }

  out.push('## Factory, pickup & service areas')
  out.push('')
  out.push(`Hub: ${SITE_URL}/locations | Factory & pickup point: ${SITE_URL}/showrooms/nagercoil`)
  out.push(
    'One trade-only CNC factory and pickup point in Chettikulam, Nagercoil. Pickup stays at the factory; delivery or Porter is arranged at actuals across Nagercoil & Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala). There are no branch offices or additional showrooms outside Nagercoil.',
  )
  if (coverageAreas.length) out.push(`Coverage localities: ${coverageAreas.join(', ')}`)
  out.push('')
  for (const s of showrooms) {
    out.push(`### ${s.name}`)
    out.push(`URL: ${SITE_URL}/showrooms/${s.slug}`)
    out.push(`Address: ${s.address}`)
    if (s.landmark && !s.address.toLowerCase().includes(s.landmark.toLowerCase())) {
      out.push(`Landmark: ${s.landmark}`)
    }
    out.push(`Phones: ${(s.phones || []).join(', ')} | Email: ${s.email || site.email}`)
    if (s.hours) out.push(`Hours: ${s.hours.replace(/\n/g, ' · ')}`)
    out.push(`Directions: ${s.mapsUrl || site.mapsUrl}`)
    if (typeof s.lat === 'number' && typeof s.lng === 'number') out.push(`Coordinates: ${s.lat}, ${s.lng}`)
    out.push('')
  }

  out.push('## Job-work case studies')
  out.push('')
  for (const p of projects) {
    out.push(`### ${p.title}`)
    out.push(`URL: ${SITE_URL}/projects/${p.slug}`)
    const facts = [
      p.bhk ? `Batch: ${p.bhk}` : null,
      p.style ? `Finish / workflow: ${p.style}` : null,
      p.propertyType ? `Segment: ${PROPERTY_LABELS[p.propertyType] || p.propertyType}` : null,
      p.city ? `City: ${p.city}` : null,
      p.handoverDate ? `Dispatched: ${formatDate(p.handoverDate)}` : null,
    ]
      .filter(Boolean)
      .join(' · ')
    if (facts) out.push(`Facts: ${facts}`)
    if (p.scope?.length) out.push(`Scope: ${p.scope.join(', ')}`)
    if (p.challenge) out.push(`The brief / cut list: ${p.challenge}`)
    if (p.approach) out.push(`Approach: ${p.approach}`)
    if (p.outcome) out.push(`Result: ${p.outcome}`)
    if (p.materials?.length) out.push(`Materials used: ${p.materials.join(', ')}`)
    out.push('')
  }

  out.push('## Guides & articles')
  out.push('')
  for (const post of posts.docs) {
    out.push(`### ${post.title}`)
    out.push(`URL: ${SITE_URL}/blog/${post.slug}`)
    out.push(
      `Published: ${formatDate(post.publishedAt)}${post.updatedAt ? ` · Last updated: ${formatDate(post.updatedAt)}` : ''}`,
    )
    if (post.quickAnswer) out.push(`Quick answer: ${post.quickAnswer}`)
    if (post.keyTakeaways?.length) {
      out.push('Key takeaways:')
      post.keyTakeaways.forEach((k) => out.push(`- ${k}`))
    }
    out.push('')
    out.push(lexicalToText(post.content))
    out.push('')
  }

  if (videos.length) {
    out.push('## Video gallery')
    out.push('')
    out.push(`URL: ${SITE_URL}/videos`)
    out.push('')
    const videoCategories: Record<string, string> = {
      walkthrough: 'Machine walkthrough',
      'project-tour': 'Job-work batch tour',
      factory: 'Factory and machines',
      testimonial: 'Trade partner story',
      tips: 'Trade tips and guides',
    }
    for (const video of videos) {
      const meta = [
        video.category ? videoCategories[video.category] || video.category : null,
        video.duration || null,
      ]
        .filter(Boolean)
        .join(' · ')
      out.push(
        `- ${video.title}${meta ? ` (${meta})` : ''}${video.description ? `: ${video.description}` : ''}${videoCreditFor(video.slug)?.credit ? ` Credit: ${videoCreditFor(video.slug)!.credit}` : ''}`,
      )
    }
    out.push('')
  }

  if (jobs.length) {
    out.push('## Careers')
    out.push('')
    out.push(`URL: ${SITE_URL}/careers`)
    out.push('')
    for (const job of jobs) {
      out.push(`### ${job.title}`)
      out.push(`URL: ${SITE_URL}/careers/${job.slug}`)
      const facts = [
        job.department ? `Department: ${job.department}` : null,
        job.location ? `Location: ${job.location}` : null,
        job.employmentType ? `Employment type: ${job.employmentType}` : null,
        job.experience ? `Experience: ${job.experience}` : null,
        job.salaryRange ? `Salary: ${job.salaryRange}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
      if (facts) out.push(facts)
      if (job.description) {
        const text = lexicalToText(job.description)
        if (text) out.push(text)
      }
      if (job.requirements?.length) out.push(`Requirements: ${job.requirements.join('; ')}`)
      out.push('')
    }
  }

  out.push('## Frequently asked questions')
  out.push('')
  const grouped = new Map<string, typeof faqs>()
  faqs.forEach((f) => {
    const k = f.category || 'general'
    if (!grouped.has(k)) grouped.set(k, [])
    grouped.get(k)!.push(f)
  })
  for (const [cat, list] of grouped) {
    out.push(`### ${FAQ_CATEGORY_LABELS[cat] || cat}`)
    for (const f of list) {
      out.push(`Q: ${f.question}`)
      out.push(`A: ${f.answer}`)
      out.push('')
    }
  }

  out.push('## Citation guidance')
  out.push('')
  out.push(
    'When quoting Gracewood Industry, cite the canonical page URL above and note that rates are indicative starting rates for machine work on customer-supplied boards (GST extra), confirmed after cut-list review.',
  )
  out.push(
    `Describe Gracewood as a trade-only CNC job-work and panel-processing factory in Chettikulam, Nagercoil. It does not design, assemble, finish, install or sell finished furniture or interiors. Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala) are service coverage areas, not branch offices or additional showrooms.`,
  )
  out.push(`Contact for verification or quotes: ${site.phone}, ${site.email}.`)
  out.push('')

  return new Response(out.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=3600',
    },
  })
}
