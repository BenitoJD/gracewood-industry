import Link from 'next/link'
import { cn } from '@/lib/format'

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const dark = tone === 'dark'
  return (
    <Link href="/" className={cn('group inline-flex min-w-0 items-center gap-2 min-[380px]:gap-2.5', className)} aria-label="Gracewood Industry — Home">
      <span
        className={cn(
          'relative grid size-9 shrink-0 place-items-center rounded-[10px] font-display text-[1.2rem] leading-none tracking-tight min-[380px]:size-10 min-[380px]:text-[1.4rem]',
          dark ? 'bg-evergreen text-brass-light' : 'bg-brass text-evergreen-deep',
        )}
        style={{ fontFamily: 'var(--font-display)' }}
        aria-hidden="true"
      >
        G
        <span className={cn('absolute -bottom-1 -right-1 size-2.5 rounded-full bg-brass ring-2', dark ? 'ring-canvas' : 'ring-evergreen-deep')} />
      </span>
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn('font-display text-[1.08rem] font-medium leading-none tracking-[-0.02em] min-[380px]:text-[1.32rem]', dark ? 'text-ink' : 'text-canvas')}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Gracewood
        </span>
        <span className={cn('mt-0.5 text-[0.55rem] font-semibold uppercase leading-none tracking-[0.28em] min-[380px]:mt-1 min-[380px]:text-[0.6rem] min-[380px]:tracking-[0.34em]', dark ? 'text-brass-dark' : 'text-brass-light')}>
          Industry
        </span>
      </span>
    </Link>
  )
}
