/**
 * Idempotent content refresh for the itemised price-list rollout.
 *
 * Updates the CMS rows that carry public pricing / policy copy (services, FAQs, static pages,
 * rate-guide blog posts, selected testimonials and the Home Page editorial block) from the
 * canonical seed content. Safe to run more than once; admin-uploaded media and unrelated
 * fields are left untouched.
 *
 *   npm run rates:update
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import * as D from './seed-data'

async function main() {
  const payload = await getPayload({ config })
  const ctx = { disableRevalidate: true }
  console.log('🔄 Applying price-list content update…')

  /* ----------------------------- packages ---------------------------- */
  // Legacy package offers are no longer used on the public site; deactivate them so they
  // cannot surface anywhere.
  const pkgs = await payload.find({ collection: 'packages', limit: 50, depth: 0, pagination: false })
  for (const pkg of pkgs.docs) {
    if (pkg.isActive !== false) {
      await payload.update({ collection: 'packages', id: pkg.id, context: ctx, data: { isActive: false } })
    }
  }
  console.log(`   · ${pkgs.docs.length} legacy packages deactivated`)

  /* ----------------------------- services ---------------------------- */
  for (const service of D.SERVICES) {
    const existing = await payload.find({
      collection: 'services',
      where: { slug: { equals: service.slug } },
      limit: 1,
      depth: 0,
    })
    const doc = existing.docs[0]
    if (!doc) continue
    await payload.update({
      collection: 'services',
      id: doc.id,
      context: ctx,
      data: {
        name: service.name,
        tagline: service.tagline,
        description: service.description,
        features: service.features,
      } as never,
    })
  }
  console.log(`   · ${D.SERVICES.length} services refreshed`)

  /* ------------------------------- FAQs ------------------------------ */
  for (const faq of D.FAQS) {
    const existing = await payload.find({
      collection: 'faqs',
      where: { sortOrder: { equals: faq.sortOrder } },
      limit: 1,
      depth: 0,
    })
    const doc = existing.docs[0]
    if (!doc) continue
    await payload.update({
      collection: 'faqs',
      id: doc.id,
      context: ctx,
      data: {
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        isActive: true,
      } as never,
    })
  }
  console.log(`   · ${D.FAQS.length} FAQs refreshed`)

  /* ------------------------------- pages ----------------------------- */
  for (const slug of ['about', 'terms', 'referrals']) {
    const page = D.PAGES.find((p) => p.slug === slug)
    if (!page) continue
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const doc = existing.docs[0]
    if (!doc) continue
    await payload.update({
      collection: 'pages',
      id: doc.id,
      context: ctx,
      data: {
        title: page.title,
        heroSubheading: page.heroSubheading,
        content: page.content,
      } as never,
    })
  }
  console.log('   · about, terms and referrals pages refreshed')

  /* ---------------------------- blog posts --------------------------- */
  const blogSlugs = ['cnc-job-work-rates-nagercoil-2026', 'cold-press-vs-hot-press-lamination', 'inside-gracewood-cnc-job-work']
  for (const slug of blogSlugs) {
    const post = D.BLOG_POSTS.find((p) => p.slug === slug)
    if (!post) continue
    const existing = await payload.find({
      collection: 'blog-posts',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const doc = existing.docs[0]
    if (!doc) continue
    await payload.update({
      collection: 'blog-posts',
      id: doc.id,
      context: ctx,
      data: {
        title: post.title,
        excerpt: post.excerpt,
        quickAnswer: post.quickAnswer,
        keyTakeaways: post.keyTakeaways,
        readTimeMinutes: post.readTimeMinutes,
        content: post.content,
      } as never,
    })
  }
  console.log(`   · ${blogSlugs.length} price / policy guides refreshed`)

  /* --------------------------- testimonials -------------------------- */
  const testimonialSlugs = [
    'kavitha-furniture-tirunelveli',
    'priyadharshini-wardrobe-thiruvananthapuram',
    'senthil-kumar-fitout-palayamkottai',
  ]
  for (const slug of testimonialSlugs) {
    const item = D.TESTIMONIALS.find((t) => t.slug === slug)
    if (!item) continue
    const existing = await payload.find({
      collection: 'testimonials',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const doc = existing.docs[0]
    if (!doc) continue
    await payload.update({ collection: 'testimonials', id: doc.id, context: ctx, data: { quote: item.quote } as never })
  }
  console.log('   · 3 testimonials refreshed')

  /* ----------------------------- home page --------------------------- */
  try {
    const home = await payload.findGlobal({ slug: 'home-page', depth: 0 })
    const sections = (home.sections || []).map((section) => {
      if (section.blockType === 'packages') {
        return { ...section, heading: 'Price List', intro: null, ctaHref: '/offers' }
      }
      if (section.blockType === 'hero') {
        return {
          ...section,
          slides: (section.slides || []).map((slide) => ({
            ...slide,
            href: slide.href === '/offers/complete-panel-kit' ? '/offers' : slide.href,
          })),
        }
      }
      if (section.blockType === 'editorial') {
        return {
          ...section,
          rows: (section.rows || []).map((row) => ({
            ...row,
            body: (row.body || '').replace(
              'Gracewood does not design, assemble, install or sell finished furniture or interiors.',
              'Gracewood does not design or sell finished furniture or interiors; factory assembling and on-site installation are available at listed rates.',
            ),
          })),
        }
      }
      return section
    })
    if (sections.length) {
      await payload.updateGlobal({ slug: 'home-page', context: ctx, data: { sections } as never })
      console.log('   · home page price-list heading and copy refreshed')
    }
  } catch (err) {
    console.warn('   · home page global skipped:', (err as Error).message)
  }

  console.log('✅ Price-list content update complete.')
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Price-list content update failed', err)
  process.exit(1)
})
