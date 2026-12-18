'use client'

import { Play, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'
import { youtubeEmbed, youtubeThumb } from '@/lib/video'

export type VideoItem = {
  id: number
  title: string
  description?: string | null
  category?: string | null
  youtubeId: string
  projectSlug?: string | null
  packageSlug?: string | null
}

export function VideoGallery({ videos, categoryLabels }: { videos: VideoItem[]; categoryLabels: Record<string, string> }) {
  const [filter, setFilter] = useState('')
  const [active, setActive] = useState<VideoItem | null>(null)
  const cats = Array.from(new Set(videos.map((v) => v.category).filter((c): c is string => Boolean(c))))
  const filtered = filter ? videos.filter((v) => v.category === filter) : videos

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
        <div className="mb-7 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter('')}
            aria-pressed={!filter}
            className={cn(
              'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors',
              !filter ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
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
                'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors',
                filter === c ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
              )}
            >
              {categoryLabels[c] || c}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((v) => (
          <li key={v.id}>
            <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-overlay">
              <button
                type="button"
                onClick={() => setActive(v)}
                className="relative block aspect-video w-full overflow-hidden bg-evergreen-deep text-left"
                aria-label={`Play video: ${v.title}`}
              >
                <Image
                  src={youtubeThumb(v.youtubeId)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 bg-evergreen-deep/25 transition-colors group-hover:bg-evergreen-deep/10" aria-hidden="true" />
                <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brass text-evergreen-deep shadow-overlay transition-transform duration-300 group-hover:scale-110" aria-hidden="true">
                  <Play className="ml-0.5 size-6 fill-current" />
                </span>
                {v.category ? (
                  <span className="absolute left-3 top-3 rounded-full bg-evergreen-deep/80 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brass-light backdrop-blur">
                    {categoryLabels[v.category] || v.category}
                  </span>
                ) : null}
              </button>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl leading-snug text-ink group-hover:text-evergreen">{v.title}</h3>
                {v.description ? <p className="mt-2 line-clamp-2 text-sm text-body">{v.description}</p> : null}
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm font-semibold">
                  {v.projectSlug ? (
                    <Link href={`/projects/${v.projectSlug}`} className="text-evergreen link-underline">
                      View project →
                    </Link>
                  ) : null}
                  {v.packageSlug ? (
                    <Link href={`/offers/${v.packageSlug}`} className="text-evergreen link-underline">
                      View package →
                    </Link>
                  ) : null}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {active ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-evergreen-deep/97 p-4 backdrop-blur-sm md:p-8" role="dialog" aria-modal="true" aria-label={active.title}>
          <button
            type="button"
            onClick={() => setActive(null)}
            autoFocus
            className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-control border border-canvas/25 text-canvas hover:bg-canvas/10 md:right-6 md:top-6"
            aria-label="Close video"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <div className="w-full max-w-4xl">
            <div className="relative aspect-video overflow-hidden rounded-card bg-black shadow-overlay">
              <iframe
                src={youtubeEmbed(active.youtubeId)}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <p className="mt-4 text-center font-display text-xl text-canvas md:text-2xl">{active.title}</p>
            {active.description ? <p className="mx-auto mt-1.5 max-w-2xl text-center text-sm text-canvas/65">{active.description}</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
