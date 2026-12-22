'use client'

import { ChevronDown } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useState } from 'react'
import { cn } from '@/lib/format'

export type ProjectFilterGroup = {
  label: string
  allHref: string
  allActive: boolean
  options: { label: string; href: string; active: boolean }[]
}

const pill = (selected: boolean) =>
  cn(
    'inline-flex h-11 items-center rounded-[3px] border px-3 text-[12px] font-medium transition-colors duration-300 min-[992px]:px-4 min-[992px]:text-[13px]',
    selected
      ? 'border-[#5a3522] bg-[#5a3522] text-white'
      : 'border-[#e4d9cb] bg-white text-[#4a4038] hover:border-[#5a3522]/40 hover:bg-[#efe6d8] hover:text-[#5a3522]',
  )

/**
 * Compact job-work case study filters: single-row/wrapping chips from 992px, collapsed behind
 * a Filters toggle on smaller screens so they do not push the showcase down.
 */
export function ProjectFilters({
  groups,
  activeCount,
}: {
  groups: ProjectFilterGroup[]
  activeCount: number
}) {
  const [open, setOpen] = useState(false)
  if (!groups.length) return null

  return (
    <div className="container-page my-1 min-[992px]:my-[6px]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="project-filters"
        className="inline-flex h-11 items-center gap-1.5 rounded-[3px] border border-[#5a3522] bg-white px-3 text-[13px] font-medium text-[#5a3522] transition-colors hover:bg-[#efe6d8] min-[992px]:hidden"
      >
        Filters{activeCount ? ` (${activeCount})` : ''}
        <ChevronDown
          className={cn('size-4 transition-transform duration-300', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      <div
        id="project-filters"
        className={cn(
          'mt-3 flex-wrap items-center gap-x-5 gap-y-2 min-[992px]:mt-0 min-[992px]:flex',
          open ? 'flex' : 'hidden',
        )}
      >
        {groups.map((group) => (
          <div key={group.label} className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="w-12 shrink-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              {group.label}
            </span>
            <Link href={group.allHref} className={pill(group.allActive)}>
              All
            </Link>
            {group.options.map((opt) => (
              <Link key={opt.label} href={opt.href} className={pill(opt.active)}>
                {opt.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
