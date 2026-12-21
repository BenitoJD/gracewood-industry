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
    sand: 'bg-[#f3ebdd] text-evergreen',
    brass: 'bg-brass text-[#211321]',
    evergreen: 'bg-evergreen text-white',
    error: 'bg-error text-white',
    success: 'bg-success text-white',
    outline: 'border border-line text-muted',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[3px] px-2 py-0.5 text-[10.5px] font-semibold uppercase leading-5 tracking-[0.07em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
