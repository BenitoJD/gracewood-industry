import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/format'

const LOGO_SRC = '/logo/gracewood-logo.png'

/**
 * Gracewood Industry brand mark — the official GW wood-grain logo, cropped to a clean square on white.
 * Use a white-backed circular clip (`rounded-full bg-white`) when placing it on purple/dark surfaces.
 */
export function Logo({
  size = 'md',
  className,
  href = '/',
  priority = true,
}: {
  /** Kept for call-site compatibility; the official logo uses its own brand colours. */
  tone?: 'purple' | 'white'
  size?: 'sm' | 'md' | 'mark'
  className?: string
  href?: string | null
  priority?: boolean
}) {
  const dims = size === 'sm' ? 'size-12' : size === 'mark' ? 'size-[54px]' : 'size-14'
  const image = (
    <Image
      src={LOGO_SRC}
      alt={href === null ? '' : 'Gracewood Industry'}
      width={512}
      height={512}
      priority={priority}
      className="size-full object-contain"
    />
  )
  const classes = cn('inline-flex shrink-0 items-center justify-center overflow-hidden', dims, className)
  if (href === null) {
    return (
      <span className={classes} aria-hidden="true">
        {image}
      </span>
    )
  }
  return (
    <Link href={href} aria-label="Gracewood Industry — Home" className={classes}>
      {image}
    </Link>
  )
}
