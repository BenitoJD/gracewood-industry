import { Reveal } from '@/components/ui/Reveal'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

export type FactoryGridImage = {
  media: Media | number | null | undefined
  alt?: string
  label?: string
  seed?: string
}

/**
 * D'LIFE #FactorySection .imgListing photo grid: 1 column on mobile, 2 columns ≥768 with tall
 * square-ish cells (390px → 630px) and 6/10/16/26px gutters.
 */
export function FactoryPhotoGrid({ images, className }: { images: FactoryGridImage[]; className?: string }) {
  if (!images.length) return null
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-[6px] min-[768px]:grid-cols-2 min-[768px]:gap-[10px] min-[992px]:gap-4 min-[1441px]:gap-[26px]',
        className,
      )}
    >
      {images.map((img, i) => {
        const alt = img.alt ?? img.label ?? 'Gracewood Industry factory'
        return (
          <Reveal key={`${alt}-${i}`} delay={i * 0.05} className="h-full">
            <div className="relative aspect-[4/3] w-full overflow-hidden min-[576px]:aspect-auto min-[576px]:h-[390px] min-[768px]:h-[440px] min-[992px]:h-[500px] min-[1200px]:h-[560px] min-[1441px]:h-[595px] min-[1551px]:h-[630px]">
              <SmartImage
                media={img.media}
                alt={alt}
                label={img.label ?? alt}
                seed={img.seed ?? alt}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}
