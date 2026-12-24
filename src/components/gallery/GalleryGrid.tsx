'use client'

import { ChevronDown, ZoomIn } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Lightbox } from '@/components/gallery/Lightbox'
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
}

/** Job-work gallery listing: 16 initial (4×4) / 6 mobile, +4 / +3 per Load More. */
const INITIAL_DESKTOP = 16
const INITIAL_MOBILE = 6
const STEP_DESKTOP = 4
const STEP_MOBILE = 3
const DESKTOP_MQ = '(min-width: 1200px)'

export function GalleryGrid({ images, initial }: Props) {
  const [room, setRoom] = useState(initial?.room || '')
  const [style, setStyle] = useState(initial?.style || '')
  const [city, setCity] = useState(initial?.city || '')
  // Deterministic SSR limits for both breakpoints. Extra server-rendered tiles stay in
  // the DOM with CSS visibility classes (`hidden min-[1200px]:block`), so mobile never
  // collapses from 16 tiles to 6 after hydration when the 4-col grid starts at 1200px.
  const [limits, setLimits] = useState({ desktop: INITIAL_DESKTOP, mobile: INITIAL_MOBILE })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)

  const facets = useMemo(() => {
    const uniq = (key: 'room' | 'style' | 'city') =>
      Array.from(new Set(images.map((i) => i[key]).filter((v): v is string => Boolean(v)))).sort()
    return { room: uniq('room'), style: uniq('style'), city: uniq('city') }
  }, [images])

  const hasFilters = facets.room.length > 1 || facets.style.length > 1 || facets.city.length > 1
  const activeFilterCount = [room, style, city].filter(Boolean).length

  const filtered = useMemo(
    () =>
      images.filter(
        (i) => (!room || i.room === room) && (!style || i.style === style) && (!city || i.city === city),
      ),
    [images, room, style, city],
  )

  const resetLimits = () => setLimits({ desktop: INITIAL_DESKTOP, mobile: INITIAL_MOBILE })

  const withReset = (setter: (v: string) => void) => (v: string) => {
    setter(v)
    resetLimits()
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

  const lightboxItems = useMemo(
    () =>
      filtered.map((img) => ({
        src: img.src,
        alt: img.alt,
        caption: img.caption || img.alt,
        meta: [img.album, img.room, img.style, img.city].filter(Boolean).join(' · '),
      })),
    [filtered],
  )

  const needsDesktop = limits.desktop < filtered.length
  const needsMobile = limits.mobile < filtered.length
  const rendered = filtered.slice(0, Math.max(limits.desktop, limits.mobile))
  const filteredLabel = room || style || city ? ' (filtered)' : ''

  const loadMore = () => {
    const desktop = window.matchMedia(DESKTOP_MQ).matches
    setLimits((prev) =>
      desktop
        ? { ...prev, desktop: Math.min(filtered.length, prev.desktop + STEP_DESKTOP) }
        : { ...prev, mobile: Math.min(filtered.length, prev.mobile + STEP_MOBILE) },
    )
  }

  return (
    <div id="interior-gallery" className="scroll-mt-[120px]">
      {hasFilters ? (
        <div className="mb-6">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-controls="gallery-filters"
              className="inline-flex h-11 items-center gap-1.5 rounded-[3px] border border-[#5a3522] bg-white px-3 text-[13px] font-medium text-[#5a3522] transition-colors hover:bg-[#efe6d8] min-[1200px]:hidden"
            >
              Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
              <ChevronDown
                className={cn('size-4 transition-transform duration-300', filtersOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            <p className="text-[13px] text-[#6e665c] min-[1200px]:ml-auto" aria-live="polite">
              <span className="min-[1200px]:hidden">
                Showing {Math.min(limits.mobile, filtered.length)} of {filtered.length} photos{filteredLabel}
              </span>
              <span className="hidden min-[1200px]:inline">
                Showing {Math.min(limits.desktop, filtered.length)} of {filtered.length} photos{filteredLabel}
              </span>
            </p>
          </div>
          <div
            id="gallery-filters"
            className={cn(
              'mt-3 flex flex-wrap items-start gap-x-6 gap-y-2.5 min-[1200px]:mt-4',
              filtersOpen ? 'flex' : 'hidden min-[1200px]:flex',
            )}
          >
            <FilterRow label="Process" options={facets.room} value={room} onChange={withReset(setRoom)} />
            <FilterRow label="Finish" options={facets.style} value={style} onChange={withReset(setStyle)} />
            <FilterRow label="City" options={facets.city} value={city} onChange={withReset(setCity)} />
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
          <p className="font-display text-xl text-ink">No photos match those filters.</p>
          <button
            type="button"
            onClick={() => {
              setRoom('')
              setStyle('')
              setCity('')
              resetLimits()
            }}
            className="mt-3 text-sm font-semibold text-[#5a3522] transition-colors hover:text-[#d9a441]"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <ul className="-mx-[3px] flex flex-wrap">
          {rendered.map((img, i) => {
            const showDesktop = i < limits.desktop
            const showMobile = i < limits.mobile
            return (
              <li
                key={`${img.src}-${i}`}
                className={cn(
                  'w-full p-[3px] min-[576px]:w-1/2 min-[768px]:w-1/3 min-[1200px]:w-1/4',
                  showDesktop && showMobile
                    ? ''
                    : showDesktop
                      ? 'hidden min-[1200px]:block'
                      : showMobile
                        ? 'min-[1200px]:hidden'
                        : 'hidden',
                )}
              >
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  className="group relative block h-[270px] w-full overflow-hidden bg-sand text-left"
                  aria-label={`Open photo: ${img.caption || img.alt}`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, (min-width: 576px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
                  />
                  <span
                    className="absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-[600ms] group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  <ZoomIn
                    className="absolute left-1/2 top-1/2 size-[45px] -translate-x-1/2 -translate-y-1/2 stroke-[1.25] text-white opacity-0 transition-opacity duration-[600ms] group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {needsDesktop || needsMobile ? (
        <div
          className={cn(
            'mt-5 justify-center min-[1200px]:justify-end',
            needsDesktop && needsMobile
              ? 'flex'
              : needsDesktop
                ? 'hidden min-[1200px]:flex'
                : 'flex min-[1200px]:hidden',
          )}
        >
          <button
            type="button"
            onClick={loadMore}
            className="dl-load-btn btn-sweep [--sweep-color:#7a5235] hover:text-white"
          >
            <span>Load More</span>
            <ChevronDown className="size-[13px] shrink-0 min-[1200px]:size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <Lightbox
        items={lightboxItems}
        index={lightbox}
        onClose={close}
        onIndexChange={setLightbox}
        label="Photo viewer"
      />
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
      <span className="min-w-14 shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6e665c]">{label}</span>
      <button
        type="button"
        onClick={() => onChange('')}
        aria-pressed={!value}
        className={cn(
          'h-11 rounded-[3px] border px-4 text-[13px] font-medium transition-colors duration-300',
          !value
            ? 'border-[#5a3522] bg-[#5a3522] text-white'
            : 'border-[#e4d9cb] bg-white text-[#4a4038] hover:border-[#5a3522]/40 hover:bg-[#efe6d8] hover:text-[#5a3522]',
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
            'h-11 rounded-[3px] border px-4 text-[13px] font-medium transition-colors duration-300',
            value === opt
              ? 'border-[#5a3522] bg-[#5a3522] text-white'
              : 'border-[#e4d9cb] bg-white text-[#4a4038] hover:border-[#5a3522]/40 hover:bg-[#efe6d8] hover:text-[#5a3522]',
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}
