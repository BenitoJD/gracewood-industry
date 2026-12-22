'use client'

import { ArrowUpRight, X } from 'lucide-react'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import Image from 'next/image'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useState } from 'react'

const PULSE_CSS = `
@keyframes gwVideoPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.gw-video-pulse{animation:gwVideoPulse 2s linear infinite}
@media (prefers-reduced-motion: reduce){.gw-video-pulse{animation:none}}
`

const FRAME_CLASS =
  'relative isolate h-[285px] w-full overflow-hidden bg-[#2a1e16] text-white min-[575px]:h-[350px] min-[768px]:h-[450px] min-[992px]:h-[550px] min-[1200px]:h-[650px] min-[1390px]:h-[750px]'

const PLAY_CIRCLE_CLASS =
  'gw-video-pulse grid size-[34px] place-items-center rounded-full bg-white text-[#5a3522] shadow-[0_0_6px_rgba(0,0,0,0.2)] min-[575px]:size-[44px] min-[992px]:size-[55px] min-[1200px]:size-[66px] min-[1390px]:size-[77px] min-[1681px]:size-[88px]'

const PLAY_TRIANGLE_CLASS =
  'ml-[2px] h-auto w-[11px] fill-current min-[575px]:w-[12px] min-[992px]:w-[14px] min-[1200px]:w-[16px] min-[1390px]:w-[19px] min-[1681px]:w-[22px]'

const WATCH_LABEL_CLASS =
  "relative mt-4 text-[12px] font-light leading-none text-white after:absolute after:inset-x-0 after:-bottom-[10px] after:h-[2px] after:bg-white after:content-[''] after:transition-colors after:duration-300 group-hover/play:text-[#5a3522] group-hover/play:after:bg-[#5a3522] min-[575px]:mt-5 min-[575px]:text-[15px] min-[992px]:text-[18px] min-[1200px]:text-[22px] min-[1390px]:mt-6 min-[1390px]:text-[24px]"

/**
 * Homepage video band powered by the latest featured reel from @gracewood_industry.
 * Uses the poster frame for a lightweight first paint and loads the MP4 only when the visitor hits play.
 * Portrait reels get a blurred backdrop with the reel poster centred in the band.
 */
export function HomeVideoBand({
  title,
  description,
  posterUrl,
  videoUrl,
  instagramUrl,
  duration,
  orientation = 'landscape',
}: {
  title: string
  description?: string | null
  posterUrl?: string | null
  videoUrl: string
  instagramUrl?: string | null
  duration?: string | null
  orientation?: 'landscape' | 'portrait'
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <style>{PULSE_CSS}</style>
      <section aria-label="Gracewood videos" className="relative bg-white">
        <div className="container-page">
          <div className={FRAME_CLASS}>
            {posterUrl ? (
              orientation === 'portrait' ? (
                <>
                  <Image
                    src={posterUrl}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="(min-width: 1390px) 1320px, 100vw"
                    className="scale-110 object-cover opacity-70 blur-2xl"
                  />
                  <div className="absolute inset-0 bg-[#12100d]/40" aria-hidden="true" />
                  <div className="absolute inset-0 flex items-center justify-center p-3 min-[575px]:p-5">
                    <div className="relative h-full aspect-[9/16] overflow-hidden rounded-[10px] shadow-[0_22px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
                      <Image
                        src={posterUrl}
                        alt={`${title || 'Gracewood Industry shop-floor video'} poster`}
                        fill
                        sizes="(min-width: 1390px) 420px, 32vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <Image src={posterUrl} alt={`${title || 'Gracewood Industry shop-floor video'} poster`} fill sizes="(min-width: 1390px) 1320px, 100vw" className="object-cover" />
              )
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#2a1e16] via-[#7a5235] to-[#1b1611]" aria-hidden="true" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/25" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Play ${title}`}
              className="group/play absolute inset-0 z-10 flex h-full w-full flex-col items-center justify-center px-5 text-center"
            >
              <span className={PLAY_CIRCLE_CLASS}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className={PLAY_TRIANGLE_CLASS}>
                  <path d="M6 3.5v17l14-8.5-14-8.5Z" />
                </svg>
              </span>
              <span className={WATCH_LABEL_CLASS}>See the machines at work</span>
              {title ? (
                <span className="mt-6 hidden max-w-lg text-[13px] leading-[normal] text-white/75 min-[576px]:block min-[768px]:text-[14px]">{title}</span>
              ) : null}
            </button>
          </div>
        </div>
      </section>

      {open ? (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-[#1b1611]/95 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            autoFocus
            className="fixed right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:bg-white/15 md:right-6 md:top-6"
            aria-label="Close video"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <div className="flex w-full flex-col items-center py-10">
            <video
              src={videoUrl}
              poster={posterUrl || undefined}
              controls
              autoPlay
              playsInline
              className={`${orientation === 'portrait' ? 'h-auto w-auto max-w-[92vw]' : 'aspect-video h-auto w-full max-w-5xl'} max-h-[76vh] rounded-[6px] bg-black object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]`}
            />
            <p className="mt-5 max-w-2xl text-center font-display text-[20px] font-medium leading-snug text-white md:text-[24px]">{title}</p>
            {description ? <p className="mt-2 max-w-2xl text-center text-[14px] leading-relaxed text-white/70">{description}</p> : null}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px]">
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#d9a441] hover:underline"
                >
                  <InstagramIcon className="size-4" aria-hidden="true" /> View on Instagram <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
              <Link href="/videos" onClick={() => setOpen(false)} className="text-white underline underline-offset-4 hover:text-[#d9a441]">
                All videos
              </Link>
              {duration ? <span className="text-white/60">{duration}</span> : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
