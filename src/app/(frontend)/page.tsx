import { ArrowRight, Check } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AutoRail } from '@/components/home/AutoRail'
import { CompletionSteps } from '@/components/home/CompletionSteps'
import { HeroSlider, type HeroSlide } from '@/components/home/HeroSlider'
import { HomeVideoBand } from '@/components/home/HomeVideoBand'
import { StatCircles } from '@/components/home/StatCircles'
import { TestimonialCarousel } from '@/components/home/TestimonialCarousel'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SmartImage } from '@/components/ui/SmartImage'
import {
  getBlogPosts,
  getGalleryAlbums,
  getPackages,
  getProjects,
  getRooms,
  getSiteSettings,
  getTestimonials,
  getVideos,
  one,
} from '@/lib/data'
import { cn, formatDate, formatLakh, initials, normalizeMediaUrl, savingPercent } from '@/lib/format'
import { buildMetadata, itemListSchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings()
  return buildMetadata({
    title: site.seo.defaultTitle,
    description: site.seo.defaultDescription || site.description,
    path: '/',
    image: site.seo.defaultOgImage,
  })
}

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [site, packages, rooms, projects, testimonials, blog, albums, videos] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getProjects(),
    getTestimonials(),
    getBlogPosts({ limit: 4 }),
    getGalleryAlbums(),
    getVideos(),
  ])

  const featuredTestimonials = (testimonials.filter((t) => t.isFeatured).length ? testimonials.filter((t) => t.isFeatured) : testimonials).slice(0, 6)
  const testimonialItems = featuredTestimonials.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.authorName,
    initials: initials(t.authorName),
    photoUrl: normalizeMediaUrl(one(t.photo)?.url),
    quote: t.quote,
  }))

  const cheapest = [...packages].sort((a, b) => a.offerPrice - b.offerPrice)[0]
  const lowestLabel = formatLakh(cheapest?.offerPrice ?? 565000)

  const roomBySlug = (slug: string) => rooms.find((r) => r.slug === slug)
  const kitchen = roomBySlug('kitchen') ?? rooms[0]
  const bedroom = roomBySlug('bedroom') ?? rooms[1]
  const living = roomBySlug('living-room') ?? rooms[2]
  const dining = roomBySlug('dining-room') ?? rooms[3]

  const factoryAlbum = albums.find((a) => a.albumType === 'factory')
  const factoryImages = (factoryAlbum?.images || []).map((i) => one(i.image)).filter(Boolean).slice(0, 2)
  const interiorImage = one(projects[0]?.heroImage) ?? one(kitchen?.heroImage) ?? site.heroImage
  const editorialFactoryImage = factoryImages[0] ?? one(kitchen?.heroImage) ?? site.heroImage

  const projectsStat = site.trustStats.find((s) => /project/i.test(s.label))?.value || '500+'
  const stats = [...site.trustStats]
  const extras = [
    { value: '40 Days', label: 'Project completion', note: null as string | null },
    { value: 'Lifelong', label: 'Service support', note: null as string | null },
  ]
  for (const extra of extras) {
    if (stats.length < 6) stats.push(extra)
  }

  const featuredMp4 =
    videos.find((v) => v.source === 'mp4' && v.videoUrl && (v.orientation ?? 'landscape') === 'landscape') ??
    videos.find((v) => v.source === 'mp4' && v.videoUrl) ??
    null
  const instagramUrl = site.instagram || 'https://www.instagram.com/gracewood_industry/'

  const slides: HeroSlide[] = [
    {
      image: interiorImage ?? site.heroImage,
      title: 'Factory-made interiors, built to fit your home.',
      badge: `Starting at ${lowestLabel}*`,
      note: '*T&C Apply',
      href: '/offers',
    },
    {
      image: site.heroImage ?? one(kitchen?.heroImage),
      title: 'Spaces that feel like you — designed, built and installed by one team.',
      badge: 'Book a Free Consultation',
      note: 'Free site measurement across Kanyakumari, Tirunelveli & Thiruvananthapuram',
      href: '/contact',
    },
    {
      image: one(kitchen?.heroImage) ?? site.heroImage,
      title: 'Modular kitchens, wardrobes & complete home interiors. Honest, itemised pricing.',
      badge: 'Get a Free Estimate',
      note: 'Transparent factory-direct pricing with EMI options',
      href: '/estimate',
    },
  ]

  const homeGraph: Record<string, unknown>[] = [
    itemListSchema(
      packages.slice(0, 3).map((p) => ({ name: `${p.title} — ${p.bhk} interior package`, url: `/offers/${p.slug}`, description: p.tagline })),
      'Gracewood Industry package offers',
    ),
  ]

  const mosaic = [
    {
      room: kitchen,
      label: 'Kitchen',
      slug: 'kitchen',
      cls: 'col-span-2 h-[210px] sm:h-[270px] lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:h-auto',
      titleCls: 'text-[34px] sm:text-[46px] lg:text-[54px] xl:text-[64px]',
    },
    {
      room: bedroom,
      label: 'Bedroom',
      slug: 'bedroom',
      cls: 'h-[156px] sm:h-[196px] lg:col-start-1 lg:row-start-2 lg:h-auto',
      titleCls: 'text-[24px] sm:text-[32px] lg:text-[36px] xl:text-[44px]',
    },
    {
      room: living,
      label: 'Living',
      slug: 'living-room',
      cls: 'h-[156px] sm:h-[196px] lg:col-start-2 lg:row-start-2 lg:h-auto',
      titleCls: 'text-[24px] sm:text-[32px] lg:text-[36px] xl:text-[44px]',
    },
    {
      room: dining,
      label: 'Dining',
      slug: 'dining-room',
      cls: 'col-span-2 h-[210px] sm:h-[270px] lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:h-auto',
      titleCls: 'text-[34px] sm:text-[46px] lg:text-[52px] xl:text-[64px]',
    },
  ]

  return (
    <>
      <JsonLd id="home-schema" data={homeGraph} />

      {/* ============================== HERO ============================== */}
      <HeroSlider slides={slides} />

      {/* ============================= STATS ============================== */}
      <section aria-labelledby="home-stats-heading" className="bg-white pb-4 pt-9 md:pb-5 md:pt-12">
        <div className="container-page">
          <Reveal direction="up" distance={40} duration={0.6}>
            <h2
              id="home-stats-heading"
              className="text-center font-display text-[21px] font-normal uppercase leading-tight text-black sm:text-[25px] lg:text-[28px]"
            >
              Professional Home Interior Design Company
            </h2>
          </Reveal>
          <StatCircles stats={stats.slice(0, 6)} />
        </div>
      </section>

      {/* =========================== PACKAGE OFFERS =========================== */}
      {packages.length ? (
        <section id="offers" aria-labelledby="offers-heading" className="bg-white pb-8 pt-8 md:pb-11 md:pt-10">
          <div className="container-page">
            <Reveal direction="up" distance={50} duration={0.6}>
              <h2 id="offers-heading" className="dl-heading">
                <span>Package Offers</span>
              </h2>
            </Reveal>
            <AutoRail className="lg:gap-7">
              {packages.slice(0, 3).map((pkg, i) => {
                const save = savingPercent(pkg.originalPrice, pkg.offerPrice)
                return (
                  <Reveal key={pkg.id} direction="up" delay={i * 0.12} distance={70} duration={0.65} className="h-full">
                    <Link
                      href={`/offers/${pkg.slug}`}
                      className="group flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.16)]"
                    >
                      <div className="pack-shine relative aspect-[536/358] overflow-hidden bg-[#2b172c]">
                        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">
                          <SmartImage
                            media={pkg.heroImage}
                            label={pkg.title}
                            seed={pkg.slug}
                            sizes="(min-width: 1024px) 33vw, 84vw"
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden="true" />
                        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex min-h-[84px] w-fit min-w-[210px] max-w-[84%] flex-col items-center justify-center bg-white/70 px-5 py-2.5 text-center uppercase text-black">
                          {pkg.eyebrow ? <span className="text-[13px] font-light leading-snug sm:text-[15px]">{pkg.eyebrow}</span> : null}
                          <h3 className="mt-0.5 text-[23px] font-medium leading-tight tracking-[0.01em] text-black sm:text-[27px]">{pkg.title}</h3>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col px-4 pb-6 pt-5 text-center">
                        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                          <span className="text-[13px] uppercase tracking-[0.04em] text-[#4c4c4c] xl:text-[15px]">Offer</span>
                          <span className="text-[18px] text-[#4c4c4c] line-through decoration-1 xl:text-[21px]">{formatLakh(pkg.originalPrice)}</span>
                          <span className="text-[22px] font-semibold text-[#814882] xl:text-[25px]">{formatLakh(pkg.offerPrice)}*</span>
                        </div>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#4c4c4c]">{pkg.tagline}</p>
                        <p className="mt-1 text-[12px] text-[#818285]">
                          {pkg.bhk}
                          {pkg.people ? ` · ${pkg.people}` : ''}
                          {save ? ` · Save ${save}%` : ''}
                        </p>
                        <span className="mt-4 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#814882]">
                          View Package <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                )
              })}
            </AutoRail>
            <Reveal direction="up" delay={0.15} distance={40} duration={0.55} className="mt-7 flex justify-center">
              <Link
                href="/offers"
                className="inline-flex h-11 items-center justify-center rounded-[8px] border border-evergreen px-6 text-[13px] font-medium uppercase tracking-[0.06em] text-evergreen transition-all duration-300 hover:bg-evergreen hover:text-white"
              >
                Compare All Packages
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ============================ WHAT WE DO ============================ */}
      <section id="what-we-do" aria-labelledby="what-we-do-heading" className="bg-white pb-10 pt-6 md:pb-14 md:pt-8">
        <div className="container-page">
          <Reveal direction="up" distance={50} duration={0.6}>
            <h2 id="what-we-do-heading" className="dl-heading">
              <span>What We Do</span>
            </h2>
          </Reveal>
          <div className="grid grid-cols-2 gap-[6px] lg:h-[640px] lg:grid-cols-3 lg:grid-rows-2 xl:h-[700px]">
            {mosaic.map((tile, i) => (
              <Reveal
                key={tile.slug}
                direction="up"
                delay={i * 0.1}
                distance={70}
                duration={0.65}
                className={cn('group relative overflow-hidden bg-white', tile.cls)}
              >
                <Link href={`/products/${tile.slug}`} className="relative block h-full w-full">
                  <span className="absolute inset-0 transition-all duration-500 ease-out group-hover:scale-110 group-hover:opacity-20">
                    <SmartImage
                      media={tile.room?.heroImage}
                      label={tile.room?.name ?? tile.label}
                      seed={tile.slug}
                      sizes="(min-width: 1024px) 55vw, 100vw"
                    />
                  </span>
                  <span
                    className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent transition-opacity duration-500 group-hover:opacity-0"
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      'absolute inset-0 flex items-center justify-center px-3 text-center font-display font-black uppercase tracking-[0.03em] text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)] transition-all duration-500 group-hover:text-[#814882] group-hover:drop-shadow-none',
                      tile.titleCls,
                    )}
                  >
                    {tile.label}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal direction="up" delay={0.1} distance={40} duration={0.55} className="mt-7 flex justify-center md:mt-8">
            <ButtonLink
              href="/contact"
              variant="primary"
              className="h-auto min-h-[42px] max-w-full whitespace-normal px-5 py-2.5 text-center text-[13px] leading-snug"
            >
              Talk to Our Design Consultant
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* ======================== PROCESS / COMPLETION ======================== */}
      <section aria-labelledby="completion-heading" className="bg-white pb-10 pt-6 md:pb-14 md:pt-8">
        <div className="container-page">
          <Reveal direction="up" distance={50} duration={0.6}>
            <h2 id="completion-heading" className="dl-heading dl-heading-lg">
              <span>
                Project Completion in <span className="accent">40 Working Days*</span>
              </span>
            </h2>
          </Reveal>
          <Reveal direction="up" distance={60} duration={0.65}>
            <CompletionSteps />
          </Reveal>
          <Reveal direction="up" delay={0.1} distance={30} duration={0.5}>
            <p className="mt-6 text-center text-[11px] text-[#818285]">
              *Indicative timeline for standard 2BHK &amp; 3BHK packages; final schedule depends on scope, site readiness and material selection.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ======================= EDITORIAL FEATURE ROWS ======================= */}
      <section aria-label="About Gracewood Industry" className="bg-white py-8 md:py-12">
        <div className="container-page space-y-10 md:space-y-16">
          <div className="grid items-center gap-7 lg:grid-cols-[0.94fr_1.06fr] lg:gap-14">
            <Reveal direction="up" distance={80} duration={0.7}>
              <h2 className="dl-heading-left">Contemporary Home Interior Designers and Contractors in Nagercoil</h2>
              <div className="mt-4 space-y-4 text-[14.5px] leading-[1.78] text-[#4c4c4c] md:text-[15px]">
                <p>
                  Gracewood Industry is a factory-direct home interior company in Chettikulam, Nagercoil, designing and building complete
                  interiors across Kanyakumari, Tirunelveli and Thiruvananthapuram. From modular kitchens and fitted wardrobes to TV
                  units, pooja units and full-home woodwork, every panel is cut on our own CNC machines to 0.1 mm precision.
                </p>
                <p>
                  With in-house design, manufacturing and installation, there are no middlemen and no franchise markups. You get a clear,
                  itemised quote, factory-finished modules and one accountable team from the first site visit to final handover.
                </p>
              </div>
              <ButtonLink href="/contact" variant="primary" className="mt-6 h-[42px] px-6 text-[13px]">
                Book a Free Consultation
              </ButtonLink>
            </Reveal>
            <Reveal direction="up" delay={0.12} distance={90} duration={0.75} className="group relative aspect-[4/3] overflow-hidden bg-sand">
              <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                <SmartImage
                  media={interiorImage}
                  label="Gracewood kitchen interior"
                  seed="editorial-interiors"
                  sizes="(min-width: 1024px) 55vw, 100vw"
                />
              </div>
            </Reveal>
          </div>

          <div className="grid items-center gap-7 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
            <Reveal direction="up" delay={0.05} distance={90} duration={0.75} className="group relative aspect-[4/3] overflow-hidden bg-[#2b172c]">
              <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                <SmartImage
                  media={editorialFactoryImage}
                  label="Gracewood factory team"
                  seed="editorial-factory"
                  sizes="(min-width: 1024px) 55vw, 100vw"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden="true" />
              <p className="absolute inset-x-0 bottom-5 px-5 text-center text-[20px] font-semibold uppercase tracking-[0.03em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] md:bottom-7 md:text-[27px]">
                Own Factory. Own Team.
              </p>
            </Reveal>
            <Reveal direction="up" delay={0.15} distance={80} duration={0.7}>
              <h2 className="dl-heading-left">Custom-made Home Interiors</h2>
              <div className="mt-4 space-y-4 text-[14.5px] leading-[1.78] text-[#4c4c4c] md:text-[15px]">
                <p>
                  Every home is different, so every Gracewood interior is made to measure. Choose your layouts, materials, finishes and
                  hardware — our designers turn them into detailed drawings and a transparent itemised quote before anything is cut.
                </p>
                <p>
                  Your kitchen, wardrobes and furniture are then produced at our Nagercoil factory, quality-checked at every stage and
                  installed by our own assembly team. One team, one clear process, from first sketch to handover.
                </p>
              </div>
              <ButtonLink href="/contact" variant="primary" className="mt-6 h-[42px] px-6 text-[13px]">
                Book a Free Consultation
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================== TESTIMONIALS =========================== */}
      {featuredTestimonials.length ? (
        <section aria-labelledby="customers-heading" className="bg-white py-8 md:py-14">
          <div className="container-page">
            <Reveal direction="up" distance={50} duration={0.6}>
              <h2
                id="customers-heading"
                className="text-center font-display text-[24px] font-normal uppercase leading-tight text-black sm:text-[28px] lg:text-[31px]"
              >
                <span className="font-medium text-[#814882]">{projectsStat}</span> Satisfied Customers
              </h2>
            </Reveal>
            <TestimonialCarousel items={testimonialItems} />
          </div>
        </section>
      ) : null}

      {/* ====================== OPTIONAL VIDEO BAND ======================= */}
      {featuredMp4 ? (
        <HomeVideoBand
          title={featuredMp4.title}
          description={featuredMp4.description}
          posterUrl={normalizeMediaUrl(featuredMp4.posterUrl) || featuredMp4.posterUrl || null}
          videoUrl={normalizeMediaUrl(featuredMp4.videoUrl) || featuredMp4.videoUrl || ''}
          instagramUrl={featuredMp4.instagramUrl || instagramUrl}
          duration={featuredMp4.duration}
        />
      ) : videos.length ? (
        <section aria-label="Gracewood videos" className="relative isolate h-[260px] overflow-hidden bg-[#2b172c] md:h-[400px]">
          <div className="absolute inset-0">
            <SmartImage
              media={factoryImages[1] ?? factoryImages[0] ?? interiorImage}
              label="Inside the Gracewood factory"
              seed="video-band"
              sizes="100vw"
            />
          </div>
          <div className="absolute inset-0 bg-black/45" aria-hidden="true" />
          <Link href="/videos" className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white">
            <span className="grid size-[74px] place-items-center rounded-full bg-white/95 text-[#814882] shadow-[0_8px_30px_rgba(0,0,0,0.3)] transition-transform hover:scale-105">
              <span className="ml-1 block size-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-[#814882]" aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium uppercase tracking-[0.22em]">Watch Our Story</span>
          </Link>
        </section>
      ) : null}

      {/* ============================= FACTORY ============================= */}
      <section aria-labelledby="factory-heading" className="bg-[#f8f8f8] py-11 md:py-20">
        <div className="container-page grid items-center gap-9 lg:grid-cols-12 lg:gap-10">
          <Reveal direction="up" distance={80} duration={0.7} className="lg:col-span-5">
            <h2 id="factory-heading" className="dl-heading-left">
              Large Modular Furniture Factories
            </h2>
            <div className="mt-4 space-y-4 text-[14px] leading-[1.78] text-[#4c4c4c] md:text-[15px]">
              <p>
                At Gracewood, we design and manufacture high-quality furniture and interior modules at our own facility in Chettikulam,
                Nagercoil. Our factory is equipped for precise panel processing — cold press, nesting, edge banding and side boring —
                so every cabinet, wardrobe and kitchen unit is built to exact measurement.
              </p>
              <p>
                From raw board to finished module, our team runs multi-stage quality checks before dispatch. Because we control design,
                production and installation under one roof, your interiors are delivered on schedule and finished to last.
              </p>
            </div>
            <ul className="mt-5 space-y-2.5 text-[14px] text-[#4c4c4c]">
              {['0.1 mm CNC cutting precision', 'Own factory & installation team in Nagercoil', 'No middlemen. No franchise markups.'].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-[#814882]" aria-hidden="true" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/contact"
              variant="primary"
              className="mt-6 h-auto min-h-[42px] max-w-full whitespace-normal px-5 py-2.5 text-center text-[13px] leading-snug"
            >
              Contact for Customized Home Interiors
            </ButtonLink>
          </Reveal>

          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-7">
            {[factoryImages[0] ?? one(kitchen?.heroImage), factoryImages[1] ?? one(bedroom?.heroImage)].map((img, i) => (
              <Reveal
                key={i}
                direction="up"
                delay={0.12 + i * 0.12}
                distance={90}
                duration={0.75}
                className={cn(
                  'group relative aspect-square overflow-hidden bg-white shadow-[0_6px_24px_rgba(0,0,0,0.08)]',
                  i === 1 && 'mt-6 lg:mt-10',
                )}
              >
                <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                  <SmartImage
                    media={img}
                    label={i === 0 ? 'CNC production unit' : 'Assembly and finishing unit'}
                    seed={`factory-unit-${i}`}
                    sizes="(min-width: 1024px) 28vw, 50vw"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden="true" />
                <p className="absolute bottom-3 right-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white md:text-[12px]">
                  {i === 0 ? 'Unit 1 · CNC' : 'Unit 2 · Assembly'}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== BLOGS ============================== */}
      {blog.docs.length ? (
        <section aria-labelledby="blogs-heading" className="bg-white py-11 md:py-20">
          <div className="container-page">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4 overflow-x-clip md:mb-9">
              <Reveal direction="right" distance={80} duration={0.65}>
                <h2 id="blogs-heading" className="dl-heading-left">
                  Latest Blogs
                </h2>
              </Reveal>
              <Reveal direction="left" distance={80} duration={0.65}>
                <Link href="/blog" className="dl-outline-btn">
                  View All Blog
                </Link>
              </Reveal>
            </div>
            <AutoRail>
              {blog.docs.slice(0, 3).map((post, i) => (
                <Reveal key={post.id} direction="up" delay={i * 0.12} distance={70} duration={0.65} className="h-full">
                  <Link href={`/blog/${post.slug}`} className="group block h-full">
                    <div className="relative aspect-[16/10] overflow-hidden bg-sand">
                      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.08]">
                        <SmartImage
                          media={post.heroImage}
                          label={post.title}
                          seed={post.slug}
                          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        />
                      </div>
                    </div>
                    <h3 className="mt-4 text-[16px] font-normal leading-snug text-[#1c1c1c] transition-colors duration-300 group-hover:text-[#814882] lg:text-[19px]">
                      {post.title}
                    </h3>
                    <div className="mt-3 flex items-center justify-between border-t border-[#e6e6e6] pt-3 text-[12.5px] text-[#4c4c4c]">
                      <span>{formatDate(post.publishedAt)}</span>
                      {post.readTimeMinutes ? <span>{post.readTimeMinutes} min read</span> : null}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </AutoRail>
          </div>
        </section>
      ) : null}
    </>
  )
}
