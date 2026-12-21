import Image from 'next/image'
import { Container } from '@/components/ui/Section'

export type LegalBannerKind = 'privacy' | 'terms'

const PHOTO: Record<LegalBannerKind, { src: string; alt: string }> = {
  privacy: {
    src: '/cnc/real-photos/blog-cut-list.jpg',
    alt: '',
  },
  terms: {
    src: '/cnc/real-photos/workshop-craftsman.jpg',
    alt: '',
  },
}

/**
 * Legal banner: real workshop photograph under a dark legibility scrim with the page title.
 * Ratio-driven like D'LIFE's 428×745 mobile → 1920×670 desktop banner, capped at ultrawide.
 */
export function LegalBanner({ title, kind }: { title: string; kind: LegalBannerKind }) {
  const photo = PHOTO[kind]
  return (
    <section className="hero-under-header relative isolate aspect-[428/745] min-[468px]:aspect-[1920/670] overflow-hidden bg-[#17110c] text-white min-[1921px]:aspect-auto min-[1921px]:h-[min(760px,72svh)]">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        priority
        sizes="100vw"
        className={kind === 'terms' ? 'object-cover object-[center_32%]' : 'object-cover object-center'}
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,14,12,0.92)_0%,rgba(16,14,12,0.72)_46%,rgba(16,14,12,0.25)_100%)]"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" aria-hidden="true" />

      <Container className="relative z-10 flex h-full items-center">
        <div className="w-full max-w-[760px] pt-[calc(var(--header-h)*0.35)] min-[468px]:pt-0">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e8c892] min-[768px]:text-[12px]">
            Gracewood Industry · Trade-only CNC job work
          </p>
          <h1 className="m-0 max-w-[720px] font-display text-[32px] font-medium leading-[1.08] tracking-[-0.01em] text-white min-[576px]:text-[42px] min-[992px]:text-[56px] min-[1200px]:text-[64px]">
            {title}
          </h1>
        </div>
      </Container>
    </section>
  )
}
