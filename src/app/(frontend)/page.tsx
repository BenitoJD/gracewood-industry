import type { Metadata } from 'next'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { BlogCarousel } from '@/components/home/BlogCarousel'
import { CompletionSteps } from '@/components/home/CompletionSteps'
import { HeroSlider, type HeroSlide } from '@/components/home/HeroSlider'
import { HomeVideoBand } from '@/components/home/HomeVideoBand'
import { ReadMoreText } from '@/components/home/ReadMoreText'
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
import { cn, formatINR, initials, normalizeMediaUrl } from '@/lib/format'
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

/**
 * D'LIFE `.btn` sizing ladder (1px purple border, no tracking): 38px/12px/r5/p9x15 base,
 * 45px/13px/r8/p9x10 at ≥468, p9x20 at ≥992. Implemented as caller classes on the shared Button.
 */
const HOME_CTA_CLASS =
  'h-[44px] !rounded-[5px] border border-evergreen px-[15px] py-[9px] text-[12px] tracking-normal min-[468px]:h-[45px] min-[468px]:!rounded-[8px] min-[468px]:px-[10px] min-[468px]:text-[13px] min-[992px]:px-5'

function paragraphs(body?: string | null): string[] {
  if (!body) return []
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

/** D'LIFE blog date format: "December 18, 2026". */
function formatBlogDate(value?: string | Date | null): string {
  if (!value) return ''
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: '2-digit', year: 'numeric' }).format(d)
}

/**
 * D'LIFE `.MainHead.center`: full-bleed 1px hairline behind a white-backed centered heading.
 * Placed outside `.container-page` so the rule spans the whole viewport.
 */
function CenterHead({
  id,
  className,
  variant = 'default',
  children,
}: {
  id?: string
  className?: string
  variant?: 'default' | 'process'
  children: ReactNode
}) {
  const headingClass =
    variant === 'process'
      ? 'relative z-[1] mx-auto w-fit max-w-[calc(100%_-_16px)] bg-white px-5 text-center text-[22px] font-normal uppercase leading-[28px] text-black [text-wrap:wrap] min-[468px]:px-[25px] min-[468px]:text-[28px] min-[468px]:leading-[normal] min-[576px]:px-[30px] min-[576px]:text-[30px] min-[1200px]:px-10 min-[1200px]:text-[40px] min-[1700px]:text-[40px]'
      : 'relative z-[1] mx-auto w-fit max-w-[calc(100%_-_16px)] bg-white px-5 text-center text-[26px] font-normal uppercase leading-[28px] text-black [text-wrap:wrap] min-[468px]:px-[25px] min-[468px]:text-[28px] min-[468px]:leading-[normal] min-[576px]:px-[30px] min-[576px]:text-[30px] min-[1200px]:px-10 min-[1200px]:text-[28px] min-[1700px]:text-[32px]'
  return (
    <div className={cn('relative pl-[var(--page-gutter)] pr-[calc(var(--page-gutter)_+_var(--rail-safe))] text-center', className)}>
      <span
        aria-hidden="true"
        className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-[rgba(112,112,112,0.2)]"
      />
      <h2 id={id} className={headingClass}>
        {children}
      </h2>
    </div>
  )
}

