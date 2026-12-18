import Link from 'next/link'
import { cn } from '@/lib/format'

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const dark = tone === 'dark'
  return (
    <Link href="/" className={cn('group inline-flex items-center gap-2.5', className)} aria-label="Gracewood Industry — Home">
      <span
        className={cn(
          'relative grid size-10 place-items-center rounded-[10px] font-display text-[1.35rem] leading-none tracking-tight',
          dark ? 'bg-evergreen text-brass-light' : 'bg-brass text-evergreen-deep',
        )}
        style={{ fontFamily: 'var(--font-display)' }}
        aria-hidden="true"
      >
        G
        <span className="absolute -bottom-1 -right-1 size-2.5 rounded-full bg-brass ring-2 ring-canvas" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn('font-display text-[1.3rem] font-medium tracking-[-0.02em]', dark ? 'text-ink' : 'text-canvas')}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Gracewood
        </span>
        <span className={cn('mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.34em]', dark ? 'text-brass-dark' : 'text-brass-light')}>
          Industry
        </span>
      </span>
    </Link>
  )
}
