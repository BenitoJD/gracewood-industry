'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

/**
 * Mobile component-type accordion (`<details open>`) with D'LIFE's #7a5235 open header.
 * All sections start open, can be collapsed on phones/tablets, and are forced open on desktop
 * (≥992px) where the rows render as static alternating full-bleed sections.
 */
export function TypeDisclosure({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 992px)')
    const apply = () => {
      if (mq.matches) setOpen(true)
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[5px] bg-[#f3ede3] px-5 py-4 text-[20px] font-medium leading-[28.8px] text-black transition-colors group-open:rounded-b-none group-open:bg-[#7a5235] group-open:text-white min-[992px]:hidden">
        <span>{title}</span>
        <ChevronDown className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      {children}
    </details>
  )
}
