import { ArrowRight, ShieldCheck } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'
import { RatingStars } from './RatingStars'
import { TestimonialAvatar } from './TestimonialAvatar'

export type TestimonialView = {
  id: number
  slug: string
  authorName: string
  quote: string
  rating: number
  city?: string | null
  homeType?: string | null
  sourceLabel?: string | null
  sourceUrl?: string | null
  photo?: Media | null
  verified?: boolean | null
}

export function sourceLabelFor(source?: string | null): string | null {
  if (!source) return null
  const map: Record<string, string> = {
    google: 'Google',
    facebook: 'Facebook',
    instagram: 'Instagram',
    whatsapp: 'WhatsApp',
    direct: 'Direct',
  }
  return map[source] ?? source.charAt(0).toUpperCase() + source.slice(1)
}

/**
 * Only claim a platform source when the review actually has a source URL.
 * Otherwise show the neutral "Trade partner feedback" label.
 */
function displaySource(t: TestimonialView): string {
  const label = t.sourceLabel?.trim()
  const hasPlatformLink = Boolean(label && t.sourceUrl?.trim() && label.toLowerCase() !== 'direct')
  return hasPlatformLink && label ? label : 'Trade partner feedback'
}

/**
 * D'LIFE-style horizontal review card.
 * - listing: 2-col grid card with "Read more" link; avatar left at ≥768, centred stacked on mobile.
 * - detail: single 1320px card with larger 152px avatar and wider padding.
 */
