import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/format'

// v=2 busts browser / Next Image caches of the old white-backed PNG (the optimizer caches by URL for hours).
const LOGO_SRC = '/logo/gracewood-logo.png?v=2'
const LOGO_WHITE_SRC = '/logo/gracewood-logo-white.png?v=1'
const WORDMARK_SRC = '/logo/gracewood-wordmark.svg'
const WORDMARK_WHITE_SRC = '/logo/gracewood-wordmark-white.svg'

/**
 * Gracewood Industry brand mark: official GW logo on transparent background.
 * tone="white" renders the monochrome white lockup for the purple header column and dark footer bar.
 * variant="wordmark" renders the wide GRACEWOOD INDUSTRY lockup used in the header rail.
 */
export function Logo({
  size = 'md',
  className,
  href = '/',
  priority = true,
  tone = 'purple',
  variant = 'mark',
}: {
  tone?: 'purple' | 'white'
  size?: 'sm' | 'md' | 'mark'
  variant?: 'mark' | 'wordmark'
  className?: string
  href?: string | null
  priority?: boolean
}) {
  const wordmark = variant === 'wordmark'
  const src = wordmark
    ? tone === 'white'
      ? WORDMARK_WHITE_SRC
      : WORDMARK_SRC
    : tone === 'white'
      ? LOGO_WHITE_SRC
      : LOGO_SRC
  const dims = size === 'sm' ? 'size-12' : size === 'mark' ? 'size-[54px]' : 'size-14'
  const image = (
    <Image
      src={src}
      alt={href === null ? '' : 'Gracewood Industry'}
      width={wordmark ? 156 : 512}
      height={wordmark ? 51 : 512}
      priority={priority}
      className={wordmark ? 'block h-[52px] w-full object-contain' : 'size-full object-contain'}
    />
  )
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center overflow-hidden',
    wordmark ? 'w-[130px]' : dims,
    className,
  )
  if (href === null) {
    return (
      <span className={classes} aria-hidden="true">
        {image}
      </span>
    )
  }
  return (
    <Link href={href} aria-label="Gracewood Industry: Home" className={classes}>
      {image}
    </Link>
  )
}
