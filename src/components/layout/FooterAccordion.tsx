'use client'

import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/format'

/** Collapsible footer column on mobile, always expanded on desktop (D'LIFE footer accordion pattern). */
export function FooterAccordion({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={className}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <span className="font-display text-[20px] font-light uppercase leading-tight tracking-[0.02em] text-[#4c4c4c] md:text-[22px]">{title}</span>
        <ChevronDown className={cn('size-5 shrink-0 text-[#4c4c4c] transition-transform duration-300 lg:hidden', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <div className={cn('hidden lg:block', open && 'block')}>{children}</div>
    </div>
  )
}
