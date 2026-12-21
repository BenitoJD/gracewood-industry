import Image from 'next/image'
import { cn, normalizeMediaUrl } from '@/lib/format'
import { one } from '@/lib/relations'
import type { Media } from '@/lib/types'

const PALETTES: [string, string, string][] = [
  ['#2a1e16', '#5a3b22', '#d9a441'],
  ['#1f3d30', '#3b6350', '#e8c892'],
  ['#3f2c1c', '#7a5734', '#e2b877'],
  ['#36261b', '#6b4d31', '#d9a441'],
  ['#4a3523', '#8a6338', '#f0d19b'],
  ['#1a2c24', '#355745', '#d9a441'],
]

function hashString(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

/** Intentional-looking artwork placeholder used until real photography is uploaded. */
export function Placeholder({
  seed,
  label,
  className,
  compact = false,
}: {
  seed: string
  label?: string
  className?: string
  compact?: boolean
}) {
  const [a, b, c] = PALETTES[hashString(seed) % PALETTES.length]
  return (
    <div
      className={cn('relative isolate flex h-full w-full items-end overflow-hidden', className)}
      style={{ background: `linear-gradient(135deg, ${a} 0%, ${b} 100%)` }}
      aria-hidden="true"
    >
      {/* abstract arch + slats */}
      <div className="absolute inset-0 opacity-70">
        <div
          className="absolute -right-[12%] top-[8%] h-[78%] w-[46%] rounded-t-full"
          style={{ background: `linear-gradient(180deg, ${c}55, ${c}10)` }}
        />
        <div className="absolute left-[8%] top-[14%] h-[88%] w-[26%] rounded-t-[999px] border border-white/15" />
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/45 to-transparent" />
        <div
          className="absolute bottom-[22%] left-[8%] right-[8%] h-px opacity-40"
          style={{ background: `linear-gradient(90deg, transparent, ${c}, transparent)` }}
        />
      </div>
      {label && !compact ? (
        <span className="relative z-10 p-4 font-display text-lg leading-tight text-white/90 md:p-5 md:text-xl" style={{ fontFamily: 'var(--font-display)' }}>
          {label}
        </span>
      ) : null}
    </div>
  )
}

export type SmartImageProps = {
  media: Media | number | null | undefined
  alt?: string
  label?: string
  seed?: string
  /** Applied to the foreground image. For `contain`, use layout/transform utilities, not `object-cover`. */
  className?: string
  sizes?: string
  priority?: boolean
  fill?: boolean
  /**
   * `cover` (default) fills the frame and crops overflow.
   * `contain` shows the full image on a blurred, darkened copy of itself. The positioned parent should be
   * `relative` (and ideally `overflow-hidden`); the blurred backdrop clips itself internally.
   */
  fit?: 'cover' | 'contain'
}

/**
 * Renders an optimised next/image when a Media upload exists, otherwise a styled placeholder.
 * Fill-mode by default so it can sit inside any aspect-ratio container.
 */
export function SmartImage({
  media,
  alt,
  label,
  seed,
  className,
  sizes = '(min-width: 1024px) 50vw, 100vw',
  priority,
  fit = 'cover',
}: SmartImageProps) {
  const m = one(media)
  const url = normalizeMediaUrl(m?.url)
  const resolvedAlt = alt ?? m?.alt ?? label ?? ''
  if (url) {
    if (fit === 'contain') {
      return (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#14110d]">
            <Image
              src={url}
              alt=""
              fill
              sizes={sizes}
              className="scale-110 object-cover opacity-75 blur-2xl"
            />
            <span className="absolute inset-0 bg-gradient-to-br from-[#14110d]/75 via-[#14110d]/60 to-[#14110d]/80" />
          </div>
          <Image
            src={url}
            alt={resolvedAlt}
            fill
            sizes={sizes}
            priority={priority}
            className={cn('object-contain', className)}
          />
        </>
      )
    }
    return (
      <Image
        src={url}
        alt={resolvedAlt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn('object-cover', className)}
      />
    )
  }
  return <Placeholder seed={seed ?? label ?? resolvedAlt ?? 'gracewood'} label={label ?? alt} className={className} />
}
