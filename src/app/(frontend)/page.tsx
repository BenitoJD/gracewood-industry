import { ArrowRight, Check, Play } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CompletionSteps } from '@/components/home/CompletionSteps'
import { HeroSlider, type HeroSlide } from '@/components/home/HeroSlider'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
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

  const featuredTestimonials = (testimonials.filter((t) => t.isFeatured).length ? testimonials.filter((t) => t.isFeatured) : testimonials).slice(0, 4)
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
      badge: 'Book a Free Design Consultation',
      note: 'Free site measurement across Kanyakumari, Tirunelveli & Thiruvananthapuram',
      href: '/contact',
    },
    {
      image: one(kitchen?.heroImage) ?? site.heroImage,
      title: 'Modular kitchens, wardrobes & complete home interiors. Honest, itemised pricing.',
      badge: 'Get Your Free Estimate in Under a Minute',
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
          <h2
            id="home-stats-heading"
            className="text-center font-display text-[21px] font-normal uppercase leading-tight text-black sm:text-[25px] lg:text-[28px]"
          >
            Professional Home Interior Design Company
          </h2>
          <ul className="mx-auto mt-6 grid max-w-[1180px] grid-cols-2 justify-items-center gap-x-3 gap-y-5 min-[480px]:grid-cols-3 lg:mt-9 lg:flex lg:flex-nowrap lg:items-center lg:justify-between lg:gap-2">
            {stats.slice(0, 6).map((stat) => (
              <li
                key={`${stat.value}-${stat.label}`}
                className="flex size-[108px] flex-col items-center justify-center rounded-full border border-[#e2e2e2] bg-white px-2 text-center transition-shadow hover:shadow-[0_4px_18px_rgba(0,0,0,0.08)] sm:size-[116px] lg:size-[116px] xl:size-[134px]"
              >
                <span className="text-[15px] font-medium uppercase leading-tight text-[#814882] sm:text-[17px] xl:text-[20px]">
                  {stat.value}
                </span>
                <span className="mt-0.5 text-[11px] leading-tight text-black sm:text-[12px] xl:text-[13px]">{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* =========================== PACKAGE OFFERS =========================== */}
      {packages.length ? (
        <section id="offers" aria-labelledby="offers-heading" className="bg-white pb-8 pt-8 md:pb-11 md:pt-10">
          <div className="container-page">
            <h2 id="offers-heading" className="dl-heading">
              <span>Package Offers</span>
            </h2>
            <div className="snap-rail lg:gap-7">
              {packages.slice(0, 3).map((pkg) => {
                const save = savingPercent(pkg.originalPrice, pkg.offerPrice)
                return (
                  <Link
                    key={pkg.id}
                    href={`/offers/${pkg.slug}`}
                    className="group flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_10px_36px_rgba(0,0,0,0.16)]"
                  >
                    <div className="relative aspect-[536/358] overflow-hidden bg-[#2b172c]">
                      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]">
                        <SmartImage
                          media={pkg.heroImage}
                          label={pkg.title}
                          seed={pkg.slug}
                          sizes="(min-width: 1024px) 33vw, 84vw"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden="true" />
                      <div className="absolute inset-x-0 bottom-0 mx-auto flex min-h-[84px] w-fit min-w-[210px] max-w-[84%] flex-col items-center justify-center bg-white/70 px-5 py-2.5 text-center uppercase text-black">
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
                        View Package <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
            <div className="mt-7 flex justify-center">
              <Link
                href="/offers"
                className="inline-flex h-11 items-center justify-center rounded-[8px] border border-evergreen px-6 text-[13px] font-medium uppercase tracking-[0.06em] text-evergreen transition-colors hover:bg-evergreen hover:text-white"
              >
                Compare All Packages
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* ============================ WHAT WE DO ============================ */}
      <section id="what-we-do" aria-labelledby="what-we-do-heading" className="bg-white pb-10 pt-6 md:pb-14 md:pt-8">
        <div className="container-page">
          <h2 id="what-we-do-heading" className="dl-heading">
            <span>What We Do</span>
          </h2>
          <div className="grid grid-cols-2 gap-[6px] lg:h-[640px] lg:grid-cols-3 lg:grid-rows-2 xl:h-[700px]">
            {mosaic.map((tile) => (
              <Link
                key={tile.slug}
                href={`/products/${tile.slug}`}
                className={cn('group relative block overflow-hidden bg-[#2b172c]', tile.cls)}
              >
                <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                  <SmartImage
                    media={tile.room?.heroImage}
                    label={tile.room?.name ?? tile.label}
                    seed={tile.slug}
                    sizes="(min-width: 1024px) 55vw, 100vw"
                  />
                </span>
                <span className="absolute inset-0 bg-black/30 transition-colors duration-300 group-hover:bg-[#814882]/45" aria-hidden="true" />
                <span
                  className={cn(
                    'absolute inset-0 flex items-center justify-center px-3 text-center font-display font-black uppercase tracking-[0.03em] text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]',
                    tile.titleCls,
                  )}
                >
                  {tile.label}
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-7 flex justify-center md:mt-8">
            <ButtonLink
              href="/contact"
              variant="primary"
              className="h-auto min-h-[42px] max-w-full whitespace-normal px-5 py-2.5 text-center text-[13px] leading-snug"
            >
              Talk to Our Design Consultant
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ======================== PROCESS / COMPLETION ======================== */}
      <section aria-labelledby="completion-heading" className="bg-white pb-10 pt-6 md:pb-14 md:pt-8">
        <div className="container-page">
          <h2 id="completion-heading" className="dl-heading dl-heading-lg">
            <span>
              Project Completion in <span className="accent">40 Working Days*</span>
            </span>
          </h2>
          <CompletionSteps />
          <p className="mt-6 text-center text-[11px] text-[#818285]">
            *Indicative timeline for standard 2BHK &amp; 3BHK packages; final schedule depends on scope, site readiness and material selection.
          </p>
        </div>
      </section>

      {/* ======================= EDITORIAL FEATURE ROWS ======================= */}
      <section aria-label="About Gracewood Industry" className="bg-white py-8 md:py-12">
        <div className="container-page space-y-10 md:space-y-16">
          <div className="grid items-center gap-7 lg:grid-cols-[0.94fr_1.06fr] lg:gap-14">
            <div>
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
            </div>
            <div className="relative aspect-[4/3] overflow-hidden bg-sand">
              <SmartImage
                media={interiorImage}
                label="Gracewood kitchen interior"
                seed="editorial-interiors"
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
            </div>
          </div>

          <div className="grid items-center gap-7 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#2b172c]">
              <SmartImage
                media={editorialFactoryImage}
                label="Gracewood factory team"
                seed="editorial-factory"
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden="true" />
              <p className="absolute inset-x-0 bottom-5 px-5 text-center text-[20px] font-semibold uppercase tracking-[0.03em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] md:bottom-7 md:text-[27px]">
                Own Factory. Own Team.
              </p>
            </div>
            <div>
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
            </div>
          </div>
        </div>
      </section>

      {/* =========================== TESTIMONIALS =========================== */}
      {featuredTestimonials.length ? (
        <section aria-labelledby="customers-heading" className="bg-white py-8 md:py-14">
          <div className="container-page">
            <h2
              id="customers-heading"
              className="text-center font-display text-[24px] font-normal uppercase leading-tight text-black sm:text-[28px] lg:text-[31px]"
            >
              <span className="font-medium text-[#814882]">{projectsStat}</span> Satisfied Customers
            </h2>
            <div
              className={cn(
                'mx-auto mt-8 grid max-w-[1180px] gap-x-6 gap-y-9 sm:grid-cols-2 lg:mt-11',
                featuredTestimonials.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
              )}
            >
              {featuredTestimonials.map((t) => {
                const photo = one(t.photo)
                const photoUrl = normalizeMediaUrl(photo?.url)
                return (
                  <Link key={t.id} href={`/testimonials/${t.slug}`} className="group flex flex-col items-center text-center">
                    <div className="flex size-[132px] items-center justify-center overflow-hidden rounded-full border-[6px] border-white bg-[#f3e7f3] shadow-[0_3px_20px_rgba(0,0,0,0.12)] transition-transform duration-300 group-hover:scale-[1.03] lg:size-[158px]">
                      {photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photoUrl} alt={t.authorName} className="size-full object-cover" loading="lazy" />
                      ) : (
                        <span className="font-display text-[34px] font-medium text-[#814882]">{initials(t.authorName)}</span>
                      )}
                    </div>
                    <p className="mt-4 text-[15px] font-medium text-black lg:text-[16px]">{t.authorName}</p>
                    <p className="mt-1.5 line-clamp-2 max-w-[300px] text-[13.5px] leading-relaxed text-[#4c4c4c]">“{t.quote}”</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ====================== OPTIONAL VIDEO BAND ======================= */}
      {videos.length ? (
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
              <Play className="ml-1 size-7 fill-[#814882]" aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium uppercase tracking-[0.22em]">Watch Our Story</span>
          </Link>
        </section>
      ) : null}

      {/* ============================= FACTORY ============================= */}
      <section aria-labelledby="factory-heading" className="bg-[#f8f8f8] py-11 md:py-20">
        <div className="container-page grid items-center gap-9 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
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
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-7">
            {[factoryImages[0] ?? one(kitchen?.heroImage), factoryImages[1] ?? one(bedroom?.heroImage)].map((img, i) => (
              <div
                key={i}
                className={cn(
                  'relative aspect-square overflow-hidden bg-white shadow-[0_6px_24px_rgba(0,0,0,0.08)]',
                  i === 1 && 'mt-6 lg:mt-10',
                )}
              >
                <SmartImage
                  media={img}
                  label={i === 0 ? 'CNC production unit' : 'Assembly and finishing unit'}
                  seed={`factory-unit-${i}`}
                  sizes="(min-width: 1024px) 28vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden="true" />
                <p className="absolute bottom-3 right-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white md:text-[12px]">
                  {i === 0 ? 'Unit 1 · CNC' : 'Unit 2 · Assembly'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== BLOGS ============================== */}
      {blog.docs.length ? (
        <section aria-labelledby="blogs-heading" className="bg-white py-11 md:py-20">
          <div className="container-page">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4 md:mb-9">
              <h2 id="blogs-heading" className="dl-heading-left">
                Latest Blogs
              </h2>
              <Link href="/blog" className="dl-outline-btn">
                View All Blog
              </Link>
            </div>
            <div
              className={cn(
                'grid gap-x-6 gap-y-8 sm:grid-cols-2',
                blog.docs.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
              )}
            >
              {blog.docs.slice(0, blog.docs.length >= 4 ? 4 : 3).map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-sand">
                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.05]">
                      <SmartImage
                        media={post.heroImage}
                        label={post.title}
                        seed={post.slug}
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      />
                    </div>
                  </div>
                  <h3 className="mt-4 text-[16px] font-normal leading-snug text-[#1c1c1c] transition-colors group-hover:text-[#814882] lg:text-[19px]">
                    {post.title}
                  </h3>
                  <div className="mt-3 flex items-center justify-between border-t border-[#e6e6e6] pt-3 text-[12.5px] text-[#4c4c4c]">
                    <span>{formatDate(post.publishedAt)}</span>
                    {post.readTimeMinutes ? <span>{post.readTimeMinutes} min read</span> : null}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
