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
  getHomePage,
  getPackages,
  getProjects,
  getRooms,
  getSiteSettings,
  getTestimonials,
  getVideos,
  one,
} from '@/lib/data'
import { cn, formatDate, formatLakh, initials, normalizeMediaUrl, savingPercent } from '@/lib/format'
import { DEFAULT_HOME_BLOCKS, normalizeHomeBlocks, type HomeBlock } from '@/lib/home'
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

function paragraphs(body?: string | null): string[] {
  if (!body) return []
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export default async function HomePage() {
  const [site, packages, rooms, projects, testimonials, blog, albums, videos, homeDoc] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getProjects(),
    getTestimonials(),
    getBlogPosts({ limit: 4 }),
    getGalleryAlbums(),
    getVideos(),
    getHomePage(),
  ])

  // Homepage layout comes from Admin → Content → Home Page (block builder); fall back to the built-in layout.
  const savedBlocks = normalizeHomeBlocks(homeDoc)
  const blocks: HomeBlock[] = savedBlocks.length ? savedBlocks : DEFAULT_HOME_BLOCKS
  const hasDefaultEditorial = !savedBlocks.length

  const roomBySlug = (slug: string) => rooms.find((r) => r.slug === slug)
  const kitchen = roomBySlug('kitchen') ?? rooms[0]
  const bedroom = roomBySlug('bedroom') ?? rooms[1]
  const living = roomBySlug('living-room') ?? rooms[2]
  const dining = roomBySlug('dining-room') ?? rooms[3]

  const factoryAlbum = albums.find((a) => a.albumType === 'factory')
  const factoryImages = (factoryAlbum?.images || []).map((i) => one(i.image)).filter(Boolean).slice(0, 2)
  const interiorImage = one(projects[0]?.heroImage) ?? one(kitchen?.heroImage) ?? site.heroImage
  const editorialFactoryImage = factoryImages[0] ?? one(kitchen?.heroImage) ?? site.heroImage

  const cheapest = [...packages].sort((a, b) => a.offerPrice - b.offerPrice)[0]
  const lowestLabel = formatLakh(cheapest?.offerPrice ?? 565000)
  const applyTokens = (value?: string | null) => (value ? value.replace(/\{lowestPrice\}/g, lowestLabel) : value)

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

  const heroFallbackImages = [interiorImage ?? site.heroImage, site.heroImage ?? one(kitchen?.heroImage), one(kitchen?.heroImage) ?? site.heroImage]
  const defaultSlides: HeroSlide[] = [
    {
      image: heroFallbackImages[0],
      title: 'Factory-made interiors, built to fit your home.',
      badge: `Starting at ${lowestLabel}*`,
      note: '*T&C Apply',
      href: '/offers',
    },
    {
      image: heroFallbackImages[1],
      title: 'Spaces that feel like you — designed, built and installed by one team.',
      badge: 'Book a Free Consultation',
      note: 'Free site measurement across Nagercoil & Kanyakumari district',
      href: '/contact',
    },
    {
      image: heroFallbackImages[2],
      title: 'Modular kitchens, wardrobes & complete home interiors. Honest, itemised pricing.',
      badge: 'Get a Free Estimate',
      note: 'Transparent factory-direct pricing with EMI options',
      href: '/estimate',
    },
  ]

  const slidesFrom = (block: Extract<HomeBlock, { type: 'hero' }>): HeroSlide[] => {
    const mapped = block.slides
      .filter((s) => s.title?.trim())
      .map((s, i) => ({
        image: s.image ?? heroFallbackImages[i % heroFallbackImages.length] ?? site.heroImage,
        title: applyTokens(s.title) || '',
        badge: applyTokens(s.badge) || null,
        note: applyTokens(s.note) || null,
        href: s.href || '/offers',
      }))
    return mapped.length ? mapped : defaultSlides
  }

  const testimonialItemsFor = (limit: number) => {
    const featured = testimonials.filter((t) => t.isFeatured).length ? testimonials.filter((t) => t.isFeatured) : testimonials
    return featured.slice(0, limit).map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.authorName,
      initials: initials(t.authorName),
      photoUrl: normalizeMediaUrl(one(t.photo)?.url),
      quote: t.quote,
    }))
  }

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

  const homeGraph: Record<string, unknown>[] = [
    itemListSchema(
      packages.slice(0, 3).map((p) => ({ name: `${p.title} — ${p.bhk} interior package`, url: `/offers/${p.slug}`, description: p.tagline })),
      'Gracewood Industry package offers',
    ),
  ]

  const renderBlock = (block: HomeBlock, index: number) => {
    switch (block.type) {
      case 'hero':
        return <HeroSlider key={`hero-${index}`} slides={slidesFrom(block)} autoplay={block.autoplay} />

      case 'stats':
        return (
          <section key={`stats-${index}`} aria-labelledby="home-stats-heading" className="bg-white pb-4 pt-9 md:pb-5 md:pt-12">
            <div className="container-page">
              <Reveal direction="up" distance={40} duration={0.6}>
                <h2
                  id="home-stats-heading"
                  className="text-center font-display text-[21px] font-normal uppercase leading-tight text-black sm:text-[25px] lg:text-[28px]"
                >
                  {block.heading}
                </h2>
              </Reveal>
              <StatCircles stats={stats.slice(0, 6)} />
            </div>
          </section>
        )

      case 'packages':
        if (!packages.length) return null
        return (
          <section key={`packages-${index}`} id="offers" aria-labelledby="offers-heading" className="bg-white pb-8 pt-8 md:pb-11 md:pt-10">
            <div className="container-page">
              <Reveal direction="up" distance={50} duration={0.6}>
                <h2 id="offers-heading" className="dl-heading">
                  <span>{block.heading}</span>
                </h2>
              </Reveal>
              {block.intro ? (
                <p className="mx-auto -mt-2 mb-7 max-w-2xl text-center text-[14px] leading-relaxed text-[#4c4c4c]">{applyTokens(block.intro)}</p>
              ) : null}
              <AutoRail className="lg:gap-7">
                {packages.slice(0, block.limit).map((pkg, i) => {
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
              {block.ctaLabel ? (
                <Reveal direction="up" delay={0.15} distance={40} duration={0.55} className="mt-7 flex justify-center">
                  <Link
                    href={block.ctaHref || '/offers'}
                    className="inline-flex h-11 items-center justify-center rounded-[8px] border border-evergreen px-6 text-[13px] font-medium uppercase tracking-[0.06em] text-evergreen transition-all duration-300 hover:bg-evergreen hover:text-white"
                  >
                    {block.ctaLabel}
                  </Link>
                </Reveal>
              ) : null}
            </div>
          </section>
        )

      case 'rooms':
        return (
          <section key={`rooms-${index}`} id="what-we-do" aria-labelledby="what-we-do-heading" className="bg-white pb-10 pt-6 md:pb-14 md:pt-8">
            <div className="container-page">
              <Reveal direction="up" distance={50} duration={0.6}>
                <h2 id="what-we-do-heading" className="dl-heading">
                  <span>{block.heading}</span>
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
              {block.ctaLabel ? (
                <Reveal direction="up" delay={0.1} distance={40} duration={0.55} className="mt-7 flex justify-center md:mt-8">
                  <ButtonLink
                    href={block.ctaHref || '/contact'}
                    variant="primary"
                    className="h-auto min-h-[42px] max-w-full whitespace-normal px-5 py-2.5 text-center text-[13px] leading-snug"
                  >
                    {block.ctaLabel}
                  </ButtonLink>
                </Reveal>
              ) : null}
            </div>
          </section>
        )

      case 'process':
        return (
          <section key={`process-${index}`} aria-labelledby="completion-heading" className="bg-white pb-10 pt-6 md:pb-14 md:pt-8">
            <div className="container-page">
              <Reveal direction="up" distance={50} duration={0.6}>
                <h2 id="completion-heading" className="dl-heading dl-heading-lg">
                  <span>
                    {block.headingPrefix}{' '}
                    {block.headingAccent ? <span className="accent">{block.headingAccent}</span> : null}
                  </span>
                </h2>
              </Reveal>
              <Reveal direction="up" distance={60} duration={0.65}>
                <CompletionSteps steps={block.steps} />
              </Reveal>
              {block.note ? (
                <Reveal direction="up" delay={0.1} distance={30} duration={0.5}>
                  <p className="mt-6 text-center text-[11px] text-[#818285]">{block.note}</p>
                </Reveal>
              ) : null}
            </div>
          </section>
        )

      case 'editorial':
        if (!block.rows.length) return null
        return (
          <section key={`editorial-${index}`} aria-label="About Gracewood Industry" className="bg-white py-8 md:py-12">
            <div className="container-page space-y-10 md:space-y-16">
              {block.rows.map((row, i) => {
                const imageLeft = i % 2 === 1
                const img = row.image ?? (imageLeft ? editorialFactoryImage : interiorImage)
                const caption = row.imageCaption || (hasDefaultEditorial && imageLeft ? 'Own Factory. Own Team.' : null)
                const textCol = (
                  <Reveal key="text" direction="up" distance={80} duration={0.7}>
                    <h2 className="dl-heading-left">{row.heading}</h2>
                    <div className="mt-4 space-y-4 text-[14.5px] leading-[1.78] text-[#4c4c4c] md:text-[15px]">
                      {paragraphs(row.body).map((p, pi) => (
                        <p key={pi}>{p}</p>
                      ))}
                    </div>
                    {row.ctaLabel ? (
                      <ButtonLink href={row.ctaHref || '/contact'} variant="primary" className="mt-6 h-[42px] px-6 text-[13px]">
                        {row.ctaLabel}
                      </ButtonLink>
                    ) : null}
                  </Reveal>
                )
                const imageCol = (
                  <Reveal
                    key="image"
                    direction="up"
                    delay={0.12}
                    distance={90}
                    duration={0.75}
                    className={cn('group relative aspect-[4/3] overflow-hidden', caption ? 'bg-[#2b172c]' : 'bg-sand')}
                  >
                    <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                      <SmartImage
                        media={img}
                        label={caption || row.heading}
                        seed={imageLeft ? 'editorial-factory' : 'editorial-interiors'}
                        sizes="(min-width: 1024px) 55vw, 100vw"
                      />
                    </div>
                    {caption ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden="true" />
                        <p className="absolute inset-x-0 bottom-5 px-5 text-center text-[20px] font-semibold uppercase tracking-[0.03em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] md:bottom-7 md:text-[27px]">
                          {caption}
                        </p>
                      </>
                    ) : null}
                  </Reveal>
                )
                return (
                  <div
                    key={i}
                    className={cn('grid items-center gap-7 lg:gap-14', imageLeft ? 'lg:grid-cols-[1.06fr_0.94fr]' : 'lg:grid-cols-[0.94fr_1.06fr]')}
                  >
                    {imageLeft ? (
                      <>
                        {imageCol}
                        {textCol}
                      </>
                    ) : (
                      <>
                        {textCol}
                        {imageCol}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )

      case 'testimonials': {
        const items = testimonialItemsFor(block.limit)
        if (!items.length) return null
        return (
          <section key={`testimonials-${index}`} aria-labelledby="customers-heading" className="bg-white py-8 md:py-14">
            <div className="container-page">
              <Reveal direction="up" distance={50} duration={0.6}>
                <h2
                  id="customers-heading"
                  className="text-center font-display text-[24px] font-normal uppercase leading-tight text-black sm:text-[28px] lg:text-[31px]"
                >
                  <span className="font-medium text-[#814882]">{block.countLabel || projectsStat}</span> {block.title}
                </h2>
              </Reveal>
              <TestimonialCarousel items={items} />
            </div>
          </section>
        )
      }

      case 'video': {
        if (!block.enabled) return null
        const chosen = block.video && block.video.source === 'mp4' && block.video.videoUrl ? block.video : null
        const video = chosen ?? featuredMp4
        if (video) {
          return (
            <HomeVideoBand
              key={`video-${index}`}
              title={video.title}
              description={block.description || video.description}
              posterUrl={normalizeMediaUrl(video.posterUrl) || video.posterUrl || null}
              videoUrl={normalizeMediaUrl(video.videoUrl) || video.videoUrl || ''}
              instagramUrl={video.instagramUrl || instagramUrl}
              duration={video.duration}
            />
          )
        }
        if (!videos.length) return null
        return (
          <section key={`video-${index}`} aria-label="Gracewood videos" className="relative isolate h-[260px] overflow-hidden bg-[#2b172c] md:h-[400px]">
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
        )
      }

      case 'factory': {
        const custom = block.images.map((i) => ({ image: i.image, caption: i.caption || null }))
        const pics = custom.length
          ? custom
          : [
              { image: factoryImages[0] ?? one(kitchen?.heroImage) ?? null, caption: 'Unit 1 · CNC' },
              { image: factoryImages[1] ?? one(bedroom?.heroImage) ?? null, caption: 'Unit 2 · Assembly' },
            ]
        return (
          <section key={`factory-${index}`} aria-labelledby="factory-heading" className="bg-[#f8f8f8] py-11 md:py-20">
            <div className="container-page grid items-center gap-9 lg:grid-cols-12 lg:gap-10">
              <Reveal direction="up" distance={80} duration={0.7} className="lg:col-span-5">
                <h2 id="factory-heading" className="dl-heading-left">
                  {block.heading}
                </h2>
                <div className="mt-4 space-y-4 text-[14px] leading-[1.78] text-[#4c4c4c] md:text-[15px]">
                  {paragraphs(block.body).map((p, pi) => (
                    <p key={pi}>{p}</p>
                  ))}
                </div>
                {block.checklist.length ? (
                  <ul className="mt-5 space-y-2.5 text-[14px] text-[#4c4c4c]">
                    {block.checklist.map((t) => (
                      <li key={t} className="flex items-start gap-2.5">
                        <Check className="mt-1 size-4 shrink-0 text-[#814882]" aria-hidden="true" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {block.ctaLabel ? (
                  <ButtonLink
                    href={block.ctaHref || '/contact'}
                    variant="primary"
                    className="mt-6 h-auto min-h-[42px] max-w-full whitespace-normal px-5 py-2.5 text-center text-[13px] leading-snug"
                  >
                    {block.ctaLabel}
                  </ButtonLink>
                ) : null}
              </Reveal>

              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-7">
                {pics.slice(0, 2).map((pic, i) => (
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
                        media={pic.image}
                        label={pic.caption || (i === 0 ? 'CNC production unit' : 'Assembly and finishing unit')}
                        seed={`factory-unit-${i}`}
                        sizes="(min-width: 1024px) 28vw, 50vw"
                      />
                    </div>
                    {pic.caption ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden="true" />
                        <p className="absolute bottom-3 right-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white md:text-[12px]">
                          {pic.caption}
                        </p>
                      </>
                    ) : null}
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )
      }

      case 'blogs':
        if (!blog.docs.length) return null
        return (
          <section key={`blogs-${index}`} aria-labelledby="blogs-heading" className="bg-white py-11 md:py-20">
            <div className="container-page">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4 overflow-x-clip md:mb-9">
                <Reveal direction="right" distance={80} duration={0.65}>
                  <h2 id="blogs-heading" className="dl-heading-left">
                    {block.heading}
                  </h2>
                </Reveal>
                {block.buttonLabel ? (
                  <Reveal direction="left" distance={80} duration={0.65}>
                    <Link href={block.buttonHref || '/blog'} className="dl-outline-btn">
                      {block.buttonLabel}
                    </Link>
                  </Reveal>
                ) : null}
              </div>
              <AutoRail>
                {blog.docs.slice(0, block.limit).map((post, i) => (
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
        )
    }
  }

  return (
    <>
      <JsonLd id="home-schema" data={homeGraph} />
      {blocks.map((block, index) => renderBlock(block, index))}
    </>
  )
}
