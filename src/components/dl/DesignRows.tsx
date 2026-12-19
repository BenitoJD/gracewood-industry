import { Reveal } from '@/components/ui/Reveal'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'
import { EnquiryButton } from './EnquiryButton'
import type { EnquiryContact } from './shared'

export function DesignRow({
  title,
  bullets,
  ctaLabel,
  interestLabel,
  image,
  imageAlt,
  imageSeed,
  reverse = false,
  background = 'white',
  contact,
  priority = false,
}: {
  title: string
  bullets: string[]
  ctaLabel: string
  interestLabel?: string
  image: Media | number | null
  imageAlt: string
  imageSeed: string
  /** Even rows: text left, image right on desktop. Mobile always shows image first. */
  reverse?: boolean
  background?: 'white' | 'sand'
  contact?: EnquiryContact
  priority?: boolean
}) {
  return (
    <section className={cn('w-full', background === 'sand' ? 'bg-[#f8f8f8]' : 'bg-white')}>
      <div className="mx-auto w-full min-[992px]:max-w-[1440px] min-[992px]:px-[60px] min-[1441px]:max-w-[1640px] min-[1441px]:px-[100px]">
        <div className={cn('flex flex-col min-[992px]:flex-row', reverse && 'min-[992px]:flex-row-reverse')}>
          <Reveal className="relative w-full shrink-0 min-[992px]:min-h-[374px] min-[992px]:w-1/2">
            <div className="relative aspect-[16/10] w-full overflow-hidden min-[992px]:absolute min-[992px]:inset-0 min-[992px]:aspect-auto">
              <SmartImage
                media={image}
                alt={imageAlt}
                label={imageAlt}
                seed={imageSeed}
                sizes="(min-width: 992px) 50vw, 100vw"
                priority={priority}
              />
            </div>
          </Reveal>
          <Reveal
            delay={0.08}
            className={cn(
              'flex w-full flex-col justify-center px-5 py-[38px] min-[992px]:w-1/2 min-[992px]:py-[35px] min-[992px]:pb-[45px]',
              reverse
                ? 'min-[992px]:pl-0 min-[992px]:pr-[45px] min-[1441px]:pb-[65px] min-[1441px]:pl-0 min-[1441px]:pr-[70px] min-[1441px]:pt-[45px]'
                : 'min-[992px]:pl-[35px] min-[992px]:pr-0 min-[1441px]:pb-[65px] min-[1441px]:pl-[45px] min-[1441px]:pr-0 min-[1441px]:pt-[45px]',
            )}
          >
            <h3 className="mb-[15px] text-[22px] font-medium leading-[24px] text-black min-[576px]:text-[25px] min-[768px]:text-[28px] min-[992px]:mb-5 min-[992px]:text-[31px] min-[992px]:font-normal min-[992px]:leading-[33.6px] min-[1200px]:text-[34px] min-[1441px]:mb-[25px] min-[1441px]:text-[37px]">
              {title}
            </h3>
            <ul className="mb-[35px] space-y-[5px] min-[992px]:mb-[25px]">
              {bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="relative pl-5 text-[15px] leading-[26px] text-[#4c4c4c] before:absolute before:left-0 before:top-[10px] before:size-1.5 before:rounded-full before:bg-[#814882] before:content-[''] min-[768px]:text-[17px] min-[768px]:leading-[28px] min-[768px]:before:top-[11px] min-[992px]:text-lg min-[992px]:leading-[30px] min-[992px]:before:top-[12px] min-[1200px]:text-[19px] min-[1200px]:leading-[32px] min-[1200px]:before:top-[14px]"
                >
                  {bullet}
                </li>
              ))}
            </ul>
            <div className="flex justify-center min-[576px]:justify-start">
              <EnquiryButton
                title={ctaLabel}
                interestLabel={interestLabel ?? `Design ’N’ Build: ${title}`}
                source="other"
                contact={contact}
                className="min-[576px]:mx-0"
              >
                {ctaLabel}
              </EnquiryButton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
