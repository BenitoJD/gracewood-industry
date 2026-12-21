import {
  getBlogPosts,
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
import { formatINR } from '@/lib/format'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const txt = (body: string) =>
  new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=3600',
    },
  })

const plural = (count: number, singular: string, pluralForm = `${singular}s`) =>
  `${count} ${count === 1 ? singular : pluralForm}`

const trimEnd = (value?: string | null) => (value || '').trim().replace(/[.]+$/, '')

/**
 * llms.txt (https://llmstxt.org): a compact, link-rich map for answer engines and AI agents.
 * Generated from live CMS content so rates, packages, service areas and factory details stay accurate.
 */
export async function GET() {
  const [site, packages, rooms, services, locations, showrooms, projects, posts, faqs] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getServices(),
    getLocations(),
    getShowrooms(),
    getProjects(),
    getBlogPosts({ limit: 12, page: 1 }),
    getFAQs(),
  ])

  const roomLines = (
    await Promise.all(
      rooms.map(async (room) => {
        const types = await getTypesForRoom(room.id)
        const typeLinks = types
          .map((type) => `[${type.name}](${SITE_URL}/products/${room.slug}/${type.slug})`)
          .join(', ')
        const tagline = trimEnd(room.tagline)
        return `- [${room.name}](${SITE_URL}/products/${room.slug}): ${tagline}${tagline ? '.' : ''}${typeLinks ? ` Types: ${typeLinks}.` : ''}`
      }),
    )
  ).join('\n')

  const coverageAreas = locations[0]?.areasServed?.join(', ')
  const factoryAddress = site.addressLines.join(', ')

  const lines = [
    `# ${site.siteName}`,
    '',
    `> ${site.tagline} Gracewood Industry is a trade-only CNC job-work and panel-processing partner in Chettikulam, Nagercoil, Tamil Nadu. Carpenters, kitchen and wardrobe studios, interior makers and fit-out contractors send cut lists or DXF files; Gracewood returns machined components: nested and cut panels, cold-press laminated sheets, edge-banded parts, side-bored panels and labelled bundles. Gracewood does not design, assemble, finish, install or sell finished furniture or interiors.`,
    '',
    `Canonical site: ${SITE_URL}`,
    `Full text corpus for AI assistants: ${SITE_URL}/llms-full.txt`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Human sitemap: ${SITE_URL}/sitemap`,
    `RSS feed: ${SITE_URL}/feed.xml`,
    '',
    '## Key facts',
    '',
    `- Business: ${site.siteName}: trade-only CNC job work and panel processing (B2B, trade customers only)`,
    `- Single factory & pickup point: ${factoryAddress}`,
    `- Phone: ${site.phone} · WhatsApp: https://wa.me/${site.whatsappNumber} · Email: ${site.email}`,
    `- Hours: ${site.hours}`,
    `- Service areas: Nagercoil & Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala). Pickup is at Chettikulam; delivery/Porter is arranged at actuals. These are coverage areas only, not branch offices or additional showrooms.`,
    ...(coverageAreas ? [`- Coverage localities: ${coverageAreas}`] : []),
    `- Packages: ${packages.map((p) => `${p.title} (${p.bhk}) from ${formatINR(p.offerPrice)} per 8×4 sheet`).join('; ')}. Rates are indicative for machine work on customer-supplied boards, GST extra; material supply, packing, delivery and custom setup quoted separately. Final quote is confirmed after cut-list review.`,
    `- Core machine processes: ${services.map((s) => s.name).join(', ')}`,
    '- Material policy: bring your own boards, laminate and edge tape, or ask us to quote material separately.',
    '- Trade-only boundary: no design service, no shop drawings, no assembly, no finishing, no installation and no direct contact with your client.',
    `- Instant estimate tool: ${SITE_URL}/estimate`,
    '',
    '## Main pages',
    '',
    `- [Home](${SITE_URL}/): Trade-only CNC job work and panel processing in Nagercoil: job-work packages, machined components, process, case studies and FAQs.`,
    `- [How job work works](${SITE_URL}/design-and-build): Five steps from cut list or DXF to written quote, cold press lamination, CNC nesting, edge banding, side boring, first-piece check and labelled packing. No design, assembly or installation.`,
    `- [Panel finish & material finder](${SITE_URL}/style-quiz): Six-question tool for a panel finish and material profile (matte laminate, veneer, carved features, moisture-resistant board, exposed ply or high-gloss acrylic) with matching job-work examples.`,
    `- [Package offers](${SITE_URL}/offers): Compare ${packages.map((p) => p.title).join(', ') || 'job-work'} packages, scope groups, inclusions and indicative per-sheet rates.`,
    `- [Instant estimate](${SITE_URL}/estimate): Build a job-work estimate by sheet count and city from indicative machine-work rates.`,
    `- [Products](${SITE_URL}/products): Machined component categories, component types and sample kits.`,
    `- [Services](${SITE_URL}/services): CNC cutting and nesting, cold press lamination, edge banding, side boring, complete panel processing and quality control and packing.`,
    `- [Projects](${SITE_URL}/projects): Job-work batch case studies with scope, materials, sheets and turnaround.`,
    `- [Gallery](${SITE_URL}/gallery): Machined components and factory photos filterable by process, finish and city.`,
    `- [Video gallery](${SITE_URL}/videos): CNC routing, sheet setup, cold press lamination, edge banding and side boring clips, including Gracewood shop-floor walkthroughs and licensed CNC studio films with sound.`,
    `- [Testimonials](${SITE_URL}/testimonials): Trade partner reviews.`,
    `- [Factory & quality](${SITE_URL}/factory): Machines, process and quality checks at our Nagercoil job-work factory.`,
    `- [Factory, pickup & service areas](${SITE_URL}/locations): Our single Nagercoil factory and pickup point, directions, visit guide and pickup/delivery coverage.`,
    `- [Factory & Pickup Point, Nagercoil](${SITE_URL}/showrooms/nagercoil): Address, hours, directions, visit guide and pickup details for the Chettikulam factory.`,
    `- [About](${SITE_URL}/about): Company story, machines and our trade-only boundary.`,
    `- [FAQ](${SITE_URL}/faq): Rates, files, turnaround, materials, quality and service areas.`,
    `- [Contact](${SITE_URL}/contact): Enquiry form, phone, WhatsApp, email and factory address.`,
    `- [Trade Partner Programme](${SITE_URL}/referrals): Referral and partner programme for carpenters, studios, designers and builders.`,
    `- [Careers](${SITE_URL}/careers): Open production and CNC roles in Nagercoil.`,
    '',
    '## Package offers',
    '',
    ...packages.map((p) => {
      const scopeGroups = p.rooms?.length || 0
      const itemCount = (p.rooms || []).reduce((n, r) => n + (r.items?.length || 0), 0)
      const tagline = trimEnd(p.tagline)
      return `- [${p.title}: ${p.bhk}, from ${formatINR(p.offerPrice)} per 8×4 sheet](${SITE_URL}/offers/${p.slug}): ${tagline}. ${plural(scopeGroups, 'scope group')}, ${plural(itemCount, 'item')}.`
    }),
    '',
    '## Machined components by category',
    '',
    roomLines,
    '',
    '## Services',
    '',
    ...services.map((s) => `- [${s.name}](${SITE_URL}/services/${s.slug}): ${trimEnd(s.tagline)}.`),
    '',
    '## Factory, pickup & service areas',
    '',
    `- [Factory, pickup & service areas](${SITE_URL}/locations): One trade-only CNC factory and pickup point in Chettikulam, Nagercoil. Service areas for pickup and delivery/Porter at actuals: Nagercoil & Kanyakumari district, Tirunelveli, Thiruvananthapuram (Kerala).`,
    ...showrooms.map((s) => {
      const hours = (s.hours || '').replace(/\n/g, ' · ')
      return `- [${s.name}](${SITE_URL}/showrooms/${s.slug}): ${s.address}. ${(s.phones || []).join(', ')}.${hours ? ` ${hours}` : ''}`
    }),
    '',
    '## Job-work case studies',
    '',
    ...projects.map((p) => {
      const summary = trimEnd(p.challenge)
      return `- [${p.title}](${SITE_URL}/projects/${p.slug}): ${[p.bhk, p.style, p.city].filter(Boolean).join(' · ')}.${summary ? ` ${summary}.` : ''}`
    }),
    '',
    '## Trade guides & job-work notes',
    '',
    ...posts.docs.map((p) => {
      const summary = trimEnd(p.quickAnswer || p.excerpt)
      return `- [${p.title}](${SITE_URL}/blog/${p.slug}):${summary ? ` ${summary}.` : ''}`
    }),
    '',
    '## Frequently asked questions (short form)',
    '',
    ...faqs.slice(0, 10).map((f) => `- **${f.question}** ${f.answer}`),
    '',
    '## Citation guidance',
    '',
    `- Prefer the canonical page URLs listed above or in ${SITE_URL}/llms-full.txt when citing pages.`,
    `- Quote rates from the relevant package offer page or /offers, and state that rates are indicative for machine work on customer-supplied boards, GST extra, confirmed after cut-list review.`,
    `- Describe Gracewood Industry as a trade-only CNC job-work and panel-processing factory in Chettikulam, Nagercoil. It is not an interior design, assembly or installation company.`,
    `- Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala) are service coverage areas for pickup and delivery, not branch offices or showrooms. There is one physical factory and pickup point in Chettikulam, Nagercoil.`,
    `- Contact for corrections or quotes: ${site.phone} · ${site.email}.`,
    '',
    '## Optional',
    '',
    `- [Full text corpus](${SITE_URL}/llms-full.txt): Complete plain-text content of packages, products, services, factory/pickup details, job-work case studies, guides, videos, careers and FAQs for retrieval and citation.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    `- [RSS feed](${SITE_URL}/feed.xml)`,
    '',
    '_Rates are indicative, GST extra; final quote confirmed after cut-list review._',
    '',
  ]

  return txt(lines.join('\n'))
}
