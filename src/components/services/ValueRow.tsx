import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'
import { EnquiryButton } from './Enquiry'
import type { ServiceCta } from './types'

export type ValueRowBody = { type: 'bullets'; items: string[] } | { type: 'paragraph'; text: ReactNode }

/**
 * D'LIFE #HomeInteriorSec split row: 50/50 photo + copy (bullets or justified paragraph) and a
 * purple enquiry button. `reverse` puts text left / photo right on desktop. On mobile the photo is
 * full-bleed above the text.
 */
export function ValueRow({
  title,
  body,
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
  body: ValueRowBody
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
  const sectionPad =
    tone === 'sand'
      ? 'pt-0 pb-[42px] min-[576px]:pb-[60px] min-[1200px]:pt-[95px] min-[1200px]:pb-[90px] min-[1441px]:pt-[115px] min-[1441px]:pb-[105px]'
      : 'pt-0 pb-9 min-[576px]:pb-[60px] min-[1200px]:pt-[90px] min-[1200px]:pb-[100px] min-[1441px]:pt-[100px] min-[1441px]:pb-[110px]'

  return (
    <section id={id} className={cn(tone === 'sand' ? 'bg-[#f7f2e9]' : 'bg-white', sectionPad, className)}>
      {/* Mobile / tablet full-bleed image above text */}
      <div className={cn('relative w-full overflow-hidden min-[1200px]:hidden', reverse ? 'aspect-[390/260] min-[576px]:aspect-[763/481]' : 'aspect-[390/267] min-[576px]:aspect-[763/481]')}>
        <SmartImage media={image} alt={alt} label={alt} seed={imageSeed ?? alt} sizes="(max-width: 1199px) 100vw, 1px" className="object-cover" />
      </div>

      <Container>
        <div
          className={cn(
            'flex flex-col min-[1200px]:flex-row min-[1200px]:items-center',
            reverse && 'min-[1200px]:flex-row-reverse',
          )}
        >
          {/* Desktop image */}
          <div
            className={cn(
              'hidden min-[1200px]:block min-[1200px]:w-1/2 min-[1200px]:shrink-0',
              !reverse && 'min-[1200px]:pr-14',
            )}
          >
            <div className={cn('relative w-full overflow-hidden', reverse ? 'aspect-[660/441]' : 'aspect-[604/613]')}>
              <SmartImage
                media={image}
                alt={alt}
                label={alt}
                seed={imageSeed ?? alt}
                sizes="(min-width: 1200px) 46vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Copy */}
          <div className={cn('w-full pt-[44px] min-[576px]:pt-14 min-[1200px]:w-1/2 min-[1200px]:pt-0', reverse && 'min-[1200px]:pr-[70px]')}>
            <h2 className="mb-[15px] text-[22px] font-normal leading-[28.8px] text-black min-[576px]:mb-[22px] min-[576px]:text-[26px] min-[992px]:mb-7 min-[992px]:text-[32px] min-[992px]:leading-[33.6px] min-[1441px]:mb-[35px] min-[1441px]:text-[37px]">
              {title}
            </h2>

            {body.type === 'bullets' ? (
              <ul className="mb-7 space-y-2.5 min-[576px]:mb-8 min-[992px]:mb-9 min-[1441px]:mb-10">
                {body.items.map((item) => (
                  <li
                    key={item}
                    className="relative pl-5 text-[15px] leading-[30px] text-[#4a4038] before:absolute before:left-0 before:top-[11px] before:size-[7px] before:rounded-full before:bg-[#1f3d30] min-[576px]:text-base min-[576px]:before:top-2 min-[992px]:text-lg min-[1441px]:text-xl"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mb-[30px] text-justify text-[15px] leading-[22px] text-black min-[576px]:text-base min-[576px]:leading-[26px]">
                {typeof body.text === 'string' ? <p>{body.text}</p> : body.text}
              </div>
            )}

            <div className="flex justify-center min-[1200px]:justify-start">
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
      </Container>
    </section>
  )
}
