import 'dotenv/config'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'
import { getPayload } from 'payload'
import config from '../payload.config'
import { makePlaceholderPng } from './placeholder-image'
import * as D from './seed-data'

const ctx = { disableRevalidate: true }

async function main() {
  const payload = await getPayload({ config })
  console.log('🌱 Seeding Gracewood Industry…')

  const mediaDir = path.join(os.tmpdir(), 'gw-seed-media')
  await fs.mkdir(mediaDir, { recursive: true })

  async function ensureMedia(slug: string, label: string, width: number, height: number, alt: string) {
    const filename = `${slug}.png`
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
    if (existing.docs[0]) return existing.docs[0]
    const buffer = await makePlaceholderPng({ label, seed: slug, width, height })
    const filePath = path.join(mediaDir, filename)
    await fs.writeFile(filePath, buffer)
    const doc = await payload.create({ collection: 'media', data: { alt }, filePath, context: ctx })
    console.log(`   · media ${filename}`)
    return doc
  }

  /* ----------------------------- users ----------------------------- */
  const users = await payload.count({ collection: 'users' })
  if (users.totalDocs === 0) {
    const password = process.env.SEED_ADMIN_PASSWORD || 'Gracewood@2026!'
    await payload.create({
      collection: 'users',
      data: { name: 'Gracewood Admin', email: 'admin@gracewoodindustry.com', password, role: 'admin' },
    })
    console.log('   · admin user created: admin@gracewoodindustry.com')
  }

  /* -------------------------- site settings ------------------------- */
  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      brand: {
        siteName: 'Gracewood Industry',
        tagline: 'Precision-made interiors, direct from our factory.',
        defaultDescription:
          'Gracewood Industry designs and builds custom home interiors, modular kitchens, wardrobes and CNC-precision furniture — direct from our Nagercoil factory.',
      },
      contact: {
        primaryPhone: '+91 63740 43346',
        primaryPhoneE164: '+916374043346',
        whatsappNumber: '916374043346',
        whatsappMessage: "Hi Gracewood Industry, I'd like to discuss a home interior project.",
        email: 'info.gracewoodindustry@gmail.com',
        addressLines: ['26J, Rajjakamangalam Road', 'Chettikulam, Nagercoil', 'Tamil Nadu, India'],
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=26J%2C%20Rajjakamangalam%20Road%2C%20Chettikulam%2C%20Nagercoil',
        hours: 'Mon–Sat · 9:00 AM – 7:00 PM',
      },
      socials: { instagram: 'https://www.instagram.com/gracewood_industry' },
      trustStats: [
        { value: '5+', label: 'Years of experience', note: 'Serving homes across Kanyakumari district' },
        { value: '500+', label: 'Projects delivered', note: 'Homes, offices and commercial spaces' },
        { value: '0.1 mm', label: 'CNC precision', note: 'Cut, edged and bored on our own machines' },
        { value: '100%', label: 'Factory-direct', note: 'No dealers. No franchise markups.' },
      ],
      seo: {
        defaultTitle: 'Gracewood Industry | Factory-Direct Home Interiors in Nagercoil',
        titleTemplate: '%s | Gracewood Industry',
        defaultDescription:
          'Factory-direct home interiors in Nagercoil — modular kitchens, wardrobes and complete home interiors, precision-made on our own CNC machines. Free estimate and site measurement.',
      },
    },
  })
  await payload.updateGlobal({
    slug: 'lead-settings',
    context: ctx,
    data: {
      notificationEmails: ['info.gracewoodindustry@gmail.com'],
      responseSlaMinutes: 5,
      businessHours: 'Mon–Sat · 9:00 AM – 7:00 PM',
      autoReplyText:
        'Thank you for reaching out to Gracewood Industry. Our design consultant will call or WhatsApp you within 5 minutes during business hours (9 AM – 7 PM).',
    },
  })
  console.log('   · site settings & lead settings')

  /* ---------------------------- packages ---------------------------- */
  const existingPackages = await payload.count({ collection: 'packages' })
  if (existingPackages.totalDocs === 0) {
    for (const pkg of D.PACKAGES) {
      const hero = await ensureMedia(`package-${pkg.slug}`, pkg.title, 1400, 900, `${pkg.title} interior package — ${pkg.tagline}`)
      const detail = await ensureMedia(`package-${pkg.slug}-detail`, `${pkg.title} · Kitchen`, 1400, 900, `${pkg.title} package kitchen preview`)
      await payload.create({
        collection: 'packages',
        context: ctx,
        data: {
          ...pkg,
          heroImage: hero.id,
          gallery: [hero.id, detail.id],
        } as never,
      })
      console.log(`   · package ${pkg.title}`)
    }
  }

  /* ------------------------ product catalog ------------------------- */
  const existingCats = await payload.count({ collection: 'product-categories' })
  const catIds: Record<string, number> = {}
  if (existingCats.totalDocs === 0) {
    for (const room of D.ROOMS) {
      const hero = await ensureMedia(`room-${room.slug}`, room.name, 1000, 1250, `${room.name} interiors by Gracewood Industry`)
      const doc = await payload.create({
        collection: 'product-categories',
        context: ctx,
        data: {
          name: room.name,
          slug: room.slug,
          tagline: room.tagline,
          description: room.description,
          heroImage: hero.id,
          sortOrder: room.sortOrder,
          isActive: true,
        },
      })
      catIds[room.slug] = doc.id
      console.log(`   · room ${room.name}`)
    }
    for (const [i, t] of D.TYPES.entries()) {
      const doc = await payload.create({
        collection: 'product-categories',
        context: ctx,
        data: {
          name: t.name,
          slug: t.slug,
          parent: catIds[t.room],
          tagline: t.tagline,
          sortOrder: i + 1,
          isActive: true,
        },
      })
      catIds[t.slug] = doc.id
    }
    console.log(`   · ${D.TYPES.length} product types`)

    for (const [i, p] of D.PRODUCTS.entries()) {
      const cover = await ensureMedia(`product-${p.slug}`, p.name, 1100, 1100, `${p.name} by Gracewood Industry`)
      const alt = await ensureMedia(`product-${p.slug}-2`, `${p.name} · detail`, 1100, 1100, `${p.name} detail view`)
      await payload.create({
        collection: 'products',
        context: ctx,
        data: {
          name: p.name,
          slug: p.slug,
          category: catIds[p.type],
          shortDescription: p.shortDescription,
          description: p.description,
          gallery: [cover.id, alt.id],
          materials: p.materials,
          finishes: p.finishes,
          specs: p.specs,
          startingPrice: p.startingPrice ?? undefined,
          leadTimeDays: p.leadTimeDays,
          warranty: p.warranty,
          isFeatured: Boolean(p.isFeatured),
          sortOrder: i + 1,
          isActive: true,
        } as never,
      })
    }
    console.log(`   · ${D.PRODUCTS.length} products`)
  }

  /* ---------------------------- services ---------------------------- */
  const existingServices = await payload.count({ collection: 'services' })
  if (existingServices.totalDocs === 0) {
    for (const s of D.SERVICES) {
      const hero = await ensureMedia(`service-${s.slug}`, s.name, 1400, 900, `${s.name} at Gracewood Industry`)
      await payload.create({
        collection: 'services',
        context: ctx,
        data: {
          name: s.name,
          slug: s.slug,
          tagline: s.tagline,
          icon: s.icon,
          description: s.description,
          heroImage: hero.id,
          features: s.features,
          sortOrder: s.sortOrder,
          isActive: true,
        },
      })
    }
    console.log(`   · ${D.SERVICES.length} services`)
  }

  /* ---------------------- locations & showroom ---------------------- */
  const existingLocations = await payload.count({ collection: 'locations' })
  const locationIds: Record<string, number> = {}
  if (existingLocations.totalDocs === 0) {
    for (const loc of D.LOCATIONS) {
      const hero = await ensureMedia(`location-${loc.slug}`, loc.city, 1400, 900, `Home interiors in ${loc.city} by Gracewood Industry`)
      const doc = await payload.create({
        collection: 'locations',
        context: ctx,
        data: {
          city: loc.city,
          slug: loc.slug,
          state: loc.state,
          tagline: loc.tagline,
          heroImage: hero.id,
          intro: loc.intro,
          description: loc.description,
          whyChooseUs: loc.whyChooseUs,
          areasServed: loc.areasServed,
          sortOrder: loc.sortOrder,
          isServiceArea: loc.isServiceArea,
          isActive: true,
        },
      })
      locationIds[loc.slug] = doc.id
    }
    // nearby links
    const nagercoil = locationIds['nagercoil']
    for (const [slug, id] of Object.entries(locationIds)) {
      const nearby = Object.entries(locationIds)
        .filter(([s]) => s !== slug)
        .map(([, otherId]) => otherId)
      await payload.update({
        collection: 'locations',
        id,
        context: ctx,
        data: { nearbyLocations: slug === 'nagercoil' ? nearby : [nagercoil, ...nearby.filter((n) => n !== nagercoil)].slice(0, 2) },
      })
      void id
    }
    const cover = await ensureMedia('showroom-nagercoil', 'Gracewood Factory & Experience Centre', 1400, 900, 'Gracewood Industry factory and experience centre in Chettikulam, Nagercoil')
    const g2 = await ensureMedia('showroom-nagercoil-2', 'Experience centre · Materials', 1400, 900, 'Material and finish samples at Gracewood Industry')
    await payload.create({
      collection: 'showrooms',
      context: ctx,
      data: {
        ...D.SHOWROOM,
        location: locationIds['nagercoil'],
        coverImage: cover.id,
        gallery: [cover.id, g2.id],
        isActive: true,
      } as never,
    })
    console.log(`   · ${D.LOCATIONS.length} locations + Nagercoil showroom`)
  }

  /* -------------------------- testimonials -------------------------- */
  const existingTestimonials = await payload.count({ collection: 'testimonials' })
  const testimonialIds: Record<string, number> = {}
  if (existingTestimonials.totalDocs === 0) {
    for (const t of D.TESTIMONIALS) {
      const doc = await payload.create({
        collection: 'testimonials',
        context: ctx,
        data: {
          ...t,
          isApproved: true,
          isFeatured: true,
          verified: false,
        } as never,
      })
      testimonialIds[t.slug] = doc.id
    }
    console.log(`   · ${D.TESTIMONIALS.length} testimonials (sample content)`)

    /* ---------------------------- projects --------------------------- */
    const packages = await payload.find({ collection: 'packages', limit: 10, depth: 0 })
    const pkgBySlug: Record<string, number> = {}
    packages.docs.forEach((p) => (pkgBySlug[p.slug] = p.id))
    const testimonialByCity: Record<string, number> = {
      Nagercoil: testimonialIds['priya-karthik'],
      Kanyakumari: testimonialIds['abdul-rahman'],
      Tirunelveli: testimonialIds['dr-lakshmi'],
    }
    for (const p of D.PROJECTS) {
      const hero = await ensureMedia(`project-${p.slug}`, p.title, 1400, 1050, `${p.title} — ${p.bhk} ${p.style} interiors in ${p.city}`)
      const before = await ensureMedia(`project-${p.slug}-before`, `${p.title} · Before`, 1400, 1050, `${p.title} before interiors`)
      const g1 = await ensureMedia(`project-${p.slug}-gallery-1`, `${p.city} · Kitchen`, 1200, 900, `${p.title} kitchen`)
      const g2 = await ensureMedia(`project-${p.slug}-gallery-2`, `${p.city} · Bedroom`, 1200, 900, `${p.title} bedroom`)
      const doc = await payload.create({
        collection: 'projects',
        context: ctx,
        data: {
          title: p.title,
          slug: p.slug,
          client: p.client,
          city: p.city,
          propertyType: p.propertyType,
          bhk: p.bhk,
          areaSqft: p.areaSqft,
          style: p.style,
          budgetBand: p.budgetBand,
          startDate: p.startDate,
          handoverDate: p.handoverDate,
          scope: p.scope,
          challenge: p.challenge,
          approach: p.approach,
          outcome: p.outcome,
          materials: p.materials,
          heroImage: hero.id,
          beforeImage: before.id,
          afterImage: hero.id,
          gallery: [
            { image: g1.id, caption: 'Modular kitchen with tall units', room: 'Kitchen' },
            { image: g2.id, caption: 'Bedroom wardrobe and headboard', room: 'Bedroom' },
          ],
          packageUsed: pkgBySlug['signature'],
          testimonial: testimonialByCity[p.city],
          isFeatured: p.isFeatured,
          isActive: true,
        } as never,
      })
      // link testimonial back to the project
      const tId = testimonialByCity[p.city]
      if (tId) {
        await payload.update({ collection: 'testimonials', id: tId, context: ctx, data: { project: doc.id } }).catch(() => undefined)
      }
    }
    console.log(`   · ${D.PROJECTS.length} projects (sample content)`)
  }

  /* -------------------------- gallery albums ------------------------ */
  const existingAlbums = await payload.count({ collection: 'gallery-albums' })
  if (existingAlbums.totalDocs === 0) {
    for (const [ai, album] of D.GALLERY_ALBUMS.entries()) {
      const images: { image: number; caption: string; room: string; style: string; city: string }[] = []
      for (const [ii, item] of album.items.entries()) {
        const m = await ensureMedia(`gallery-${album.slug}-${ii + 1}`, item.room, 1200, 1500, item.caption)
        images.push({ image: m.id, caption: item.caption, room: item.room, style: item.style, city: item.city })
      }
      await payload.create({
        collection: 'gallery-albums',
        context: ctx,
        data: {
          title: album.title,
          slug: album.slug,
          albumType: album.albumType,
          description: album.description,
          cover: images[0]?.image,
          images,
          sortOrder: ai + 1,
          isActive: true,
        } as never,
      })
    }
    console.log(`   · ${D.GALLERY_ALBUMS.length} gallery albums`)
  }

  /* ------------------------------- FAQs ----------------------------- */
  const existingFaqs = await payload.count({ collection: 'faqs' })
  if (existingFaqs.totalDocs === 0) {
    for (const f of D.FAQS) {
      await payload.create({ collection: 'faqs', context: ctx, data: { ...f, isActive: true } as never })
    }
    console.log(`   · ${D.FAQS.length} FAQs`)
  }

  /* ------------------------------- blog ----------------------------- */
  const existingPosts = await payload.count({ collection: 'blog-posts' })
  if (existingPosts.totalDocs === 0) {
    const author = await payload.create({
      collection: 'authors',
      context: ctx,
      data: D.AUTHOR,
    })
    const catIdsBlog: Record<string, number> = {}
    for (const c of D.BLOG_CATEGORIES) {
      const doc = await payload.create({ collection: 'blog-categories', context: ctx, data: c })
      catIdsBlog[c.slug] = doc.id
    }
    const faqDocs = await payload.find({ collection: 'faqs', limit: 50, depth: 0 })
    for (const [i, post] of D.BLOG_POSTS.entries()) {
      const hero = await ensureMedia(`blog-${post.slug}`, post.title.length > 38 ? post.title.slice(0, 36) + '…' : post.title, 1400, 900, post.title)
      const linkedFaqs = (post.faqQuestions || [])
        .map((q) => faqDocs.docs.find((f) => f.question === q)?.id)
        .filter((id): id is number => Boolean(id))
      await payload.create({
        collection: 'blog-posts',
        context: ctx,
        data: {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          quickAnswer: post.quickAnswer,
          keyTakeaways: post.keyTakeaways,
          faqs: linkedFaqs,
          author: author.id,
          category: catIdsBlog[post.category],
          heroImage: hero.id,
          content: post.content,
          publishedAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(),
          readTimeMinutes: post.readTimeMinutes,
          isFeatured: post.isFeatured,
          _status: 'published',
        } as never,
      })
    }
    console.log(`   · ${D.BLOG_POSTS.length} blog posts, ${D.BLOG_CATEGORIES.length} categories`)
  }

  /* ------------------------------- jobs ----------------------------- */
  const existingJobs = await payload.count({ collection: 'jobs' })
  if (existingJobs.totalDocs === 0) {
    for (const j of D.JOBS) {
      await payload.create({
        collection: 'jobs',
        context: ctx,
        data: { ...j, isActive: true, postedAt: new Date().toISOString() } as never,
      })
    }
    console.log(`   · ${D.JOBS.length} jobs`)
  }

  /* ------------------------------ pages ----------------------------- */
  const existingPages = await payload.count({ collection: 'pages' })
  if (existingPages.totalDocs === 0) {
    for (const p of D.PAGES) {
      const hero = await ensureMedia(`page-${p.slug}`, p.heroHeading.length > 34 ? p.heroHeading.slice(0, 32) + '…' : p.heroHeading, 1600, 800, p.title)
      await payload.create({
        collection: 'pages',
        context: ctx,
        data: { ...p, heroImage: hero.id, isActive: true, _status: 'published' } as never,
      })
    }
    console.log(`   · ${D.PAGES.length} pages`)
  }

  /* ---------------------------- redirects --------------------------- */
  const existingRedirects = await payload.count({ collection: 'redirects' })
  if (existingRedirects.totalDocs === 0) {
    for (const r of D.REDIRECTS) {
      await payload.create({ collection: 'redirects', context: ctx, data: { ...r, isActive: true } as never })
    }
    console.log(`   · ${D.REDIRECTS.length} redirects`)
  }

  console.log('✅ Seed complete.')
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Seed failed', err)
  process.exit(1)
})
