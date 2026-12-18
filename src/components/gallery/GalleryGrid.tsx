'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/format'

export type GalleryImage = {
  src: string
  alt: string
  caption?: string | null
  room?: string | null
  style?: string | null
  city?: string | null
  album?: string | null
}

type Props = {
  images: GalleryImage[]
  initial?: { room?: string; style?: string; city?: string }
  pageSize?: number
}

export function GalleryGrid({ images, initial, pageSize = 12 }: Props) {
  const [room, setRoom] = useState(initial?.room || '')
  const [style, setStyle] = useState(initial?.style || '')
  const [city, setCity] = useState(initial?.city || '')
  const [visible, setVisible] = useState(pageSize)
  const [lightbox, setLightbox] = useState<number | null>(null)

  const facets = useMemo(() => {
    const uniq = (key: 'room' | 'style' | 'city') =>
      Array.from(new Set(images.map((i) => i[key]).filter((v): v is string => Boolean(v)))).sort()
    return { room: uniq('room'), style: uniq('style'), city: uniq('city') }
  }, [images])

  const filtered = useMemo(
    () =>
      images.filter(
        (i) => (!room || i.room === room) && (!style || i.style === style) && (!city || i.city === city),
      ),
    [images, room, style, city],
  )

  const withReset = (setter: (v: string) => void) => (v: string) => {
    setter(v)
    setVisible(pageSize)
  }

  useEffect(() => {
    const params = new URLSearchParams()
    if (room) params.set('room', room)
    if (style) params.set('style', style)
    if (city) params.set('city', city)
    const qs = params.toString()
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
  }, [room, style, city])

  const close = useCallback(() => setLightbox(null), [])
  const prev = useCallback(() => setLightbox((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length)), [filtered.length])
  const next = useCallback(() => setLightbox((i) => (i === null ? i : (i + 1) % filtered.length)), [filtered.length])

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightbox, close, prev, next])

  const active = lightbox !== null ? filtered[lightbox] : null

  return (
    <div>
      {/* Filters */}
      <div className="space-y-3">
        <FilterRow label="Room" options={facets.room} value={room} onChange={withReset(setRoom)} />
        <FilterRow label="Style" options={facets.style} value={style} onChange={withReset(setStyle)} />
        <FilterRow label="City" options={facets.city} value={city} onChange={withReset(setCity)} />
      </div>
      <p className="mt-5 text-sm text-muted" aria-live="polite">
        Showing {Math.min(visible, filtered.length)} of {filtered.length} photos
        {room || style || city ? ' (filtered)' : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-card border border-dashed border-line bg-card p-10 text-center">
          <p className="font-display text-xl text-ink">No photos match those filters.</p>
          <button
            type="button"
            onClick={() => {
              setRoom('')
              setStyle('')
              setCity('')
              setVisible(pageSize)
            }}
            className="mt-3 text-sm font-semibold text-evergreen link-underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {filtered.slice(0, visible).map((img, i) => (
            <li key={`${img.src}-${i}`}>
              <button
                type="button"
                onClick={() => setLightbox(i)}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-card bg-sand text-left"
                aria-label={`Open photo: ${img.caption || img.alt}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-evergreen-deep/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                {(img.room || img.city) && (
                  <span className="absolute bottom-3 left-3 right-3 translate-y-1.5 text-xs font-medium text-canvas opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    {[img.room, img.city].filter(Boolean).join(' · ')}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {visible < filtered.length ? (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="inline-flex h-11 items-center justify-center rounded-control border border-evergreen/25 px-6 text-sm font-medium text-evergreen transition-colors hover:bg-evergreen hover:text-canvas"
          >
            Load more photos
          </button>
        </div>
      ) : null}

      {/* Lightbox */}
      {active ? (
        <div className="fixed inset-0 z-[70] flex flex-col bg-evergreen-deep/97 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <div className="flex items-center justify-between px-4 py-3 text-canvas md:px-6">
            <span className="text-xs text-canvas/60">
              {(lightbox ?? 0) + 1} / {filtered.length}
            </span>
            <button type="button" onClick={close} autoFocus className="grid size-11 place-items-center rounded-control border border-canvas/20 text-canvas hover:bg-canvas/10" aria-label="Close photo viewer">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-3 pb-3 md:px-16">
            <button type="button" onClick={prev} className="absolute left-2 z-10 grid size-11 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60 md:left-5" aria-label="Previous photo">
              <ChevronLeft className="size-6" aria-hidden="true" />
            </button>
            <div className="relative flex h-full w-full items-center justify-center">
              <Image key={active.src} src={active.src} alt={active.alt} fill sizes="100vw" className="object-contain" priority />
            </div>
            <button type="button" onClick={next} className="absolute right-2 z-10 grid size-11 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60 md:right-5" aria-label="Next photo">
              <ChevronRight className="size-6" aria-hidden="true" />
            </button>
          </div>
          <div className="px-5 pb-5 text-center md:px-10">
            {active.caption ? <p className="font-display text-lg text-canvas">{active.caption}</p> : null}
            <p className="mt-1 text-xs text-canvas/55">{[active.album, active.room, active.style, active.city].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
}) {
  if (!options.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-14 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</span>
      <button
        type="button"
        onClick={() => onChange('')}
        aria-pressed={!value}
        className={cn(
          'h-9 rounded-full border px-3.5 text-sm font-medium transition-colors',
          !value ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
        )}
      >
        All
      </button>
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(value === opt ? '' : opt)}
          aria-pressed={value === opt}
          className={cn(
            'h-9 rounded-full border px-3.5 text-sm font-medium transition-colors',
            value === opt ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}
