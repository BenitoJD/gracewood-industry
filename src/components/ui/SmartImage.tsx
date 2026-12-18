import Image from 'next/image'
import { cn, normalizeMediaUrl } from '@/lib/format'
import { one } from '@/lib/relations'
import type { Media } from '@/lib/types'

const PALETTES: [string, string, string][] = [
  ['#3a203b', '#814882', '#fcc524'],
  ['#2b172c', '#6f3b70', '#f6dd8a'],
  ['#4c2d4d', '#965b97', '#ffe08a'],
  ['#3d2340', '#a56ba6', '#fcc524'],
  ['#51334f', '#7a467b', '#ffe9a8'],
  ['#2f1d30', '#8f5a90', '#fcc524'],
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

type SmartImageProps = {
  media: Media | number | null | undefined
  alt?: string
  label?: string
  seed?: string
  className?: string
  sizes?: string
  priority?: boolean
  fill?: boolean
}

/**
 * Renders an optimised next/image when a Media upload exists, otherwise a styled placeholder.
 * Fill-mode by default so it can sit inside any aspect-ratio container.
 */
export function SmartImage({ media, alt, label, seed, className, sizes = '(min-width: 1024px) 50vw, 100vw', priority }: SmartImageProps) {
  const m = one(media)
  const url = normalizeMediaUrl(m?.url)
  const resolvedAlt = alt ?? m?.alt ?? label ?? ''
  if (url) {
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
