import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getGalleryAlbums, one } from '@/lib/data'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

function hashString(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

function pickBannerImage(pool: Media[], seed: string): Media | null {
  if (!pool.length) return null
  return pool[hashString(seed) % pool.length] ?? pool[0]
}

type RatioKey = 'default' | 'about' | 'contact' | 'videos' | 'city'

const UW_BANNER_CAP = 'min-[1921px]:aspect-auto min-[1921px]:h-[min(760px,72svh)]'

const RATIO_CLASS: Record<RatioKey, string> = {
  default: `aspect-[428/745] min-[468px]:aspect-[1920/670] ${UW_BANNER_CAP}`,
  about: `aspect-[428/746] min-[468px]:aspect-[1280/477] ${UW_BANNER_CAP}`,
  contact: `aspect-[428/745] min-[468px]:aspect-[960/351] ${UW_BANNER_CAP}`,
  videos: `aspect-[1006/1400] min-[468px]:aspect-[1920/670] ${UW_BANNER_CAP}`,
  city: `aspect-[750/1400] min-[468px]:aspect-[1920/670] ${UW_BANNER_CAP}`,
}

/**
 * D'LIFE-style inner banner:
 * - default caption: ratio-driven photo banner (679px @390 → 503px @1440) with a two-line white
 *   caption anchored near the bottom (translateY ladder -45% → -125px). Only the title is rendered.
 * - rich: legacy pages with breadcrumbs/eyebrow/description/child controls keep a fluid
 *   `clamp(430px, 42vw, 620px)` banner with the stacked content anchored to the bottom.
 * - imageOnly: photo banner without caption (privacy/terms).
 * - plain: textless photo strip with 12:5 ratio (careers, 163px mobile / 600px desktop).
 */
export async function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  image,
  mobileImage,
  variant = 'default',
  ratio,
  showBreadcrumbs = true,
  showEyebrow = true,
  showDescription = true,
  titleTag = 'h1',
  className,
}: {
  eyebrow?: string
  title?: ReactNode
  description?: ReactNode
  crumbs?: Crumb[]
  children?: ReactNode
  image?: Media | number | null
  mobileImage?: Media | number | null
  variant?: 'default' | 'imageOnly' | 'plain' | 'rich'
  ratio?: RatioKey
  showBreadcrumbs?: boolean
  showEyebrow?: boolean
  showDescription?: boolean
  titleTag?: 'h1' | 'h2' | 'div' | 'p'
  className?: string
}) {
  const explicitBanner = one(image)
  const explicitMobile = one(mobileImage)
  // Only fetch the gallery banner pool when the page doesn't supply an explicit hero image.
  const albums = explicitBanner ? [] : await getGalleryAlbums()
  const interior = albums.filter((a) => a.albumType !== 'factory').flatMap((a) => (a.images || []).map((i) => one(i.image)))
  const factory = albums.filter((a) => a.albumType === 'factory').flatMap((a) => (a.images || []).map((i) => one(i.image)))
  const seed = (crumbs?.[crumbs.length - 1]?.name || eyebrow || (typeof title === 'string' ? title : '') || 'Gracewood') + ''
  const allowFactory = /factor|career|job|service|design|machine|cnc|process/i.test(seed)
  const pool = (allowFactory ? [...interior, ...factory] : interior.length ? interior : factory).filter((m): m is Media => Boolean(m))
  const banner = explicitBanner ?? pickBannerImage(pool, seed)
  const bannerMobile = explicitMobile ?? banner

  const isPlain = variant === 'plain'
  const isImageOnly = variant === 'imageOnly'
  const hasCrumbs = Boolean(showBreadcrumbs && crumbs?.length)
  const hasEyebrow = Boolean(showEyebrow && eyebrow)
  const hasDescription = Boolean(showDescription && description)
  const rich = variant === 'rich' || (!isPlain && !isImageOnly && (hasCrumbs || hasEyebrow || hasDescription || Boolean(children)))
  const ratioKey: RatioKey = ratio || 'default'

  const sectionClass = cn(
    'hero-under-header relative isolate overflow-hidden bg-[#2a1e16] text-white',
    isPlain ? `aspect-[12/5] ${UW_BANNER_CAP}` : rich ? 'min-h-[540px] md:min-h-[503px]' : RATIO_CLASS[ratioKey],
    className,
  )

  const TitleTag = titleTag

  return (
    <section className={sectionClass}>
      {/* Desktop image */}
      <div className="absolute inset-0 hidden min-[468px]:block">
        <SmartImage
          media={banner}
          alt=""
          label={seed}
          seed={`banner-${seed}`}
          sizes="(min-width: 468px) 100vw, 1px"
          priority
          className="object-cover"
        />
      </div>
      {/* Mobile art-directed image */}
      <div className="absolute inset-0 min-[468px]:hidden">
        <SmartImage
          media={bannerMobile}
          alt=""
          label={seed}
          seed={`banner-m-${seed}`}
          sizes="(max-width: 467px) 100vw, 1px"
          priority
          className="object-cover"
        />
      </div>
      <div
        className={cn(
          'absolute inset-0',
          isPlain
            ? 'bg-black/10'
            : isImageOnly
              ? 'bg-gradient-to-t from-black/30 via-transparent to-black/10'
              : 'bg-gradient-to-t from-black/30 via-transparent to-transparent',
        )}
        aria-hidden="true"
      />

      {!isPlain && !isImageOnly && title ? (
        rich ? (
          <Container className="relative z-10 flex min-h-[inherit] w-full flex-col justify-end pb-10 pt-[calc(var(--header-h)+28px)] md:pb-[70px] md:pt-[calc(var(--header-h)+34px)]">
            <div className="hero-content-in">
              {hasCrumbs ? <Breadcrumbs items={crumbs!} tone="dark" /> : null}
              {hasEyebrow ? (
                <p className={cn('text-[11px] font-normal uppercase tracking-[0.22em] text-white/80 md:text-[12px]', hasCrumbs ? 'mt-4' : '')}>
                  {eyebrow}
                </p>
              ) : null}
              <TitleTag
                className={cn(
                  'dl-banner-title max-w-5xl text-[26px] font-medium leading-[32px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)] min-[468px]:text-[20px] min-[468px]:leading-[26px] min-[768px]:text-[29px] min-[768px]:leading-[36px] min-[992px]:text-[46px] min-[992px]:leading-[52px] min-[1200px]:text-[52px] min-[1200px]:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px]',
                  (hasEyebrow || hasCrumbs) && (titleTag === 'div' || titleTag === 'p') ? 'mt-2' : '',
                )}
              >
                {title}
              </TitleTag>
              {hasDescription ? <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/85 md:mt-4 md:text-[15.5px]">{description}</p> : null}
              {children ? <div className="mt-4 md:mt-5">{children}</div> : null}
            </div>
          </Container>
        ) : (
          <div className="absolute inset-0 z-10 flex items-end [transform:translateY(-45%)] min-[468px]:[transform:translateY(-5%)] min-[576px]:[transform:translateY(-25px)] min-[768px]:[transform:translateY(-40px)] min-[992px]:[transform:translateY(-70px)] min-[1441px]:[transform:translateY(-125px)]">
            <Container className="w-full">
              <div className="hero-content-in">
                <TitleTag className="dl-banner-title max-w-5xl text-[26px] font-medium leading-[32px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)] min-[468px]:text-[20px] min-[468px]:leading-[26px] min-[768px]:text-[29px] min-[768px]:leading-[36px] min-[992px]:text-[46px] min-[992px]:leading-[52px] min-[1200px]:text-[52px] min-[1200px]:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px]">
                  {title}
                </TitleTag>
              </div>
            </Container>
          </div>
        )
      ) : null}
    </section>
  )
}
