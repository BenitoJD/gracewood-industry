import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getGalleryAlbums, one } from '@/lib/data'
import type { Media } from '@/lib/types'

function pickBannerImage(pool: Media[], seed: string): Media | null {
  if (!pool.length) return null
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return pool[Math.abs(h) % pool.length] ?? pool[0]
}

/**
 * D'LIFE-style inner banner: full-bleed real photography with the transparent header over it and a
 * large white caption anchored bottom-left. The header turns white and sticky once scrolled.
 */
export async function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  image,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  crumbs?: Crumb[]
  children?: ReactNode
  image?: Media | number | null
}) {
  const albums = await getGalleryAlbums()
  const interior = albums.filter((a) => a.albumType !== 'factory').flatMap((a) => (a.images || []).map((i) => one(i.image)))
  const factory = albums.filter((a) => a.albumType === 'factory').flatMap((a) => (a.images || []).map((i) => one(i.image)))
  const pool = [...interior, ...factory].filter((m): m is Media => Boolean(m))
  const seed = (crumbs?.[crumbs.length - 1]?.name || eyebrow || 'Gracewood') + ''
  const banner = one(image) ?? pickBannerImage(pool, seed)

  return (
    <section className="hero-under-header relative isolate flex min-h-[600px] flex-col justify-end overflow-hidden bg-[#2b172c] text-white md:min-h-[503px]">
      <div className="absolute inset-0">
        <SmartImage
          media={banner}
          alt=""
          label={seed}
          seed={`banner-${seed}`}
          sizes="100vw"
          priority
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-black/5" aria-hidden="true" />

      <Container className="relative z-10 w-full pb-10 pt-[calc(var(--header-h)+34px)] max-lg:pr-[58px] md:pb-[70px] md:pt-[calc(var(--header-h)+64px)]">
        {crumbs?.length ? <Breadcrumbs items={crumbs} tone="dark" /> : null}
        {eyebrow ? (
          <p className="mt-5 text-[11px] font-normal uppercase tracking-[0.22em] text-white/80 md:mt-6 md:text-[12px]">{eyebrow}</p>
        ) : null}
        <h1 className="dl-banner-title mt-2 max-w-5xl text-[30px] font-medium leading-[1.14] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] sm:text-[38px] lg:text-[52px] lg:leading-[1.1]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/85 md:mt-4 md:text-[16px]">{description}</p>
        ) : null}
        {children ? <div className="mt-5 md:mt-6">{children}</div> : null}
      </Container>
    </section>
  )
}
