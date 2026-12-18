import Link from 'next/link'
import { cn } from '@/lib/format'

/**
 * Gracewood wordmark — a two-weight geometric wordmark in the D'LIFE-style block logo treatment.
 * - tone "purple": purple wordmark for white / light surfaces
 * - tone "white": white wordmark for purple / dark surfaces
 * - size "mark": compact stacked mark for the circular mobile-nav button
 */
export function Logo({
  tone = 'purple',
  size = 'md',
  className,
  href = '/',
}: {
  tone?: 'purple' | 'white'
  size?: 'sm' | 'md' | 'mark'
  className?: string
  href?: string
}) {
  const color = tone === 'white' ? 'text-white' : 'text-[#814882]'

  if (size === 'mark') {
    return (
      <span className={cn('flex flex-col items-center justify-center leading-none', color, className)} aria-hidden="true">
        <span className="text-[13px] font-black uppercase leading-none tracking-[-0.02em]">Grace</span>
        <span className="mt-[1px] text-[11px] font-light uppercase leading-none tracking-[0.14em]">Wood</span>
      </span>
    )
  }

  return (
    <Link
      href={href}
      aria-label="Gracewood Industry — Home"
      className={cn('inline-flex min-w-0 flex-col items-center justify-center leading-none', color, className)}
    >
      <span
        className={cn(
          'whitespace-nowrap font-black uppercase leading-none tracking-[-0.025em]',
          size === 'sm' ? 'text-[20px]' : 'text-[25px]',
        )}
      >
        GRACE<span className="font-light tracking-[-0.01em]">WOOD</span>
      </span>
      <span
        className={cn(
          'font-medium uppercase leading-none',
          size === 'sm' ? 'mt-1 text-[7px] tracking-[0.32em]' : 'mt-1.5 text-[9px] tracking-[0.36em]',
        )}
      >
        Industry
      </span>
    </Link>
  )
}
