import { Quote } from 'lucide-react'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

/**
 * Local monogram fallback: use the first letters of the first two substantive names,
 * skipping "&"/"and" connectors and honorifics (so "Suresh & Meena K." → "SM",
 * "Dr. Lakshmi S." → "LS", never "S&").
 */
function avatarInitials(name?: string): string {
  const raw = (name ?? '').trim()
  if (!raw) return 'G'
  const words = raw
    .replace(/&/g, ' ')
    .replace(/\band\b/gi, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !/^(mr|mrs|ms|dr|prof|shri|smt)$/i.test(word))
  if (!words.length) return raw.charAt(0).toUpperCase()
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase()
}

/**
 * Circular white-ringed avatar with the evergreen quote badge at bottom-right.
 * Uses the partner photo when uploaded, otherwise an on-brand monogram in the same
 * circular photo box so cards keep consistent proportions.
 */
export function TestimonialAvatar({
  name,
  photo,
  className,
  badgeClassName,
}: {
  name: string
  photo?: Media | number | null
  className?: string
  badgeClassName?: string
}) {
  const media = photo && typeof photo === 'object' ? (photo as Media) : null
  return (
    <div
      className={cn(
        'relative shrink-0 rounded-full bg-white p-[4px] shadow-[0_3px_20px_rgba(0,0,0,0.1)] min-[576px]:p-[6px]',
        className,
      )}
    >
      <div className="relative size-full overflow-hidden rounded-full bg-[#efe6d8]">
        {media?.url ? (
          <SmartImage media={media} alt={`${name} portrait`} seed={name} sizes="180px" className="object-cover" />
        ) : (
          <span
            className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#58705c_0%,#1f3d30_58%,#2a1e16_100%)] font-display text-[1.85rem] font-medium leading-none tracking-[0.02em] text-white/95 select-none min-[576px]:text-[2.15rem] min-[1441px]:text-[2.9rem]"
            aria-hidden="true"
          >
            {avatarInitials(name)}
          </span>
        )}
      </div>
      <span
        className={cn(
          'absolute bottom-0 right-[20px] z-10 grid size-[26px] place-items-center rounded-full bg-[#1f3d30] text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] min-[576px]:size-[32px]',
          badgeClassName,
        )}
        aria-hidden="true"
      >
        <Quote className="size-[46%] fill-current" strokeWidth={0} />
      </span>
    </div>
  )
}
