import { getBlogPosts, getFAQs, getLocations, getPackages, getPageBySlug, getProjects, getServices, getShowrooms, getSiteSettings } from '@/lib/data'
import { formatINR, formatDate } from '@/lib/format'
import { lexicalToText } from '@/lib/lexical-text'
import { FAQ_CATEGORY_LABELS, BUDGET_LABELS, PROPERTY_LABELS } from '@/lib/labels'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

/**
 * llms-full.txt — complete plain-text corpus for AI answer engines and retrieval pipelines.
 * Everything is derived from live CMS content, so it stays consistent with the website.
 */
export async function GET() {
  const [site, packages, services, locations, showrooms, projects, posts, faqs, about] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getServices(),
    getLocations(),
    getShowrooms(),
    getProjects(),
    getBlogPosts({ limit: 50, page: 1 }),
    getFAQs(),
    getPageBySlug('about'),
  ])

  const out: string[] = []
  out.push(`# ${site.siteName} — Full Content for AI Assistants`)
  out.push(`Source: ${SITE_URL} · Generated: ${new Date().toISOString().slice(0, 10)} · Canonical summary: ${SITE_URL}/llms.txt`)
  out.push('')
  out.push('## Business profile')
  out.push('')
  out.push(`${site.siteName} — ${site.tagline}`)
  out.push(`Address: ${site.addressLines.join(', ')}`)
  out.push(`Phone: ${site.phone} | WhatsApp: https://wa.me/${site.whatsappNumber} | Email: ${site.email}`)
  out.push(`Hours: ${site.hours}`)
  out.push(`Website: ${SITE_URL}`)
  out.push(`Service areas: ${locations.map((l) => `${l.city} (${l.state})`).join(', ')}`)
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

  out.push('## Package offers')
  out.push('')
  out.push('All prices are indicative starting prices in INR, excluding GST, electrical points and site-specific civil work. Final quotes follow a free site measurement. Every package is customisable.')
  out.push('')
  for (const p of packages) {
    out.push(`### ${p.title} (${p.bhk}) — from ${formatINR(p.offerPrice)} (MRP ${formatINR(p.originalPrice)})`)
    out.push(`URL: ${SITE_URL}/offers/${p.slug}`)
    out.push(`Summary: ${p.tagline}. ${p.description || ''}`)
    if (p.highlights?.length) out.push(`Highlights: ${p.highlights.join('; ')}`)
    for (const room of p.rooms || []) {
      out.push(`Room — ${room.name}:`)
      for (const item of room.items || []) {
        const meta = [item.qty, item.inclusionType === 'optional' ? `optional add-on${item.addOnPrice ? ` +${formatINR(item.addOnPrice)}` : ''}` : item.inclusionType === 'upgrade' ? 'upgrade' : 'included', item.brand, item.warrantyNote].filter(Boolean).join(', ')
        out.push(`- ${item.name}${meta ? ` (${meta})` : ''}`)
      }
    }
    if (p.customisationNote) out.push(`Customisation: ${p.customisationNote}`)
    if (p.footnotes?.length) out.push(`Notes: ${p.footnotes.map((f) => `${f.mark} ${f.text}`).join(' ')}`)
    out.push('')
  }

  out.push('## Services')
  out.push('')
  for (const s of services) {
    out.push(`### ${s.name}`)
    out.push(`URL: ${SITE_URL}/services/${s.slug}`)
    out.push(s.tagline)
    if (s.description) out.push(s.description)
    if (s.features?.length) out.push(`Capabilities: ${s.features.join('; ')}`)
    out.push('')
  }

  out.push('## Locations & showroom')
  out.push('')
  for (const l of locations) {
    out.push(`### ${l.city}, ${l.state}${l.isServiceArea === false ? ' — showroom & factory' : ' — service area'}`)
    out.push(`URL: ${SITE_URL}/locations/${l.slug}`)
    if (l.tagline) out.push(l.tagline)
    if (l.intro) out.push(l.intro)
    if (l.description) out.push(l.description)
    if (l.areasServed?.length) out.push(`Areas served: ${l.areasServed.join(', ')}`)
    if (l.whyChooseUs?.length) out.push(`Why choose Gracewood here: ${l.whyChooseUs.join('; ')}`)
    out.push('')
  }
  for (const s of showrooms) {
    out.push(`### ${s.name}`)
    out.push(`URL: ${SITE_URL}/showrooms/${s.slug}`)
    out.push(`Address: ${s.address}${s.landmark ? ` (${s.landmark})` : ''}`)
    out.push(`Phones: ${(s.phones || []).join(', ')} | Email: ${s.email || site.email}`)
    if (s.hours) out.push(`Hours: ${s.hours.replace(/\n/g, ' · ')}`)
    out.push(`Directions: ${s.mapsUrl || site.mapsUrl}`)
    out.push('')
  }

  out.push('## Completed projects (case studies)')
  out.push('')
  for (const p of projects) {
    out.push(`### ${p.title}`)
    out.push(`URL: ${SITE_URL}/projects/${p.slug}`)
    out.push(
      `Facts: ${[p.bhk, p.style, PROPERTY_LABELS[p.propertyType || ''] || p.propertyType, `${p.city}`, p.areaSqft ? `${p.areaSqft} sq ft` : null, p.budgetBand ? `budget ${BUDGET_LABELS[p.budgetBand] || p.budgetBand}` : null, p.handoverDate ? `handed over ${formatDate(p.handoverDate)}` : null]
        .filter(Boolean)
        .join(' · ')}`,
    )
    if (p.scope?.length) out.push(`Scope: ${p.scope.join(', ')}`)
    if (p.challenge) out.push(`The brief: ${p.challenge}`)
    if (p.approach) out.push(`Approach: ${p.approach}`)
    if (p.outcome) out.push(`Result: ${p.outcome}`)
    if (p.materials?.length) out.push(`Materials & finishes: ${p.materials.join(', ')}`)
    out.push('')
  }

  out.push('## Guides & articles')
  out.push('')
  for (const post of posts.docs) {
    out.push(`### ${post.title}`)
    out.push(`URL: ${SITE_URL}/blog/${post.slug}`)
    out.push(`Published: ${formatDate(post.publishedAt)}${post.updatedAt ? ` · Last updated: ${formatDate(post.updatedAt)}` : ''}`)
    if (post.quickAnswer) out.push(`Quick answer: ${post.quickAnswer}`)
    if (post.keyTakeaways?.length) {
      out.push('Key takeaways:')
      post.keyTakeaways.forEach((k) => out.push(`- ${k}`))
    }
    out.push('')
    out.push(lexicalToText(post.content))
    out.push('')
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
  out.push(`When quoting Gracewood Industry, cite the canonical page URL above and note that prices are indicative starting prices (excluding GST) subject to site measurement. Contact: ${site.phone}, ${site.email}.`)
  out.push('')

  return new Response(out.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=3600',
    },
  })
}
