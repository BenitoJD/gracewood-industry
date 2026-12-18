'use client'

import { ArrowUpRight, Play, X } from 'lucide-react'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

/**
 * Homepage "Watch Our Story" band powered by the latest landscape reel from @gracewood_industry.
 * Uses the poster frame for a lightweight first paint and loads the MP4 only when the visitor hits play.
 */
export function HomeVideoBand({
  title,
  description,
  posterUrl,
  videoUrl,
  instagramUrl,
  duration,
}: {
  title: string
  description?: string | null
  posterUrl?: string | null
  videoUrl: string
  instagramUrl?: string | null
  duration?: string | null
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
      <section aria-label="Gracewood videos" className="relative isolate h-[300px] overflow-hidden bg-[#2b172c] text-white md:h-[430px]">
        {posterUrl ? (
          <Image src={posterUrl} alt="" fill sizes="100vw" className="object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/35" aria-hidden="true" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1140px] flex-col items-center justify-center px-5 pb-8 pt-4 text-center">
          <button type="button" onClick={() => setOpen(true)} aria-label={`Play ${title}`} className="group/play flex flex-col items-center gap-4">
            <span className="grid size-[74px] place-items-center rounded-full bg-white/95 text-[#814882] shadow-[0_8px_30px_rgba(0,0,0,0.32)] transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-[#fcc524] group-hover/play:text-[#2b172c] md:size-[88px]">
              <Play className="ml-1 size-7 fill-current md:size-8" aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium uppercase tracking-[0.22em] md:text-[14px]">Watch Our Story</span>
            <span className="hidden max-w-lg text-[13px] leading-relaxed text-white/75 sm:block md:text-[14px]">{title}</span>
          </button>
        </div>

        <div className="absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-center justify-start gap-2 text-[12px] md:inset-x-8 md:bottom-5">
          {instagramUrl ? (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-white/90 backdrop-blur-sm transition-colors hover:bg-[#814882] hover:text-white"
            >
              <InstagramIcon className="size-3.5" aria-hidden="true" /> @gracewood_industry
            </a>
          ) : null}
          {duration ? (
            <span className="rounded-full bg-black/40 px-2.5 py-1.5 leading-none text-white/85 backdrop-blur-sm">{duration}</span>
          ) : null}
          <Link
            href="/videos"
            className="inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1.5 text-white/90 backdrop-blur-sm transition-colors hover:bg-[#814882] hover:text-white"
          >
            All videos <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {open ? (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-[#170d18]/95 p-4 backdrop-blur-sm md:p-8"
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
              className="max-h-[76vh] w-full max-w-5xl rounded-[6px] bg-black object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
            />
            <p className="mt-5 max-w-2xl text-center font-display text-[20px] font-medium leading-snug text-white md:text-[24px]">{title}</p>
            {description ? <p className="mt-2 max-w-2xl text-center text-[14px] leading-relaxed text-white/70">{description}</p> : null}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px]">
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#fcc524] hover:underline"
                >
                  <InstagramIcon className="size-4" aria-hidden="true" /> View on Instagram <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
              <Link href="/videos" onClick={() => setOpen(false)} className="text-white underline underline-offset-4 hover:text-[#fcc524]">
                All videos
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
