import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

export function Badge({
  children,
  tone = 'sand',
  className,
}: {
  children: ReactNode
  tone?: 'sand' | 'brass' | 'evergreen' | 'error' | 'success' | 'outline'
  className?: string
}) {
  const tones: Record<string, string> = {
    sand: 'bg-sand text-evergreen',
    brass: 'bg-brass text-evergreen-deep',
    evergreen: 'bg-evergreen text-canvas',
    error: 'bg-error text-white',
    success: 'bg-success text-white',
    outline: 'border border-line text-muted',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-5',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
