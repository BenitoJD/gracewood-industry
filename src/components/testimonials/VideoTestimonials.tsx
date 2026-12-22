'use client'

import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'
import { youtubeEmbed } from '@/lib/video'

export type VideoShowcaseItem = {
  id: number
  title: string
  description?: string | null
  source: 'youtube' | 'mp4'
  youtubeId?: string | null
  videoUrl?: string | null
  posterUrl?: string | null
  orientation?: 'landscape' | 'portrait'
  duration?: string | null
}

/**
 * D'LIFE-inspired video testimonial showcase:
 * heading + count, large feature frame (480px desktop / 175px mobile), a 3-thumbnail
 * strip when multiple videos exist, and a "View More Videos" link to /videos.
 */
export function VideoTestimonials({ videos }: { videos: VideoShowcaseItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState<VideoShowcaseItem | null>(null)
  const count = videos.length
  const thumbs = videos.slice(0, 3)
  const active = videos[Math.min(activeIndex, Math.max(0, videos.length - 1))]

  useEffect(() => {
    if (!playing) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlaying(null)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [playing])

  if (!active) return null

  const step = (dir: -1 | 1) => {
    if (count < 2) return
    setActiveIndex((i) => (i + dir + count) % count)
  }

  return (
    <section className="bg-white py-11 min-[992px]:py-[60px] min-[1441px]:py-[75px]">
      <div className="container-page">
        <div className="mx-auto w-full max-w-[1400px]">
          {/* Heading + count */}
          <div className="mb-[26px] text-center min-[992px]:mb-[38px]">
            <h2 className="text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              <span className="min-[576px]:font-bold">FACTORY REELS &amp; SHOP-FLOOR CLIPS |</span> Gracewood in Motion
            </h2>
            <p className="mt-[5px] text-center text-[16px] leading-[normal] text-[#5a3522] min-[992px]:mt-[8px] min-[992px]:text-[18px]">
              {count === 1
                ? '(1 video · factory reels & shop-floor clips)'
                : `(${count} videos · factory reels & shop-floor clips)`}
            </p>
          </div>

          {/* Feature frame (clean thumbnail; play affordance on hover/focus) */}
          <div className="relative mb-[5px] min-[1200px]:mb-[15px]">
            <button
              type="button"
              onClick={() => setPlaying(active)}
              aria-label={`Play video: ${active.title}`}
              className="group relative block h-[175px] w-full overflow-hidden bg-[#2a1e16] min-[576px]:h-[280px] min-[768px]:h-[340px] min-[992px]:h-[420px] min-[1200px]:h-[480px] min-[1441px]:h-[560px]"
            >
              {active.posterUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={active.posterUrl}
                  alt={active.title}
                  className="absolute inset-0 size-full object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <span className="absolute inset-0 bg-gradient-to-br from-[#3b203c] via-[#5a3522] to-[#2a1e16]" aria-hidden="true" />
              )}
              <span
                className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#5a3522] shadow-[0_8px_28px_rgba(0,0,0,0.35)] opacity-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100 group-focus-visible:opacity-100 md:size-[64px]"
                aria-hidden="true"
              >
                <Play className="ml-1 size-5 fill-current md:size-6" />
              </span>
            </button>
            {count > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous video"
                  className="absolute left-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#5a3522] shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-colors hover:bg-[#5a3522] hover:text-white md:left-5 md:size-12"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next video"
                  className="absolute right-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#5a3522] shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-colors hover:bg-[#5a3522] hover:text-white md:right-5 md:size-12"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          {/* Thumbnail strip (only when there is more than one video) */}
          {thumbs.length > 1 ? (
            <div className="-mx-[1.5px] flex min-[576px]:-mx-[7px] min-[1441px]:-mx-[10px]">
              {thumbs.map((v, i) => {
                const isActive = i === activeIndex
                return (
                  <div
                    key={v.id}
                    className="h-[75px] p-[1.5px] min-[576px]:h-[150px] min-[576px]:p-[7px] min-[992px]:h-[200px] min-[1441px]:h-[250px] min-[1441px]:p-[10px]"
                    style={{ width: `${100 / thumbs.length}%` }}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      aria-label={`Show video: ${v.title}`}
                      aria-pressed={isActive}
                      className="group relative block h-full w-full overflow-hidden bg-[#2a1e16]"
                    >
                      {v.posterUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={v.posterUrl}
                          alt=""
                          loading="lazy"
                          className={cn(
                            'absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]',
                            isActive && 'scale-[1.04]',
                          )}
                        />
                      ) : null}
                      <span
                        className={cn(
                          'absolute inset-0 bg-black/40 transition-colors duration-300 group-hover:bg-black/20',
                          isActive && 'bg-transparent',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          ) : null}

          {/* View More Videos link */}
          <div className="mt-[22px] flex justify-center min-[992px]:mt-11">
            <Link
              href="/videos"
              className="inline-flex items-center gap-2 pr-4 text-[15px] leading-none text-[#5a3522] transition-colors duration-300 hover:text-[#d9a441] min-[992px]:text-[18px]"
            >
              <span>View More Videos</span>
              <ChevronRight className="size-[13px] shrink-0" aria-hidden="true" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      {playing ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#1b1611]/95 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={playing.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlaying(null)
          }}
        >
          <button
            type="button"
            onClick={() => setPlaying(null)}
            autoFocus
            className="fixed right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:bg-white/15 md:right-6 md:top-6"
            aria-label="Close video"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <div className="flex w-full flex-col items-center py-10">
            {playing.source === 'mp4' && playing.videoUrl ? (
              <video
                key={playing.id}
                src={playing.videoUrl}
                poster={playing.posterUrl || undefined}
                controls
                autoPlay
                playsInline
                className={cn(
                  'max-h-[76vh] rounded-[6px] bg-black object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]',
                  playing.orientation === 'portrait' ? 'h-auto w-auto max-w-[92vw]' : 'w-full max-w-5xl',
                )}
              />
            ) : playing.youtubeId ? (
              <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-[6px] bg-black shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
                <iframe
                  src={youtubeEmbed(playing.youtubeId)}
                  title={playing.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            ) : null}
            <p className="mt-5 max-w-2xl text-center font-display text-[18px] font-medium leading-snug text-white md:text-[24px]">
              {playing.title}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  )
}