export function TestimonialCard({ t, detail = false }: { t: TestimonialView; detail?: boolean }) {
  const meta = [t.homeType, t.city].filter(Boolean).join(' · ')
  const source = displaySource(t)
  return (
    <article
      className={cn(
        'flex h-full flex-col items-center bg-white shadow-[0_2px_6px_rgba(0,0,0,0.16)]',
        detail
          ? 'p-[25px_30px_35px] min-[576px]:p-[28px_45px_35px_40px] min-[992px]:flex-row min-[992px]:items-center min-[992px]:p-[32px_60px_35px_45px]'
          : 'p-[25px_30px_35px] min-[576px]:p-[28px_45px_35px_40px] min-[768px]:flex-row min-[768px]:items-center min-[992px]:p-[32px_40px_35px_45px] min-[1200px]:p-[32px_22px_35px] min-[1441px]:p-[35px_40px_35px_45px]',
      )}
    >
      <TestimonialAvatar
        name={t.authorName}
        photo={t.photo}
        className={cn(
          'mb-5',
          detail
            ? 'size-[112px] min-[576px]:mb-0 min-[576px]:size-[130px] min-[992px]:size-[152px]'
            : 'size-[112px] min-[576px]:size-[134px] min-[768px]:mb-0 min-[992px]:size-[150px] min-[1200px]:size-[130px] min-[1441px]:size-[178px]',
        )}
        badgeClassName={
          detail
            ? 'size-[26px] min-[992px]:size-[40px]'
            : 'size-[26px] min-[576px]:size-[32px] min-[1441px]:size-[40px]'
        }
      />

      <div
        className={cn(
          'w-full min-w-0 text-center',
          detail
            ? 'min-[992px]:flex-1 min-[992px]:pl-10 min-[992px]:text-left'
            : 'min-[768px]:flex-1 min-[768px]:pl-[30px] min-[768px]:text-left min-[992px]:pl-10 min-[1200px]:pl-[25px] min-[1441px]:pl-10',
        )}
      >
        {/* Name + stars row */}
        <div
          className={cn(
            'mb-[15px] flex flex-col-reverse items-center',
            detail
              ? 'min-[992px]:mb-[20px] min-[992px]:flex-row min-[992px]:items-center min-[992px]:justify-between min-[992px]:border-b min-[992px]:border-[#e4d9cb] min-[992px]:pb-[20px]'
              : 'min-[768px]:mb-[20px] min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between min-[768px]:border-b min-[768px]:border-[#e4d9cb] min-[768px]:pb-[20px]',
          )}
        >
          <h3
            className={cn(
              'mb-0 text-[18px] font-medium leading-[24px] text-[#5a3522] min-[768px]:pr-5 min-[768px]:text-[20px]',
              detail ? 'min-[992px]:leading-[33.6px]' : 'min-[768px]:mb-1',
            )}
          >
            {t.authorName}
            {t.verified === true ? (
              <span
                className="ml-1.5 inline-flex translate-y-[-1px] items-center align-middle text-[#5a3522]"
                title="Verified trade partner"
              >
                <ShieldCheck className="size-[15px]" aria-hidden="true" />
                <span className="sr-only">Verified trade partner</span>
              </span>
            ) : null}
          </h3>
          <RatingStars rating={t.rating} className="mb-[15px] min-[768px]:mb-0" />
        </div>

        {/* Quote */}
        <blockquote
          className={cn(
            'text-[#4a4038]',
            detail
              ? 'pb-[25px] text-[15px] leading-[22px] min-[992px]:pb-[62px] min-[992px]:pt-[10px] min-[992px]:text-left min-[992px]:text-[16px] min-[992px]:leading-[26px] min-[992px]:text-justify'
              : 'pb-[25px] text-[15px] leading-[22px] min-[576px]:pb-[28px] min-[768px]:text-[16px] min-[768px]:leading-[26px] min-[768px]:text-justify min-[1200px]:pb-[32px] min-[1441px]:pb-8',
          )}
        >
          {t.quote}
        </blockquote>

        {/* Footer: source + meta + more link */}
        <div
          className={cn(
            'flex flex-col items-start gap-1.5 text-[14px] leading-[21px] text-[#6e665c] min-[576px]:flex-row min-[576px]:flex-wrap min-[576px]:items-center min-[576px]:justify-between min-[576px]:gap-x-4 min-[576px]:gap-y-1',
            detail && 'text-left',
          )}
        >
          <p className="m-0 min-w-0 max-w-full whitespace-normal break-words text-balance">
            Source: <span className="text-[#5a3522]">{source}</span>
            {meta ? (
              <>
                {' · '}
                <span>{meta}</span>
              </>
            ) : null}
          </p>
          {detail ? (
            t.sourceUrl ? (
              <a
                href={t.sourceUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="relative inline-flex shrink-0 items-center text-[#5a3522] transition-colors duration-300 after:absolute after:-inset-x-2 after:-inset-y-[12px] after:content-[''] hover:text-[#d9a441]"
              >
                View original review
              </a>
            ) : null
          ) : (
            <Link
              href={`/testimonials/${t.slug}`}
              className="relative inline-flex shrink-0 items-center text-[13px] font-medium text-[#6e665c] transition-colors duration-300 after:absolute after:-inset-x-2 after:-inset-y-[12px] after:content-[''] hover:text-[#5a3522]"
              aria-label={`Read the full review from ${t.authorName}`}
            >
              Read more
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

/** Compact secondary card used for related stories if reused outside the detail page. */
export function CompactTestimonialCard({ t }: { t: TestimonialView }) {
  const meta = [t.homeType, t.city].filter(Boolean).join(' · ')
  return (
    <article className="flex h-full min-w-0 flex-col bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.16)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
      <Link href={`/testimonials/${t.slug}`} className="group flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-4">
          <TestimonialAvatar
            name={t.authorName}
            photo={t.photo}
            className="size-[72px]"
            badgeClassName="size-[24px]"
          />
          <div className="min-w-0">
            <h3 className="truncate text-[18px] font-medium leading-[24px] text-[#5a3522] transition-colors group-hover:text-[#8c5e1f]">
              {t.authorName}
            </h3>
            <RatingStars rating={t.rating} className="mt-1" />
            {meta ? <p className="mt-1 truncate text-[13px] text-[#b3a797]">{meta}</p> : null}
          </div>
        </div>
        <blockquote className="mt-4 line-clamp-5 min-w-0 flex-1 break-words text-[15px] leading-[24px] text-[#4a4038]">
          {t.quote}
        </blockquote>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5a3522]">
          Read review
          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </Link>
    </article>
  )
}
