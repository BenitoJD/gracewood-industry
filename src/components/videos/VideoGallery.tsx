'use client'

import { ArrowUpRight, Play, X } from 'lucide-react'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'
import { youtubeEmbed } from '@/lib/video'

export type VideoItem = {
  id: number
  title: string
  description?: string | null
  category?: string | null
  source: 'youtube' | 'mp4'
  youtubeId?: string | null
  videoUrl?: string | null
  posterUrl?: string | null
  instagramUrl?: string | null
  orientation: 'landscape' | 'portrait'
  duration?: string | null
  projectSlug?: string | null
  packageSlug?: string | null
}

function DurationBadge({ duration }: { duration?: string | null }) {
  if (!duration) return null
  return (
    <span className="absolute bottom-2.5 right-2.5 z-10 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium leading-none tracking-[0.02em] text-white">
      {duration}
    </span>
  )
}

export function VideoGallery({
  videos,
  categoryLabels,
  instagramUrl,
}: {
  videos: VideoItem[]
  categoryLabels: Record<string, string>
  instagramUrl?: string | null
}) {
  const [filter, setFilter] = useState('')
  const [active, setActive] = useState<VideoItem | null>(null)
  const cats = Array.from(new Set(videos.map((v) => v.category).filter((c): c is string => Boolean(c))))
  const filtered = filter ? videos.filter((v) => v.category === filter) : videos
  const landscape = filtered.filter((v) => v.orientation !== 'portrait')
  const portrait = filtered.filter((v) => v.orientation === 'portrait')

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [active])

  return (
    <div>
      {cats.length > 1 ? (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter('')}
            aria-pressed={!filter}
            className={cn(
              'inline-flex h-10 items-center rounded-full border px-5 text-[14px] font-medium transition-colors duration-300',
              !filter ? 'border-[#814882] bg-[#814882] text-white' : 'border-[#e2e2e2] bg-white text-[#4c4c4c] hover:border-[#814882]/50 hover:text-[#814882]',
            )}
          >
            All videos
          </button>
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(filter === c ? '' : c)}
              aria-pressed={filter === c}
              className={cn(
                'inline-flex h-10 items-center rounded-full border px-5 text-[14px] font-medium transition-colors duration-300',
                filter === c ? 'border-[#814882] bg-[#814882] text-white' : 'border-[#e2e2e2] bg-white text-[#4c4c4c] hover:border-[#814882]/50 hover:text-[#814882]',
              )}
            >
              {categoryLabels[c] || c}
            </button>
          ))}
        </div>
      ) : null}

      {landscape.length ? (
        <div className={cn('grid gap-6', landscape.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-[980px]')}>
          {landscape.map((v) => (
            <article
              key={v.id}
              className="group flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.16)]"
            >
              <button
                type="button"
                onClick={() => setActive(v)}
                className="relative block aspect-video w-full overflow-hidden bg-[#2b172c] text-left"
                aria-label={`Play video: ${v.title}`}
              >
                {v.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={v.posterUrl}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.05]"
                  />
                ) : null}
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/5 transition-colors duration-500 group-hover:bg-black/20" aria-hidden="true" />
                {v.category ? (
                  <span className="absolute left-4 top-4 z-10 bg-[#814882] px-3 py-1.5 text-[11px] font-medium uppercase leading-none tracking-[0.1em] text-white">
                    {categoryLabels[v.category] || v.category}
                  </span>
                ) : null}
                <DurationBadge duration={v.duration} />
                <span className="absolute left-1/2 top-1/2 z-10 grid size-[64px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#814882] shadow-[0_8px_28px_rgba(0,0,0,0.32)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#814882] group-hover:text-white">
                  <Play className="ml-1 size-[24px] fill-current" aria-hidden="true" />
                </span>
              </button>
              <div className="flex flex-1 flex-col px-5 pb-5 pt-4 text-center">
                <h3 className="font-display text-[19px] font-medium leading-snug text-black transition-colors duration-300 group-hover:text-[#814882] md:text-[22px]">
                  <button type="button" onClick={() => setActive(v)} className="text-center">
                    {v.title}
                  </button>
                </h3>
                {v.description ? <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-[#4c4c4c]">{v.description}</p> : null}
                <div className="mt-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-1 pt-3 text-[13.5px] font-medium">
                  {v.instagramUrl ? (
                    <a
                      href={v.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#814882] transition-colors hover:text-[#996c9a]"
                    >
                      <InstagramIcon className="size-3.5" aria-hidden="true" /> Watch on Instagram
                    </a>
                  ) : null}
                  {v.projectSlug ? (
                    <Link href={`/projects/${v.projectSlug}`} className="text-[#814882] transition-colors hover:text-[#996c9a]">
                      View project →
                    </Link>
                  ) : null}
                  {v.packageSlug ? (
                    <Link href={`/offers/${v.packageSlug}`} className="text-[#814882] transition-colors hover:text-[#996c9a]">
                      View package →
                    </Link>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {portrait.length ? (
        <div className={cn(landscape.length ? 'mt-12 md:mt-16' : 'mt-0')}>
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e2e2] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-[#814882] text-white">
                <InstagramIcon className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-display text-[22px] font-normal uppercase leading-none text-black md:text-[26px]">Reels from the factory floor</h2>
            </div>
            {instagramUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#814882] transition-colors hover:text-[#996c9a]"
              >
                Follow on Instagram <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 xl:grid-cols-6">
            {portrait.map((v) => (
              <article key={v.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setActive(v)}
                  className="relative block aspect-[9/16] w-full overflow-hidden bg-[#2b172c] shadow-[0_3px_20px_rgba(0,0,0,0.14)]"
                  aria-label={`Play reel: ${v.title}`}
                >
                  {v.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={v.posterUrl}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
                    />
                  ) : null}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 transition-colors duration-500 group-hover:bg-black/20" aria-hidden="true" />
                  <DurationBadge duration={v.duration} />
                  <span className="absolute left-1/2 top-1/2 z-10 grid size-12 place-items-center rounded-full bg-white/95 text-[#814882] shadow-[0_6px_22px_rgba(0,0,0,0.3)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#814882] group-hover:text-white sm:size-14">
                    <Play className="ml-0.5 size-5 fill-current sm:size-[22px]" aria-hidden="true" />
                  </span>
                </button>
                <h3 className="mt-3 text-center font-display text-[13.5px] font-medium leading-snug text-black transition-colors duration-300 group-hover:text-[#814882] lg:text-[14.5px]">
                  <button type="button" onClick={() => setActive(v)}>
                    {v.title}
                  </button>
                </h3>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {instagramUrl ? (
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#e2e2e2] pt-8 sm:flex-row">
          <p className="text-center text-[15px] leading-relaxed text-[#4c4c4c] sm:text-left">
            More factory clips, project updates and behind-the-scenes reels on Instagram.
          </p>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sweep inline-flex h-[44px] shrink-0 items-center gap-2 rounded-[8px] bg-[#814882] px-5 text-[14px] font-medium text-white [--sweep-color:#996c9a]"
          >
            <InstagramIcon className="size-4" aria-hidden="true" /> Follow @gracewood_industry
          </a>
        </div>
      ) : null}

      {active ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#170d18]/95 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActive(null)
          }}
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            autoFocus
            className="fixed right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:bg-white/15 md:right-6 md:top-6"
            aria-label="Close video"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <div className="flex w-full flex-col items-center py-10">
            {active.source === 'mp4' && active.videoUrl ? (
              <video
                key={active.id}
                src={active.videoUrl}
                poster={active.posterUrl || undefined}
                controls
                autoPlay
                playsInline
                className={cn(
                  'bg-black object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]',
                  active.orientation === 'portrait'
                    ? 'max-h-[80vh] w-auto max-w-[92vw] rounded-[6px]'
                    : 'max-h-[76vh] w-full max-w-5xl rounded-[6px]',
                )}
              />
            ) : active.youtubeId ? (
              <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-[6px] bg-black shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
                <iframe
                  src={youtubeEmbed(active.youtubeId)}
                  title={active.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            ) : null}
            <div className="mt-5 max-w-2xl text-center">
              <p className="font-display text-[20px] font-medium leading-snug text-white md:text-[24px]">{active.title}</p>
              {active.description ? <p className="mt-2 text-[14px] leading-relaxed text-white/70">{active.description}</p> : null}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px]">
                {active.instagramUrl ? (
                  <a
                    href={active.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#fcc524] hover:underline"
                  >
                    <InstagramIcon className="size-4" aria-hidden="true" /> View on Instagram <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                {active.projectSlug ? (
                  <Link href={`/projects/${active.projectSlug}`} className="text-white underline underline-offset-4 hover:text-[#fcc524]">
                    View project
                  </Link>
                ) : null}
                {active.packageSlug ? (
                  <Link href={`/offers/${active.packageSlug}`} className="text-white underline underline-offset-4 hover:text-[#fcc524]">
                    View package
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