export default async function HomePage() {
  const [site, packages, rooms, projects, testimonials, blog, albums, videos, homeDoc] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getProjects(),
    getTestimonials(),
    getBlogPosts({ limit: 12, mode: 'card' }),
    getGalleryAlbums(),
    getVideos(),
    getHomePage(),
  ])

  // Homepage layout comes from Admin → Content → Home Page (block builder); fall back to the built-in layout.
  const savedBlocks = normalizeHomeBlocks(homeDoc)
  const blocks: HomeBlock[] = savedBlocks.length ? savedBlocks : DEFAULT_HOME_BLOCKS

  const roomBySlug = (slug: string) => rooms.find((r) => r.slug === slug)
  const kitchen = roomBySlug('kitchen-components') ?? rooms[0]
  const wardrobe = roomBySlug('wardrobe-components') ?? rooms[1]
  const furniture = roomBySlug('furniture-parts') ?? rooms[2]
  const shutters = roomBySlug('shutters-doors') ?? rooms[3]

  const factoryAlbum = albums.find((a) => a.albumType === 'factory')
  const factoryImages = (factoryAlbum?.images || []).map((i) => one(i.image)).filter(Boolean).slice(0, 2)
  const machinedAlbum = albums.find((a) => a.albumType !== 'factory')
  const machinedImages = (machinedAlbum?.images || []).map((i) => one(i.image)).filter(Boolean)
  const machinedImage = machinedImages[0] ?? one(projects[0]?.heroImage) ?? site.heroImage
  const editorialFactoryImage = factoryImages[0] ?? machinedImages[0] ?? site.heroImage

  const cheapest = [...packages].sort((a, b) => a.offerPrice - b.offerPrice)[0]
  const lowestLabel = `${formatINR(cheapest?.offerPrice ?? 450)}/sheet`
  const applyTokens = (value?: string | null) => (value ? value.replace(/\{lowestPrice\}/g, lowestLabel) : value)

  const projectFact = site.trustStats.find((s) => /job|project/i.test(s.label))
  const projectsStat = projectFact?.value || '500+'
  const projectsLabel = projectFact?.label || 'Jobs machined'
  const fallbackStats = [
    { value: '0.1 mm', label: 'CNC positioning accuracy', note: 'Programmed and checked on our own machines' },
    { value: '4', label: 'Core machine processes', note: 'Cold press · nesting · edge banding · side boring' },
    { value: '5+', label: 'Years of experience', note: 'Serving trade partners across Kanyakumari' },
    { value: '500+', label: 'Jobs machined', note: 'Kitchens, wardrobes, furniture & components' },
    { value: 'Trade-only', label: 'B2B trade focus', note: 'We machine your parts, never your finished interiors' },
  ]
  const stats = site.trustStats.length ? [...site.trustStats] : fallbackStats

  const featuredMp4 =
    videos.find((v) => v.source === 'mp4' && v.videoUrl && v.isFeatured) ??
    videos.find((v) => v.source === 'mp4' && v.videoUrl && (v.orientation ?? 'landscape') === 'landscape') ??
    videos.find((v) => v.source === 'mp4' && v.videoUrl) ??
    null
  const instagramUrl = site.instagram || 'https://www.instagram.com/gracewood_industry/'

  const heroFallbackImages = [
    factoryImages[0] ?? site.heroImage ?? machinedImages[0],
    machinedImages[0] ?? site.heroImage ?? factoryImages[1],
    machinedImages[5] ?? machinedImages[1] ?? factoryImages[1] ?? site.heroImage,
    machinedImages[2] ?? site.heroImage ?? factoryImages[0],
  ]
  const defaultSlides: HeroSlide[] = [
    {
      image: heroFallbackImages[0],
      title: 'You design it. We machine it.',
      badge: 'CNC job work in Nagercoil',
      note: 'Send your cut list or DXF. Get labelled panels back.',
      href: '/contact',
    },
    {
      image: heroFallbackImages[1],
      title: 'Your cut list in. Machined panels out.',
      badge: 'Press · Nest · Band · Bore',
      note: 'Cold press lamination, nesting, edge banding and side boring under one roof.',
      href: '/services',
    },
    {
      image: heroFallbackImages[2],
      title: 'Bring your own boards, or ask us to quote material.',
      badge: 'Trade-only job work',
      note: 'Customer-supplied or Gracewood-supplied material, priced separately.',
      href: '/offers/complete-panel-kit',
    },
    {
      image: heroFallbackImages[3],
      title: 'See the machines that make your panels.',
      badge: 'Visit our Nagercoil factory',
      note: 'Watch cold press, nesting, edge banding and side boring in action.',
      href: '/factory',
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

  const wideTileTitle =
    'text-[30px] min-[390px]:text-[36px] min-[468px]:text-[46px] min-[576px]:text-[52px] min-[768px]:text-[64px] min-[992px]:text-[72px] min-[1200px]:text-[76px] min-[1700px]:text-[90px] font-bold uppercase leading-[normal] tracking-normal text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.28)]'
  const narrowTileTitle =
    'text-[clamp(15px,11.5cqw,30px)] min-[576px]:text-[30px] min-[768px]:text-[30px] min-[992px]:text-[38px] min-[1200px]:text-[42px] min-[1681px]:text-[52px] font-bold uppercase leading-[1.05] min-[576px]:leading-[normal] tracking-normal text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.28)] break-words'
  const mosaic = [
    {
      room: kitchen,
      label: 'Kitchen',
      slug: 'kitchen-components',
      cls: 'col-span-2 h-[195px] min-[768px]:h-[320px] min-[1681px]:h-[380px]',
      titleCls: wideTileTitle,
    },
    {
      room: wardrobe,
      label: 'Wardrobe',
      slug: 'wardrobe-components',
      cls: 'h-[155px] min-[768px]:h-[320px] min-[1681px]:h-[380px]',
      titleCls: narrowTileTitle,
    },
    {
      room: furniture,
      label: 'Furniture',
      slug: 'furniture-parts',
      cls: 'h-[155px] min-[768px]:h-[320px] min-[1681px]:h-[380px]',
      titleCls: narrowTileTitle,
    },
    {
      room: shutters,
      label: 'Shutters',
      slug: 'shutters-doors',
      cls: 'h-[195px] min-[768px]:h-[275px] min-[1200px]:h-[646px] min-[1681px]:h-[766px]',
      titleCls: narrowTileTitle,
    },
  ]

  const renderTile = (tile: (typeof mosaic)[number], i: number) => (
    <Reveal
      key={tile.slug}
      direction="up"
      delay={i * 0.1}
      distance={70}
      duration={0.65}
      className={cn('@container group relative overflow-hidden bg-white', tile.cls)}
    >
      <Link href={`/products/${tile.slug}`} className="relative block h-full w-full">
        <span className="absolute inset-0 block transition-all duration-500 ease-out group-hover:scale-110 group-hover:opacity-20">
          <SmartImage
            media={tile.room?.heroImage}
            label={tile.room?.name ?? tile.label}
            seed={tile.slug}
            sizes="(min-width: 1200px) 55vw, 100vw"
          />
        </span>
        <span
          className={cn(
            'pointer-events-none absolute inset-0 flex items-center justify-center px-2 text-center transition-colors duration-500 group-hover:text-[#1f3d30]',
            tile.titleCls,
          )}
        >
          {tile.label}
        </span>
      </Link>
    </Reveal>
  )

  const editorialBlock = blocks.find((b): b is Extract<HomeBlock, { type: 'editorial' }> => b.type === 'editorial')
  const editorialIntroRow = editorialBlock?.rows[0] ?? null
  const firstRoomsIndex = blocks.findIndex((b) => b.type === 'rooms')
  const editorialIntro = editorialIntroRow ? (
    <section
      key={`editorial-intro-${firstRoomsIndex}`}
      aria-label="About Gracewood Industry"
      className="bg-[#f7f2e9] min-[468px]:hidden"
    >
      <div className="container-page">
        <div className="flex flex-col">
          <Reveal direction="up" distance={70} duration={0.7} className="pb-[20px] pt-[40px]">
            <h2 className="mb-[35px] w-full text-center text-[22px] font-semibold uppercase leading-[18px] text-[#4a4038] [text-wrap:wrap]">
              {editorialIntroRow.heading}
            </h2>
            <ReadMoreText
              paragraphs={paragraphs(editorialIntroRow.body)}
              wrapperClassName="[&>p+p]:mt-[10px]"
              collapsedClassName="line-clamp-6"
              expandedClassName="[&>p+p]:mt-[10px]"
              paragraphClassName="m-0 text-[15px] leading-[22px] text-justify text-[#4a4038] [text-wrap:wrap]"
              buttonClassName="mt-0 block self-start"
            />
          </Reveal>
          <Reveal direction="up" delay={0.12} distance={80} duration={0.75} className="pb-[30px]">
            <div className="relative aspect-[1280/618] w-full overflow-hidden bg-[#2a1e16]">
              <SmartImage
                media={editorialIntroRow.image ?? machinedImage}
                label={editorialIntroRow.heading}
                seed="editorial-intro"
                sizes="100vw"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  ) : null

  const homeGraph: Record<string, unknown>[] = [
    itemListSchema(
      packages.slice(0, 3).map((p) => ({ name: `${p.title}: ${p.bhk} job-work package`, url: `/offers/${p.slug}`, description: p.tagline })),
      'Gracewood Industry CNC job-work packages',
    ),
  ]

  const renderBlock = (block: HomeBlock, index: number) => {
    switch (block.type) {
      case 'hero':
        return <HeroSlider key={`hero-${index}`} slides={slidesFrom(block)} autoplay={block.autoplay} />

      case 'stats':
        return (
          <section
            key={`stats-${index}`}
            aria-labelledby="home-stats-heading"
            className="bg-white pb-[14px] pt-10 min-[576px]:pb-[35px] min-[576px]:pt-[55px]"
          >
            <h2
              id="home-stats-heading"
              className="mx-auto mb-[25px] w-full pl-[var(--page-gutter)] pr-[calc(var(--page-gutter)_+_var(--rail-safe))] text-center text-[18px] font-normal uppercase leading-[28px] text-black min-[468px]:text-[28px] min-[468px]:leading-[normal] min-[768px]:mb-[35px]"
            >
              {block.heading}
            </h2>
            <div className="container-page">
              <StatCircles stats={stats.slice(0, 6)} />
            </div>
          </section>
        )

      case 'packages': {
        if (!packages.length) return null
        return (
          <section key={`packages-${index}`} id="offers" aria-labelledby="offers-heading" className="bg-white pb-[15px] pt-[14px] min-[576px]:pb-10 min-[576px]:pt-[35px]">
            <CenterHead id="offers-heading" className="mb-5 min-[768px]:mb-[45px]">
              {block.heading}
            </CenterHead>
            <div className="container-page">
              <div className="grid grid-cols-1 min-[992px]:grid-cols-3 min-[992px]:gap-3">
                {packages.slice(0, block.limit).map((pkg, i) => (
                  <Reveal
                    key={pkg.id}
                    direction="up"
                    delay={i * 0.12}
                    distance={70}
                    duration={0.65}
                    className="h-full py-[10px] min-[992px]:p-0"
                  >
                    <Link
                      href={`/offers/${pkg.slug}`}
                      className="group flex h-full flex-col bg-white text-center text-black"
                    >
                      <div className="pack-shine relative h-[258px] overflow-hidden bg-[#2a1e16] after:bg-[linear-gradient(to_right,rgba(255,255,255,0)_0%,rgba(255,255,255,0.5)_100%)] min-[576px]:h-[266px] min-[992px]:h-[280px] min-[1441px]:h-[335px] min-[1600px]:h-[355px]">
                        <SmartImage
                          media={pkg.heroImage}
                          label={pkg.title}
                          seed={pkg.slug}
                          sizes="(min-width: 992px) 33vw, (min-width: 769px) 50vw, 100vw"
                        />
                        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex min-h-[80px] w-fit min-w-[192px] max-w-[92%] items-center justify-center bg-white/65 px-[13px] pb-[10px] pt-[18px] text-center uppercase text-black min-[576px]:min-h-[100px] min-[576px]:min-w-[235px] min-[992px]:min-h-[110px] min-[992px]:min-w-[265px]">
                          <div className="flex flex-col items-center py-1">
                            {pkg.eyebrow ? (
                              <div className="text-[17px] font-normal leading-[normal] min-[576px]:text-[20px] min-[992px]:text-[23px] min-[1200px]:text-[26px]">
                                {pkg.eyebrow}
                              </div>
                            ) : null}
                            <h3 className="text-[23px] font-black leading-[normal] text-black min-[576px]:text-[26px] min-[992px]:text-[30px] min-[1200px]:text-[35px]">
                              {pkg.title}
                            </h3>
                          </div>
                        </div>
                      </div>
                      <div className="relative px-[15px] pb-[28px] pt-[22px] text-center before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-[225px] before:shadow-[0_3px_25px_rgba(0,0,0,0.1)] before:content-[''] min-[992px]:pb-[35px] min-[992px]:pt-[25px]">
                        <div className="relative mb-[5px] flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5">
                          <span className="text-[14px] uppercase leading-[normal] text-[#4a4038] min-[576px]:text-[17px] min-[1200px]:text-[15px] min-[1441px]:text-[17px]">
                            From
                          </span>
                          <span className="text-[21px] font-semibold leading-[normal] text-[#1f3d30] min-[576px]:text-[24px] min-[992px]:text-[27px] min-[1200px]:text-[25px] min-[1441px]:text-[31px]">
                            {formatINR(pkg.offerPrice)}
                            <span className="ml-2 text-[14px] font-normal min-[576px]:text-[16px] min-[992px]:text-[19px] min-[1200px]:text-[21px]">
                              /sheet*
                            </span>
                          </span>
                        </div>
                        {pkg.tagline ? (
                          <p className="m-0 text-[12px] uppercase leading-[normal] text-black min-[576px]:text-[13px] min-[992px]:text-[14px] min-[1441px]:text-[16px]">
                            {pkg.tagline}
                          </p>
                        ) : null}
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
              <p className="mx-auto mt-[2px] max-w-[760px] px-1 text-center text-[11px] leading-[16px] text-[#6e665c] min-[576px]:mt-[6px] min-[576px]:text-[12px] min-[576px]:leading-[18px] min-[992px]:mt-[14px]">
                *Indicative starting rates per 8×4 sheet for customer-supplied boards; GST extra. Final quote confirmed after cut-list review. Material supply available on request and quoted separately.
              </p>
            </div>
          </section>
        )
      }

      case 'rooms':
        return (
          <Fragment key={`rooms-${index}`}>
            {index === firstRoomsIndex ? editorialIntro : null}
            <section
              id="what-we-do"
              aria-labelledby="what-we-do-heading"
              className="bg-white pb-5 pt-[25px] min-[576px]:pb-[30px] min-[576px]:pt-[45px]"
            >
              <CenterHead id="what-we-do-heading" className="mb-[25px] min-[768px]:mb-[70px]">
                {block.heading}
              </CenterHead>
              <div className="container-page">
                <div className="grid grid-cols-1 gap-[3px] min-[576px]:gap-[6px] min-[1200px]:grid-cols-[calc(70%_-_3px)_calc(30%_-_3px)]">
                  <div className="grid grid-cols-2 gap-[3px] min-[576px]:gap-[6px]">{mosaic.slice(0, 3).map(renderTile)}</div>
                  {renderTile(mosaic[3], 3)}
                </div>
                {block.ctaLabel ? (
                  <Reveal direction="up" delay={0.1} distance={40} duration={0.55} className="mt-[15px] flex justify-center min-[468px]:mt-[35px]">
                    <ButtonLink href={block.ctaHref || '/contact'} variant="primary" className={HOME_CTA_CLASS}>
                      {block.ctaLabel}
                    </ButtonLink>
                  </Reveal>
                ) : null}
              </div>
            </section>
          </Fragment>
        )

      case 'process':
        return (
          <section
            key={`process-${index}`}
            aria-labelledby="completion-heading"
            className="bg-white pb-[25px] pt-[20px] min-[576px]:pb-[45px] min-[576px]:pt-[30px]"
          >
            <CenterHead
              id="completion-heading"
              variant="process"
              className="mb-[25px] min-[768px]:mb-[35px]"
            >
              {block.headingPrefix}{' '}
              {block.headingAccent ? (
                <span className="block font-semibold text-[#1f3d30] min-[576px]:inline-block min-[576px]:font-normal">
                  {block.headingAccent.replace(/\*$/, '')}
                  {/\*$/.test(block.headingAccent) ? (
                    <>
                      <span
                        className="cursor-help"
                        title="Typical batch time 3–6 working days after cut-list approval; varies with queue and scope."
                      >
                        *
                      </span>
                      <span className="sr-only">
                        {' '}
                        Typical batch time 3–6 working days after cut-list approval; varies with queue and scope.
                      </span>
                    </>
                  ) : null}
                </span>
              ) : null}
            </CenterHead>
            <div className="container-page">
              <CompletionSteps steps={block.steps} />
            </div>
          </section>
        )

      case 'editorial':
        if (!block.rows.length) return null
        return (
          <section key={`editorial-${index}`} aria-label="About Gracewood Industry" className="bg-[#f7f2e9]">
            {block.rows.map((row, i) => {
              const imageLeft = i % 2 === 1
              const img = row.image ?? (imageLeft ? editorialFactoryImage : machinedImage)
              const bodyParagraphs = paragraphs(row.body)
              const textCol = (
                <Reveal
                  key="text"
                  direction="up"
                  distance={70}
                  duration={0.7}
                  className={cn(
                    'flex w-full flex-col justify-center pt-[40px] pb-[45px] min-[468px]:py-[45px] min-[1200px]:w-1/2 min-[1200px]:py-[25px]',
                    imageLeft ? 'min-[1200px]:pl-[60px]' : 'min-[1200px]:pr-[60px]',
                  )}
                >
                  <h2 className="mb-[25px] w-full text-center text-[26px] font-normal uppercase leading-[28px] text-black [text-wrap:wrap] min-[468px]:text-[28px] min-[468px]:leading-[normal] min-[576px]:text-left min-[768px]:mb-[35px]">
                    {row.heading}
                  </h2>
                  {i === 0 ? (
                    <ReadMoreText
                      paragraphs={bodyParagraphs}
                      wrapperClassName="min-[576px]:[&>p+p]:mt-[10px] min-[1200px]:pr-3"
                      collapsedClassName="line-clamp-6 min-[576px]:line-clamp-none"
                      expandedClassName="[&>p+p]:mt-[10px]"
                      paragraphClassName="m-0 text-[15px] leading-[22px] text-justify text-[#4a4038] [text-wrap:wrap] min-[576px]:text-[16px] min-[576px]:leading-[26px]"
                      buttonClassName="mt-0 block self-start min-[576px]:hidden"
                    />
                  ) : (
                    <>
                      <ReadMoreText
                        paragraphs={bodyParagraphs}
                        wrapperClassName="min-[1200px]:max-h-[130px] min-[1200px]:overflow-y-auto min-[1200px]:pr-[12px] min-[1200px]:[&>p+p]:mt-0"
                        collapsedClassName="line-clamp-6 min-[1200px]:line-clamp-none"
                        expandedClassName="[&>p+p]:mt-[10px] min-[1200px]:[&>p+p]:mt-0"
                        paragraphClassName="m-0 text-[15px] leading-[22px] text-justify text-[#4a4038] [text-wrap:wrap] min-[576px]:text-[16px] min-[576px]:leading-[26px]"
                        buttonClassName="mt-0 block self-start min-[1200px]:hidden"
                      />
                      {row.ctaLabel ? (
                        <ButtonLink
                          href={row.ctaHref || '/contact'}
                          variant="primary"
                          className={cn(HOME_CTA_CLASS, 'mt-[25px] self-center min-[468px]:mt-[35px] min-[992px]:mt-[55px] min-[1200px]:self-start')}
                        >
                          {row.ctaLabel}
                        </ButtonLink>
                      ) : null}
                    </>
                  )}
                </Reveal>
              )
              const imageCol = (
                <Reveal
                  key="image"
                  direction="up"
                  delay={0.12}
                  distance={80}
                  duration={0.75}
                  className="relative aspect-[895/680] max-h-[260px] w-full overflow-hidden bg-[#2a1e16] max-[467px]:hidden min-[992px]:max-h-[450px] min-[1200px]:max-h-none min-[1200px]:w-1/2"
                >
                  <SmartImage
                    media={img}
                    label={row.heading}
                    seed={imageLeft ? 'editorial-factory' : 'editorial-panels'}
                    sizes="(min-width: 1200px) 50vw, 100vw"
                  />
                </Reveal>
              )
              return (
                <div key={i} className={cn('container-page', i === 0 && 'max-[467px]:hidden')}>
                  <div className="flex flex-wrap items-center">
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
                </div>
              )
            })}
          </section>
        )

      case 'testimonials': {
        const items = testimonialItemsFor(block.limit)
        if (!items.length) return null
        const legacyCustomerClaim = !block.countLabel && /^satisfied\s+customers$/i.test(block.title)
        const customerPrefix = legacyCustomerClaim ? projectsStat : block.countLabel || projectsStat
        const customerTitle = legacyCustomerClaim ? projectsLabel : block.title
        return (
          <section
            key={`testimonials-${index}`}
            aria-labelledby="customers-heading"
            className="bg-white pb-[45px] pt-[45px] min-[575px]:pb-[65px] min-[575px]:pt-[65px] min-[992px]:pb-[100px] min-[992px]:pt-[90px]"
          >
            <div className="container-page">
              <h2
                id="customers-heading"
                className="mb-[25px] text-center text-[22px] font-normal uppercase leading-[28px] text-black [text-wrap:wrap] min-[468px]:text-[25px] min-[468px]:leading-[normal] min-[575px]:text-[28px] min-[768px]:mb-[35px] min-[768px]:text-[32px] min-[992px]:text-[36px] min-[1200px]:text-[40px]"
              >
                <span className="block font-normal text-[#1f3d30] min-[576px]:inline">{customerPrefix}</span>{' '}
                {customerTitle}
              </h2>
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
              orientation={video.orientation === 'portrait' ? 'portrait' : 'landscape'}
            />
          )
        }
        if (!videos.length) return null
        return (
          <section key={`video-${index}`} aria-label="Gracewood videos" className="relative bg-white">
            <div className="container-page">
              <div className="relative isolate h-[285px] w-full overflow-hidden bg-[#2a1e16] text-white min-[575px]:h-[350px] min-[768px]:h-[450px] min-[992px]:h-[550px] min-[1200px]:h-[650px] min-[1390px]:h-[750px]">
                <div className="absolute inset-0">
                  <SmartImage
                    media={factoryImages[1] ?? factoryImages[0] ?? machinedImage}
                    label="Inside the Gracewood job-work factory"
                    seed="video-band"
                    sizes="(min-width: 1390px) 1320px, 100vw"
                  />
                </div>
                <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
                <Link
                  href="/videos"
                  className="group/play absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center"
                >
                  <span className="gw-video-pulse grid size-[34px] place-items-center rounded-full bg-white text-[#1f3d30] shadow-[0_0_6px_rgba(0,0,0,0.2)] min-[575px]:size-[44px] min-[992px]:size-[55px] min-[1200px]:size-[66px] min-[1390px]:size-[77px] min-[1681px]:size-[88px]">
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="ml-[2px] h-auto w-[11px] fill-current min-[575px]:w-[12px] min-[992px]:w-[14px] min-[1200px]:w-[16px] min-[1390px]:w-[19px] min-[1681px]:w-[22px]"
                    >
                      <path d="M6 3.5v17l14-8.5-14-8.5Z" />
                    </svg>
                  </span>
                  <span className="relative mt-4 text-[12px] font-light leading-none text-white after:absolute after:inset-x-0 after:-bottom-[10px] after:h-[2px] after:bg-white after:content-[''] after:transition-colors after:duration-300 group-hover/play:text-[#1f3d30] group-hover/play:after:bg-[#1f3d30] min-[575px]:mt-5 min-[575px]:text-[15px] min-[992px]:text-[18px] min-[1200px]:text-[22px] min-[1390px]:mt-6 min-[1390px]:text-[24px]">
                    See the machines at work
                  </span>
                </Link>
              </div>
            </div>
          </section>
        )
      }

      case 'factory': {
        const custom = block.images.map((i) => ({ image: i.image, caption: i.caption || null }))
        const pics = custom.length
          ? custom
          : [
              { image: factoryImages[0] ?? machinedImages[0] ?? null, caption: 'Cold press & lamination' },
              { image: factoryImages[1] ?? machinedImages[1] ?? null, caption: 'CNC nesting & cutting' },
            ]
        return (
          <section
            key={`factory-${index}`}
            aria-labelledby="factory-heading"
            className="bg-[#f7f2e9] py-[45px] min-[575px]:py-[65px] min-[992px]:py-[95px] min-[1200px]:pb-[120px] min-[1200px]:pt-[105px]"
          >
            <div className="container-page">
              <div className="grid items-center gap-y-[20px] min-[992px]:grid-cols-[541fr_721fr] min-[992px]:gap-x-[58px] min-[992px]:gap-y-0">
                <Reveal direction="up" distance={70} duration={0.7}>
                  <h2
                    id="factory-heading"
                    className="mb-[10px] text-center text-[24px] font-normal uppercase leading-[normal] text-black [text-wrap:wrap] min-[575px]:mb-[15px] min-[575px]:text-left min-[575px]:text-[27px] min-[992px]:mb-[22px] min-[992px]:text-[29px] min-[1200px]:mb-[30px] min-[1200px]:text-[33px] min-[1681px]:text-[37px]"
                  >
                    {block.heading}
                  </h2>
                  <ReadMoreText
                    paragraphs={paragraphs(block.body)}
                    collapsedClassName="line-clamp-6 overflow-hidden"
                    expandedClassName="[&>p+p]:mt-[5px]"
                    paragraphClassName="m-0 text-[15px] leading-[22px] text-justify text-[#4a4038] [text-wrap:wrap] min-[576px]:text-[16px] min-[576px]:leading-[26px]"
                    buttonClassName="mt-[5px] block"
                  />
                  {block.ctaLabel ? (
                    <div className="mt-[25px] flex justify-center min-[468px]:mt-[35px] min-[576px]:justify-start min-[992px]:mt-[55px]">
                      <ButtonLink href={block.ctaHref || '/contact'} variant="primary" className={HOME_CTA_CLASS}>
                        {block.ctaLabel}
                      </ButtonLink>
                    </div>
                  ) : null}
                </Reveal>

                <div className="grid grid-cols-1 gap-[3px] min-[576px]:grid-cols-2 min-[576px]:gap-[10px] min-[992px]:gap-[20px]">
                  {pics.slice(0, 2).map((pic, i) => (
                    <Reveal
                      key={i}
                      direction="up"
                      delay={0.12 + i * 0.12}
                      distance={80}
                      duration={0.75}
                      className="group relative aspect-square w-full overflow-hidden bg-white"
                    >
                      <SmartImage
                        media={pic.image}
                        label={pic.caption || (i === 0 ? 'Cold press & lamination' : 'CNC nesting & cutting')}
                        seed={`factory-unit-${i}`}
                        sizes="(min-width: 992px) 28vw, (min-width: 576px) 50vw, 100vw"
                        className="object-cover object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.08]"
                      />
                      {pic.caption ? (
                        <span className="pointer-events-none absolute bottom-[19px] right-[26px] text-right text-[12px] font-normal leading-none text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85),0_0_8px_rgba(0,0,0,0.55)] min-[768px]:bottom-[28px] min-[768px]:right-[38px] min-[768px]:text-[14px]">
                          {pic.caption}
                        </span>
                      ) : null}
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )
      }

      case 'blogs': {
        const docs = blog.docs.slice(0, Math.max(5, block.limit))
        if (!docs.length) return null
        const cards = docs.map((post, i) => (
          <Reveal key={post.id} direction="up" delay={Math.min(i, 4) * 0.1} distance={70} duration={0.65} className="h-full">
            <Link href={`/blog/${post.slug}`} className="group block h-full">
              <div className="relative h-[180px] overflow-hidden bg-sand min-[768px]:h-[210px] min-[1200px]:h-[255px]">
                <SmartImage
                  media={post.heroImage}
                  label={post.title}
                  seed={post.slug}
                  sizes="(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
                />
              </div>
              <h3 className="mb-2 mt-3 line-clamp-2 text-[16px] font-normal leading-[normal] text-[#1c1c1c] [text-wrap:wrap] min-[768px]:mb-3 min-[768px]:mt-4 min-[768px]:text-[18px] min-[1200px]:mb-[18px] min-[1200px]:mt-6 min-[1200px]:text-[20px] min-[1441px]:mb-[26px] min-[1441px]:mt-[34px] min-[1441px]:text-[22px] min-[1681px]:mb-[32px] min-[1681px]:mt-[42px] min-[1681px]:text-[24px]">
                {post.title}
              </h3>
              <div className="flex items-center justify-between border-t border-[#e9e0d3] pt-2 min-[768px]:pt-2.5 min-[1200px]:pt-[15px] min-[1441px]:pt-5">
                <span className="text-[13px] leading-[normal] text-[#1f3d30] min-[768px]:text-[14px] min-[1200px]:text-[16px] min-[1441px]:text-[17px] min-[1681px]:text-[18px]">
                  {formatBlogDate(post.publishedAt)}
                </span>
              </div>
            </Link>
          </Reveal>
        ))
        return (
          <section
            key={`blogs-${index}`}
            aria-labelledby="blogs-heading"
            className="bg-white py-[45px] min-[575px]:py-[60px] min-[992px]:pb-[90px] min-[992px]:pt-[75px]"
          >
            <div className="container-page">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 overflow-x-clip min-[575px]:mb-[22px] min-[992px]:mb-[30px]">
                <Reveal direction="up" distance={40} duration={0.65}>
                  <h2
                    id="blogs-heading"
                    className="text-[24px] font-normal uppercase leading-[normal] text-black [text-wrap:wrap] min-[468px]:text-[28px] min-[575px]:text-[32px] min-[992px]:text-[36px] min-[1200px]:text-[40px] min-[1200px]:whitespace-nowrap"
                  >
                    {block.heading}
                  </h2>
                </Reveal>
                {block.buttonLabel ? (
                  <Reveal direction="up" distance={40} duration={0.65}>
                    <Link
                      href={block.buttonHref || '/blog'}
                      className="btn-sweep inline-flex h-[30px] min-w-[104px] items-center justify-center border-2 border-[#bbb] bg-transparent px-3 text-[12px] leading-none text-black transition-colors duration-300 [--sweep-color:#f3e7f3] hover:border-[#1f3d30] hover:text-[#1f3d30] min-[575px]:h-[44px] min-[575px]:min-w-[128px] min-[575px]:px-4 min-[575px]:text-[14px] min-[992px]:h-[45px] min-[992px]:min-w-[148px] min-[992px]:px-5 min-[992px]:text-[16px]"
                    >
                      {block.buttonLabel}
                    </Link>
                  </Reveal>
                ) : null}
              </div>
              <BlogCarousel items={cards} />
            </div>
          </section>
        )
      }
    }
  }

  return (
    <>
      <JsonLd id="home-schema" data={homeGraph} />
      {blocks.map((block, index) => renderBlock(block, index))}
    </>
  )
}
