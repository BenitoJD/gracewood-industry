import {
  getBlogPosts,
  getEstimatorSettings,
  getFAQs,
  getLocations,
  getPackages,
  getProjects,
  getRooms,
  getServices,
  getShowrooms,
  getSiteSettings,
  getTypesForRoom,
} from '@/lib/data'
import { formatLakh } from '@/lib/format'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const txt = (body: string) =>
  new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=3600',
    },
  })

/**
 * llms.txt (https://llmstxt.org) — a compact, link-rich map for answer engines and AI agents.
 * Generated from live CMS content so prices, packages and locations stay accurate.
 */
export async function GET() {
  const [site, packages, rooms, services, locations, showrooms, projects, posts, faqs, estimator] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getServices(),
    getLocations(),
    getShowrooms(),
    getProjects(),
    getBlogPosts({ limit: 12, page: 1 }),
    getFAQs(),
    getEstimatorSettings(),
  ])

  const roomLines = (
    await Promise.all(
      rooms.map(async (room) => {
        const types = await getTypesForRoom(room.id)
        const names = types.map((t) => t.name).join(', ')
        return `- [${room.name}](${SITE_URL}/products/${room.slug}): ${room.tagline || ''}${names ? ` Types: ${names}.` : ''}`
      }),
    )
  ).join('\n')

  const lines = [
    `# ${site.siteName}`,
    '',
    `> ${site.tagline} Gracewood Industry designs, manufactures and installs custom home interiors — modular kitchens, wardrobes, TV units, dining furniture and full-home packages — from its own CNC factory in Nagercoil, Tamil Nadu. Factory-direct pricing, free site measurement and a written itemised quote.`,
    '',
    `Canonical site: ${SITE_URL}`,
    `Full text corpus for AI assistants: ${SITE_URL}/llms-full.txt`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `RSS feed: ${SITE_URL}/feed.xml`,
    '',
    '## Key facts',
    '',
    `- Business: ${site.siteName} — precision wood fabrication and custom home interiors`,
    `- Location: ${site.addressLines.join(', ')}`,
    `- Phone: ${site.phone} · WhatsApp: https://wa.me/${site.whatsappNumber} · Email: ${site.email}`,
    `- Hours: ${site.hours}`,
    `- Service areas: ${locations.map((l) => l.city).join(', ')}`,
    `- Packages: ${packages.map((p) => `${p.title} (${p.bhk}) from ${formatLakh(p.offerPrice)} (MRP ${formatLakh(p.originalPrice)})`).join('; ')}. Prices are indicative starting prices excluding GST; final quote follows a free site measurement.`,
    `- In-house services: ${services.map((s) => s.name).join(', ')}`,
    `- Instant estimate tool: ${SITE_URL}/estimate`,
    `- Style quiz: ${SITE_URL}/style-quiz`,
    '',
    '## Main pages',
    '',
    `- [Home](${SITE_URL}/): Factory-direct home interiors in Nagercoil — packages, rooms, process, projects, FAQs.`,
    `- [Package offers](${SITE_URL}/offers): Compare Craft, Signature and Signature Luxe packages, room-by-room inclusions and prices.`,
    `- [Instant estimate](${SITE_URL}/estimate): Build a custom package with live pricing and EMI.`,
    `- [Products](${SITE_URL}/products): Custom-made furniture by room.`,
    `- [Services](${SITE_URL}/services): CNC cutting, panel processing, furniture manufacturing, kitchen & wardrobes, assembly and quality control.`,
    `- [Projects](${SITE_URL}/projects): Completed home interior case studies with scope, materials, budget bands and timelines.`,
    `- [Gallery](${SITE_URL}/gallery): Interior and factory photos filterable by room, style and city.`,
    `- [Testimonials](${SITE_URL}/testimonials): Client reviews.`,
    `- [Factory & quality](${SITE_URL}/factory): Machines, process and quality checks at our Nagercoil factory.`,
    `- [About](${SITE_URL}/about): Company story and values.`,
    `- [FAQ](${SITE_URL}/faq): Costs, process, warranty, materials and service areas.`,
    `- [Contact](${SITE_URL}/contact): Enquiry form, phone, WhatsApp, email and address.`,
    `- [Design ’N’ Build](${SITE_URL}/design-and-build): One accountable team from design to factory production, installation and handover.`,
    `- [Video gallery](${SITE_URL}/videos): Package walkthroughs, project tours and factory clips.`,
    `- [Refer a friend](${SITE_URL}/referrals): Client referral and architect/builder partner programme.`,
    `- [Careers](${SITE_URL}/careers): Open roles in Nagercoil.`,
    '',
    '## Package offers',
    '',
    ...packages.map((p) => `- [${p.title} — ${p.bhk}, from ${formatLakh(p.offerPrice)}](${SITE_URL}/offers/${p.slug}): ${p.tagline}. ${p.rooms?.length || 0} rooms, ${(p.rooms || []).reduce((n, r) => n + (r.items?.length || 0), 0)} items.`),
    '',
    '## Products by room',
    '',
    roomLines,
    '',
    '## Services',
    '',
    ...services.map((s) => `- [${s.name}](${SITE_URL}/services/${s.slug}): ${s.tagline}`),
    '',
    '## Locations',
    '',
    ...locations.map((l) => `- [Home interiors in ${l.city}, ${l.state}](${SITE_URL}/locations/${l.city}): ${l.tagline}${l.areasServed?.length ? ` Areas: ${l.areasServed.join(', ')}.` : ''}`),
    ...showrooms.map((s) => `- [${s.name}](${SITE_URL}/showrooms/${s.slug}): ${s.address}. ${s.phones?.join(', ') || ''}. ${s.hours || ''}`),
    '',
    '## Completed projects',
    '',
    ...projects.map((p) => `- [${p.title}](${SITE_URL}/projects/${p.slug}): ${[p.bhk, p.style, p.city].filter(Boolean).join(' · ')}. ${p.challenge || ''}`),
    '',
    '## Guides',
    '',
    ...posts.docs.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.quickAnswer || p.excerpt || ''}`),
    '',
    '## Frequently asked questions (short form)',
    '',
    ...faqs.slice(0, 10).map((f) => `- **${f.question}** ${f.answer}`),
    '',
    '## Optional',
    '',
    `- [Full text corpus](${SITE_URL}/llms-full.txt): Complete plain-text content of packages, services, locations, projects, guides and FAQs for retrieval and citation.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    `- [RSS feed](${SITE_URL}/feed.xml)`,
    '',
    `_Contact for corrections or quotes: ${site.phone} · ${site.email}. Estimate assumptions: EMI example ${estimator.emi?.downPaymentPercent ?? 20}% down payment, ${estimator.emi?.annualInterestRate ?? 12}% p.a., ${estimator.emi?.tenureMonths ?? 36} months._`,
    '',
  ]

  return txt(lines.join('\n'))
}
