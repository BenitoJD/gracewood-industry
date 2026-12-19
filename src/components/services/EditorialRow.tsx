import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'
import { EnquiryButton } from './Enquiry'
import type { ServiceCta } from './types'

/**
 * D'LIFE #DesignListing alternating editorial row: 50/50 flush photo / text inside the container,
 * alternating #f8f8f8 / #fff backgrounds, 34px sentence-case heading, 19/32 purple-dot bullets and
 * a purple enquiry CTA. On mobile the photo is full-bleed first and the text sits below at 38px 20px.
 */
export function EditorialRow({
  title,
  points,
  cta,
  image,
  imageAlt,
  imageSeed,
  reverse = false,
  tone = 'sand',
  id,
  className,
}: {
  title: string
  points: string[]
  cta: ServiceCta
  image: Media | number | null | undefined
  imageAlt?: string
  imageSeed?: string
  reverse?: boolean
  tone?: 'sand' | 'white'
  id?: string
  className?: string
}) {
  const alt = imageAlt ?? title

  return (
    <section id={id} className={cn(tone === 'sand' ? 'bg-[#f8f8f8]' : 'bg-white', className)}>
      <div className="mx-auto w-full min-[992px]:max-w-[1440px] min-[992px]:px-[var(--page-gutter)] min-[1441px]:max-w-[1640px]">
        <div className={cn('flex flex-col min-[992px]:flex-row', reverse && 'min-[992px]:flex-row-reverse')}>
          {/* Photo */}
          <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden min-[992px]:aspect-auto min-[992px]:min-h-[374px] min-[992px]:w-1/2 min-[992px]:self-stretch">
            <SmartImage
              media={image}
              alt={alt}
              label={alt}
              seed={imageSeed ?? alt}
              sizes="(min-width: 992px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          {/* Copy */}
          <div
            className={cn(
              'flex w-full flex-col justify-center px-5 py-[38px] min-[992px]:w-1/2 min-[992px]:py-[35px] min-[992px]:pb-[45px]',
              reverse ? 'min-[992px]:pl-0 min-[992px]:pr-[45px]' : 'min-[992px]:pl-[35px] min-[992px]:pr-0',
            )}
          >
            <h3 className="mb-[15px] text-[22px] font-medium leading-[24px] text-black min-[576px]:text-[25px] min-[768px]:text-[28px] min-[992px]:mb-5 min-[992px]:text-[31px] min-[992px]:font-normal min-[992px]:leading-[33.6px] min-[1200px]:text-[34px] min-[1441px]:text-[37px]">
              {title}
            </h3>
            <ul className="mb-[35px] space-y-[5px] min-[992px]:mb-[25px]">
              {points.map((point) => (
                <li
                  key={point}
                  className="relative pl-5 text-[15px] leading-[26px] text-[#4c4c4c] before:absolute before:left-0 before:top-[10px] before:size-1.5 before:rounded-full before:bg-[#814882] min-[768px]:text-[17px] min-[768px]:leading-[28px] min-[992px]:text-lg min-[992px]:leading-[30px] min-[992px]:before:top-[12px] min-[1200px]:text-[19px] min-[1200px]:leading-8 min-[1200px]:before:top-[14px]"
                >
                  {point}
                </li>
              ))}
            </ul>
            <div className="flex justify-center min-[576px]:justify-start">
              <EnquiryButton
                modalTitle={cta.modalTitle}
                modalSubtitle={cta.subtitle}
                interestLabel={cta.interestLabel}
                source={cta.source}
                snapshot={cta.snapshot}
              >
                {cta.label}
              </EnquiryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
