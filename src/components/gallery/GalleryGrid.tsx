'use client'

import { ChevronDown, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react'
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
      <div className="space-y-2.5">
        <FilterRow label="Room" options={facets.room} value={room} onChange={withReset(setRoom)} />
        <FilterRow label="Style" options={facets.style} value={style} onChange={withReset(setStyle)} />
        <FilterRow label="City" options={facets.city} value={city} onChange={withReset(setCity)} />
      </div>
      <p className="mt-4 text-[13px] text-[#818285]" aria-live="polite">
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
        <ul className="mt-5 grid grid-cols-2 gap-[6px] md:grid-cols-4">
          {filtered.slice(0, visible).map((img, i) => (
            <li key={`${img.src}-${i}`}>
              <button
                type="button"
                onClick={() => setLightbox(i)}
                className="group relative block aspect-[6/5] w-full overflow-hidden bg-sand text-left"
                aria-label={`Open photo: ${img.caption || img.alt}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
                />
                <span className="absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
                <span className="absolute left-1/2 top-1/2 grid size-[52px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 text-white opacity-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100">
                  <ZoomIn className="size-[22px]" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {visible < filtered.length ? (
        <div className="mt-8 flex justify-center md:justify-end">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="btn-sweep inline-flex h-[43px] min-w-[165px] items-center justify-center gap-1.5 rounded-[3px] bg-[#f5eaf5] px-5 text-[15px] font-medium text-[#814882] transition-colors duration-300 [--sweep-color:#996c9a] hover:text-white"
          >
            Load More <ChevronDown className="size-4" aria-hidden="true" />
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
      <span className="w-14 shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#818285]">{label}</span>
      <button
        type="button"
        onClick={() => onChange('')}
        aria-pressed={!value}
        className={cn(
          'h-9 rounded-[3px] border px-4 text-[13px] font-medium transition-colors duration-300',
          !value ? 'border-[#814882] bg-[#814882] text-white' : 'border-[#e2e2e2] bg-white text-[#4c4c4c] hover:border-[#814882]/40 hover:bg-[#f5eaf5] hover:text-[#814882]',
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
            'h-9 rounded-[3px] border px-4 text-[13px] font-medium transition-colors duration-300',
            value === opt ? 'border-[#814882] bg-[#814882] text-white' : 'border-[#e2e2e2] bg-white text-[#4c4c4c] hover:border-[#814882]/40 hover:bg-[#f5eaf5] hover:text-[#814882]',
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}
