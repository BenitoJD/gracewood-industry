'use client'

import { ArrowUpRight, Play, Volume2, X } from 'lucide-react'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import { PlanningModal } from '@/components/videos/PlanningModal'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useCallback, useEffect, useRef, useState } from 'react'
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
  credit?: string | null
  creditKind?: 'own' | 'licensed' | null
  sourceUrl?: string | null
  projectSlug?: string | null
  packageSlug?: string | null
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], iframe, [tabindex]:not([tabindex="-1"])'

function DurationBadge({ duration }: { duration?: string | null }) {
  if (!duration) return null
  return (
    <span className="absolute bottom-2.5 right-2.5 z-10 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium leading-none tracking-[0.02em] text-white">
      {duration}
    </span>
  )
}

function YoutubeGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

export function VideoGallery({
  videos,
  categoryLabels,
  instagramUrl,
  youtubeUrl,
}: {
  videos: VideoItem[]
  categoryLabels: Record<string, string>
  instagramUrl?: string | null
  youtubeUrl?: string | null
}) {
  const [filter, setFilter] = useState('')
  const [active, setActive] = useState<VideoItem | null>(null)
  const [planningOpen, setPlanningOpen] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)

  const cats = Array.from(new Set(videos.map((v) => v.category).filter((c): c is string => Boolean(c))))
  const filtered = filter ? videos.filter((v) => v.category === filter) : videos
  // D'LIFE 16:9 wall: up to nine tiles (3×3); portrait reels are cover-cropped into
  // the same wall so the row stays full, then repeated as cards in the reels section.
  const wallVideos = filtered.slice(0, 9)
  const portrait = filtered.filter((v) => v.orientation === 'portrait')
  const wallOdd = wallVideos.length % 2 === 1
  // Item-count aware reel grid so a 1–4 reel set never leaves empty columns in a 6-col wall.
  const reelGridClass =
    portrait.length === 1
      ? 'mx-auto grid w-full max-w-[280px] grid-cols-1 gap-x-4 gap-y-7'
      : portrait.length === 2
        ? 'mx-auto grid w-full max-w-[560px] grid-cols-2 gap-x-4 gap-y-7'
        : portrait.length === 3
          ? 'mx-auto grid w-full max-w-[840px] grid-cols-2 gap-x-4 gap-y-7 min-[576px]:grid-cols-3'
          : portrait.length === 4
            ? 'grid w-full grid-cols-2 gap-x-4 gap-y-7 min-[576px]:grid-cols-4'
            : portrait.length === 5
              ? 'grid w-full grid-cols-2 gap-x-4 gap-y-7 min-[576px]:grid-cols-3 min-[1200px]:grid-cols-5'
              : 'grid w-full grid-cols-2 gap-x-4 gap-y-7 min-[576px]:grid-cols-3 min-[992px]:grid-cols-4 min-[1200px]:grid-cols-6'

  const openVideo = (video: VideoItem) => {
    restoreRef.current = document.activeElement as HTMLElement | null
    setActive(video)
  }

  const closePlanning = useCallback(() => setPlanningOpen(false), [])

  useEffect(() => {
    if (!active) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setActive(null)
        return
      }
      if (e.key !== 'Tab') return
      const root = modalRef.current
      if (!root) return
      const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      )
      if (!focusables.length) {
        e.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const current = document.activeElement
      if (e.shiftKey) {
        if (current === first || !root.contains(current)) {
          e.preventDefault()
          last.focus()
        }
      } else if (current === last || !root.contains(current)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prevOverflow
      restoreRef.current?.focus?.()
    }
  }, [active])

  return (
    <div>
      {cats.length > 1 ? (
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('')}
            aria-pressed={!filter}
            className={cn(
              'inline-flex h-11 items-center rounded-[3px] border px-4 text-[13px] font-medium transition-colors duration-300',
              !filter
                ? 'border-[#5a3522] bg-[#5a3522] text-white'
                : 'border-[#e4d9cb] bg-white text-[#4a4038] hover:border-[#5a3522]/40 hover:bg-[#efe6d8] hover:text-[#5a3522]',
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
                'inline-flex h-11 items-center rounded-[3px] border px-4 text-[13px] font-medium transition-colors duration-300',
                filter === c
                  ? 'border-[#5a3522] bg-[#5a3522] text-white'
                  : 'border-[#e4d9cb] bg-white text-[#4a4038] hover:border-[#5a3522]/40 hover:bg-[#efe6d8] hover:text-[#5a3522]',
              )}
            >
              {categoryLabels[c] || c}
            </button>
          ))}
        </div>
      ) : null}

      {/* Job-work video wall: 16:9 posters with title, category, duration and short copy; 1 col <468 / 2 cols ≥468 / 3 cols ≥768 */}
      {wallVideos.length ? (
        <div className="-m-[6px] flex flex-wrap justify-center min-[1200px]:-m-2">
          {wallVideos.map((v, index) => {
            const label = v.category ? categoryLabels[v.category] || v.category : null
            // The 2-col band (468–767) leaves a lone 9th card: portrait reels repeat in the
            // reels section below, so hide the last odd portrait card there; landscape last
            // cards span both columns so the row is deliberately full instead of orphaned.
            const isOddLastInTwoCol = wallOdd && wallVideos.length > 1 && index === wallVideos.length - 1
            const oddBandClass = !isOddLastInTwoCol
              ? ''
              : v.orientation === 'portrait'
                ? 'min-[468px]:max-[767px]:hidden'
                : 'min-[468px]:max-[767px]:w-full'
            return (
              <article
                key={v.id}
                className={cn(
                  'group flex w-full flex-col p-[6px] min-[468px]:w-1/2 min-[768px]:w-1/3 min-[1200px]:p-2',
                  oddBandClass,
                )}
              >
                <div className="flex flex-1 flex-col overflow-hidden rounded-panel border border-line bg-card shadow-[0_3px_20px_rgba(0,0,0,0.07)] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(0,0,0,0.12)]">
                  <button
                    type="button"
                    onClick={() => openVideo(v)}
                    className="relative block aspect-video w-full overflow-hidden bg-[#2a1e16] text-left"
                    aria-label={`Play video: ${v.title}`}
                  >
                    {v.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.posterUrl}
                        alt={v.title}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
                      />
                    ) : null}
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/5 transition-colors duration-500 group-hover:bg-black/15"
                      aria-hidden="true"
                    />
                    {v.credit && v.creditKind ? (
                      <span className="absolute left-3 top-3 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                        {v.creditKind === 'licensed' ? 'Licensed film' : 'Gracewood original'}
                      </span>
                    ) : null}
                    <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                      <Volume2 className="size-3" aria-hidden="true" />
                      Sound
                    </span>
                    <span className="absolute left-1/2 top-1/2 z-10 grid size-12 place-items-center rounded-full bg-white/95 text-[#5a3522] shadow-[0_6px_22px_rgba(0,0,0,0.3)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#5a3522] group-hover:text-white min-[992px]:size-14">
                      <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col px-4 pb-5 pt-4 min-[992px]:px-5 min-[992px]:pb-6 min-[992px]:pt-5">
                    <h3 className="text-[18px] font-medium leading-snug text-ink transition-colors duration-300 group-hover:text-evergreen min-[992px]:text-[19px]">
                      <button type="button" onClick={() => openVideo(v)} className="text-left">
                        {v.title}
                      </button>
                    </h3>
                    {label || v.duration ? (
                      <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] leading-none text-muted">
                        {label ? <span className="font-semibold uppercase tracking-[0.14em] text-evergreen">{label}</span> : null}
                        {label && v.duration ? <span className="h-3 w-px bg-line" aria-hidden="true" /> : null}
                        {v.duration ? <span className="font-medium tabular-nums">{v.duration}</span> : null}
                      </p>
                    ) : null}
                    {v.description ? (
                      <p className="mt-2 line-clamp-2 text-[14px] leading-[22px] text-body">{v.description}</p>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : null}

      {/* D'LIFE .btnGrp CTA row */}
      <div className="-mx-[9px] -my-[7px] flex flex-wrap justify-center pt-[35px] min-[576px]:pt-[95px]">
        {youtubeUrl ? (
          <div className="px-[9px] py-[7px]">
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sweep flex h-[44px] items-center justify-center rounded-[5px] border border-[#4a4038] bg-transparent px-[15px] text-[12px] font-medium text-black [--sweep-color:#ffffff] hover:border-[#5a3522] hover:text-[#5a3522] min-[468px]:h-[45px] min-[468px]:rounded-[8px] min-[468px]:px-[15px] min-[992px]:px-5 min-[992px]:text-[13px]"
            >
              <span className="pr-[12px] min-[992px]:pr-[18px]">View More Videos on Our YouTube Channel</span>
              <YoutubeGlyph className="w-[26px] shrink-0 text-[#ff0000] min-[468px]:w-9" />
            </a>
          </div>
        ) : null}
        <div className="px-[9px] py-[7px]">
          <button
            type="button"
            onClick={() => setPlanningOpen(true)}
            className="dl-btn-main btn-sweep [--sweep-color:#7a5235]"
          >
            Send Your Cut List for a Quote
          </button>
        </div>
      </div>

      {portrait.length ? (
        <div className="mt-14 min-[768px]:mt-20">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#e4d9cb] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-[#5a3522] text-white">
                <InstagramIcon className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-display text-[22px] font-normal uppercase leading-none text-black min-[768px]:text-[26px]">
                Vertical reels: CNC in close-up
              </h2>
            </div>
            {instagramUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5a3522] transition-colors hover:text-[#d9a441]"
              >
                Follow on Instagram <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
          <div className={cn(reelGridClass)}>
            {portrait.map((v) => (
              <article key={v.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => openVideo(v)}
                  className="relative block aspect-[9/16] w-full overflow-hidden bg-[#2a1e16] shadow-[0_3px_20px_rgba(0,0,0,0.14)]"
                  aria-label={`Play reel: ${v.title}`}
                >
                  {v.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={v.posterUrl}
                      alt={`${v.title} poster`}
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
                    />
                  ) : null}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 transition-colors duration-500 group-hover:bg-black/20" aria-hidden="true" />
                  {v.credit && v.creditKind ? (
                    <span className="absolute left-2 top-2 z-10 rounded-full bg-black/65 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                      {v.creditKind === 'licensed' ? 'Licensed film' : 'Gracewood original'}
                    </span>
                  ) : null}
                  <DurationBadge duration={v.duration} />
                  <span className="absolute left-1/2 top-1/2 z-10 grid size-12 place-items-center rounded-full bg-white/95 text-[#5a3522] shadow-[0_6px_22px_rgba(0,0,0,0.3)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#5a3522] group-hover:text-white min-[576px]:size-14">
                    <Play className="ml-0.5 size-5 fill-current min-[576px]:size-[22px]" aria-hidden="true" />
                  </span>
                </button>
                <h3 className="mt-1.5 text-center font-display text-[13.5px] font-medium leading-snug text-black transition-colors duration-300 group-hover:text-[#5a3522] min-[992px]:text-[14.5px]">
                  <button
                    type="button"
                    onClick={() => openVideo(v)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center px-1"
                  >
                    {v.title}
                  </button>
                </h3>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {active ? (
        <div
          ref={modalRef}
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#1b1611]/95 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActive(null)
          }}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setActive(null)}
            className="fixed right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/25 bg-black/30 text-white transition-colors hover:bg-white/15 md:right-6 md:top-6"
            aria-label="Close video"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <div className="flex w-full flex-col items-center py-10">
            {active.source === 'mp4' && active.videoUrl ? (
              active.orientation === 'portrait' ? (
                <video
                  key={active.id}
                  src={active.videoUrl}
                  poster={active.posterUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[80vh] w-auto max-w-[92vw] rounded-[6px] bg-black object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
                />
              ) : (
                <div className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-[6px] bg-black shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
                  <video
                    key={active.id}
                    src={active.videoUrl}
                    poster={active.posterUrl || undefined}
                    controls
                    autoPlay
                    playsInline
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                </div>
              )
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
              {active.credit ? (
                <p className="mt-2 text-[11.5px] leading-relaxed text-white/50">
                  {active.sourceUrl ? (
                    <a
                      href={active.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline-offset-2 hover:text-[#d9a441] hover:underline"
                    >
                      {active.credit}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  ) : (
                    active.credit
                  )}
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px]">
                {active.instagramUrl ? (
                  <a
                    href={active.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#d9a441] hover:underline"
                  >
                    <InstagramIcon className="size-4" aria-hidden="true" /> View on Instagram <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                {active.projectSlug ? (
                  <Link href={`/projects/${active.projectSlug}`} className="text-white transition-colors hover:text-[#d9a441]">
                    View case study
                  </Link>
                ) : null}
                {active.packageSlug ? (
                  <Link href="/offers" className="text-white transition-colors hover:text-[#d9a441]">
                    View price list
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {planningOpen ? <PlanningModal open onClose={closePlanning} /> : null}
    </div>
  )
}
