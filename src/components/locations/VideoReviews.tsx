import { ChevronRight, Play, Quote, Star } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { DlHeading } from '@/components/locations/typography'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn, initials, normalizeMediaUrl } from '@/lib/format'
import type { Testimonial } from '@/lib/types'
import type { Video } from '@/payload-types'

/**
 * Split: job-work video (left) + trade partner review cards (right),
 * followed by a full-width editorial trust copy block.
 * Gracewood uses its own factory reels and approved trade partner feedback; hides either column if empty.
 */
export function VideoReviews({
  city,
  videos,
  testimonials,
  awardHeading,
  awardCopy,
  className,
}: {
  city?: string
  videos: Video[]
  testimonials: Testimonial[]
  awardHeading?: string
  awardCopy?: string
  className?: string
}) {
  const video = videos.find((v) => v.videoUrl || v.youtubeUrl) ?? null
  const reviews = testimonials.slice(0, 3)
  const hasVideo = Boolean(video)
  const hasReviews = reviews.length > 0

  if (!hasVideo && !hasReviews && !awardHeading) return null

  const poster = video?.posterUrl ? normalizeMediaUrl(video.posterUrl) : null
  const videoSrc = video?.videoUrl ? normalizeMediaUrl(video.videoUrl) : null

  return (
    <section className={cn('bg-white pb-[36px] pt-[44px] min-[992px]:pb-[68px] min-[992px]:pt-[88px]', className)}>
      <div className="container-page">
        {(hasVideo || hasReviews) ? (
          <div
            className={cn(
              'grid gap-[34px] min-[992px]:gap-[16px]',
              hasVideo && hasReviews ? 'min-[992px]:grid-cols-2' : 'mx-auto max-w-[720px] grid-cols-1',
            )}
          >
            {hasVideo && video ? (
              <div className="min-w-0">
                <DlHeading as="h3" className="mb-[20px] min-[992px]:mb-[30px]">
                  {city ? `${city} Job Work on Video` : 'Job-Work Clips'}
                </DlHeading>

                {videoSrc ? (
                  <div className="relative aspect-[350/265] w-full overflow-hidden bg-[#17110c] min-[992px]:aspect-auto min-[992px]:h-[369px]">
                    {poster ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={poster}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-2xl"
                      />
                    ) : null}
                    <video
                      className="relative z-10 h-full w-full object-cover"
                      controls
                      playsInline
                      preload="metadata"
                      poster={poster ?? undefined}
                    >
                      <source src={videoSrc} type="video/mp4" />
                    </video>
                  </div>
                ) : video.youtubeUrl ? (
                  <a
                    href={video.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative flex aspect-[350/265] w-full items-center justify-center overflow-hidden bg-[#17110c] text-white min-[992px]:aspect-auto min-[992px]:h-[369px]"
                  >
                    <span className="inline-flex items-center gap-2 text-[15px] font-medium">
                      <Play className="size-5" aria-hidden="true" /> Watch {video.title}
                    </span>
                  </a>
                ) : null}

                <div className="mt-[14px] text-center min-[992px]:mt-[30px] min-[992px]:text-left">
                  <Link
                    href="/videos"
                    className="inline-flex items-center gap-1 text-[16px] font-medium leading-none text-[#5a3522] transition-colors hover:text-[#4b3929] min-[992px]:text-[18px]"
                  >
                    View More <ChevronRight className="size-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}

            {hasReviews ? (
              <div className="min-w-0">
                <DlHeading as="h3" className="mb-[20px] min-[992px]:mb-[30px]">
                  {city ? `What ${city} Trade Partners Say` : 'What Our Trade Partners Say'}
                </DlHeading>

                <div className="flex snap-x gap-[16px] overflow-x-auto px-[5px] pb-2 [scrollbar-width:none] min-[992px]:h-[375px] min-[992px]:snap-y min-[992px]:flex-col min-[992px]:gap-[16px] min-[992px]:overflow-x-hidden min-[992px]:overflow-y-auto min-[992px]:px-0 min-[992px]:pb-1 [&::-webkit-scrollbar]:hidden">
                  {reviews.map((t) => {
                    const rating = Math.max(1, Math.min(5, Math.round(t.rating || 5)))
                    const source = t.sourceUrl
                      ? (t.source ? t.source.charAt(0).toUpperCase() + t.source.slice(1) : 'Google')
                      : 'Trade partner feedback'
                    return (
                      <article
                        key={t.id}
                        className="flex w-[340px] min-w-[340px] max-w-[calc(100vw-50px)] shrink-0 snap-center flex-col items-center gap-[16px] bg-white p-[25px_30px_35px] text-center shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[992px]:w-full min-[992px]:min-w-0 min-[992px]:max-w-none min-[992px]:flex-row min-[992px]:items-start min-[992px]:gap-[20px] min-[992px]:border min-[992px]:border-[#6e665c] min-[992px]:p-[18px_26px_26px] min-[992px]:text-left min-[992px]:shadow-none"
                      >
                        <div className="relative shrink-0 self-center min-[992px]:self-start">
                          <div className="relative size-[112px] overflow-hidden rounded-full bg-[#f3ede3] p-[4px] shadow-[0_3px_20px_rgba(0,0,0,0.1)] min-[992px]:size-[110px]">
                            {t.photo ? (
                              <span className="relative block h-full w-full overflow-hidden rounded-full">
                                <SmartImage media={t.photo} alt={t.authorName || 'Trade partner'} label={t.authorName || 'Trade partner'} seed={t.slug || 'review'} sizes="110px" />
                              </span>
                            ) : (
                              <span className="grid h-full w-full place-items-center rounded-full bg-[#f3ede3] text-[26px] font-medium text-[#5a3522] min-[992px]:text-[30px]">
                                {initials((t.authorName || 'Trade Partner').replace(/&/g, ' ').replace(/\s+/g, ' ').trim())}
                              </span>
                            )}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 grid size-[28px] place-items-center rounded-full bg-[#5a3522] text-white ring-2 ring-white">
                            <Quote className="size-[14px]" strokeWidth={2} aria-hidden="true" />
                          </span>
                        </div>

                        <div className="w-full min-w-0 min-[992px]:flex-1">
                          <div className="flex flex-col items-center gap-1 min-[992px]:flex-row min-[992px]:flex-wrap min-[992px]:items-start min-[992px]:justify-between min-[992px]:gap-x-3 min-[992px]:gap-y-1">
                            <h4 className="text-[18px] font-medium leading-[24px] text-[#5a3522]">
                              {t.authorName}
                            </h4>
                            <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
                              {Array.from({ length: rating }).map((_, i) => (
                                <Star key={i} className="size-[14px] fill-[#f5b301] text-[#f5b301]" aria-hidden="true" />
                              ))}
                            </span>
                          </div>
                          <p className="mt-2 font-display text-[15px] leading-[22px] text-[#4a4038] line-clamp-4 min-[992px]:text-justify min-[992px]:text-[16px] min-[992px]:leading-[26px] min-[992px]:line-clamp-2">
                            {t.quote}
                          </p>
                          <div className="mt-2.5 flex w-full items-center justify-between gap-3 text-[13px] text-[#b3a797] min-[992px]:text-[15px]">
                            <span>Source: {source}</span>
                            {t.slug ? (
                              <Link href={`/testimonials/${t.slug}`} className="font-medium text-[#b3a797] transition-colors hover:text-[#5a3522]">
                                Read more
                              </Link>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>

                <div className="mt-[12px] text-center min-[992px]:mt-[20px] min-[992px]:text-right">
                  <Link
                    href="/testimonials"
                    className="inline-flex items-center gap-1 text-[16px] font-medium leading-none text-[#5a3522] transition-colors hover:text-[#4b3929] min-[992px]:text-[18px]"
                  >
                    View More <ChevronRight className="size-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {awardHeading ? (
          <div className="mt-[42px] min-[992px]:mt-[62px]">
            <h3 className="mb-[22px] text-center font-display text-[22px] font-medium leading-[28px] text-black min-[992px]:mb-[40px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
              {awardHeading}
            </h3>
            {awardCopy ? (
              <p className="text-justify font-display text-[15px] leading-[22px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                {awardCopy}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
