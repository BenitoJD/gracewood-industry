'use client'

import { ChevronDown, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/format'

export type BranchCardEntry = {
  id: string | number
  state: string
  city: string
  name: string
  kind: 'showroom' | 'service'
  address?: string
  areas?: string[]
  phone: string
  phoneE164: string
  hours?: string
  mapUrl: string
  /** Link to the city location page */
  href: string
}

type StateGroup = {
  state: string
  branches: BranchCardEntry[]
}

function PhoneOrCall({ branch, compact = false }: { branch: BranchCardEntry; compact?: boolean }) {
  const label = compact
    ? 'text-[16px] leading-[22px]'
    : 'text-[16px] leading-[26px]'
  return (
    <p className={cn('text-[#4a4038]', label)}>
      <a href={`tel:${branch.phoneE164}`} className="transition-colors hover:text-[#5a3522]">
        Call: {branch.phone}
      </a>
    </p>
  )
}

function BranchCardBody({ branch, mobile = false }: { branch: BranchCardEntry; mobile?: boolean }) {
  return (
    <>
      <p
        className={cn(
          'font-medium uppercase tracking-[0.12em] text-[#5a3522]',
          mobile ? 'mb-1.5 text-[10px] leading-[14px]' : 'mb-2 text-[11px] leading-[15px]',
        )}
      >
        {branch.kind === 'showroom' ? `${branch.city} · Factory & pickup point` : 'Service area'}
      </p>
      <h4
        className={cn(
          'font-display font-medium text-[#241c16]',
          mobile ? 'mb-2 text-[20px] leading-[20.5px]' : 'mb-[18px] text-[24px] leading-[28.8px]',
        )}
      >
        <Link href={branch.href} className="transition-colors hover:text-[#5a3522]">
          {branch.name}
        </Link>
      </h4>

      <div className={cn('flex-1', mobile ? 'space-y-1.5 text-[16px] leading-[22px] text-[#4a4038]' : 'space-y-2 text-[16px] leading-[26px] text-[#4a4038]')}>
        {branch.kind === 'showroom' ? (
          <>
            {branch.address ? <p>{branch.address}</p> : null}
            <PhoneOrCall branch={branch} compact={mobile} />
            {branch.hours ? (
              <p className={cn('whitespace-pre-line text-[#4a4038]/80', mobile ? 'text-[14px] leading-[21px]' : 'text-[15px] leading-[24px]')}>
                {branch.hours}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <p>Service area: pickup at Nagercoil or delivery/Porter at actuals.</p>
            {branch.areas?.length ? (
              <p className={cn('text-[#4a4038]/80', mobile ? 'text-[14px] leading-[21px]' : 'text-[15px] leading-[24px]')}>
                Areas served: {branch.areas.slice(0, 5).join(', ')}
              </p>
            ) : null}
            <PhoneOrCall branch={branch} compact={mobile} />
          </>
        )}
      </div>

      <div
        className={cn(
          'mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#e4d9cb]',
          mobile ? 'pt-3.5' : 'pt-4',
        )}
      >
        <a
          href={branch.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'inline-flex items-center gap-2 font-medium leading-none text-[#5a3522] transition-colors hover:text-[#4b3929]',
            mobile ? 'text-[16px]' : 'text-[17px]',
          )}
        >
          <MapPin className={cn('shrink-0', mobile ? 'size-5' : 'size-[22px]')} strokeWidth={1.7} aria-hidden="true" />
          Location Map
        </a>
        <Link
          href={branch.href}
          className={cn(
            'font-medium text-[#5a3522] transition-colors hover:text-[#4b3929]',
            mobile ? 'text-[14px]' : 'text-[15px]',
          )}
        >
          Explore →
        </Link>
      </div>
    </>
  )
}

export function BranchDirectory({ branches }: { branches: BranchCardEntry[] }) {
  const groups = useMemo<StateGroup[]>(() => {
    const order: string[] = []
    const map = new Map<string, BranchCardEntry[]>()
    for (const b of branches) {
      const state = b.state || 'Other'
      if (!map.has(state)) {
        map.set(state, [])
        order.push(state)
      }
      map.get(state)!.push(b)
    }
    return order.map((state) => ({ state, branches: map.get(state)! }))
  }, [branches])

  const [activeState, setActiveState] = useState<string>(groups[0]?.state ?? '')
  const [openState, setOpenState] = useState<string>(groups[0]?.state ?? '')
  const trackRef = useRef<HTMLDivElement>(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)

  const updateArrows = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    setCanLeft(el.scrollLeft > 4)
    setCanRight(maxScroll > 4 && el.scrollLeft < maxScroll - 4)
  }, [])

  useEffect(() => {
    updateArrows()
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(updateArrows)
    ro.observe(el)
    window.addEventListener('resize', updateArrows)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateArrows)
    }
  }, [updateArrows, groups.length])

  if (!groups.length) return null

  const activeGroup = groups.find((g) => g.state === activeState) ?? groups[0]
  const activeBranches = activeGroup.branches

  const scrollTabs = (dir: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(220, el.clientWidth * 0.6), behavior: 'smooth' })
  }

  const single = activeBranches.length === 1
  const double = activeBranches.length === 2

  return (
    <section aria-label="Factory, pickup point and service area directory">
      {/* Desktop: state tabs + branch cards */}
      <div className="hidden min-[992px]:block">
        <div className="relative">
          <div className="container-page">
            <div className="relative">
              <div
                ref={trackRef}
                onScroll={updateArrows}
                role="tablist"
                aria-label="Locations by state"
                className="flex overflow-x-auto px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[992px]:px-10"
              >
                {groups.map((group) => {
                  const selected = group.state === activeState
                  return (
                    <button
                      key={group.state}
                      type="button"
                      role="tab"
                      id={`branch-tab-${group.state}`}
                      aria-selected={selected}
                      aria-controls={`branch-panel-${group.state}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveState(group.state)}
                      onKeyDown={(e) => {
                        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                        e.preventDefault()
                        const idx = groups.findIndex((g) => g.state === activeState)
                        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + groups.length) % groups.length
                        setActiveState(groups[nextIdx].state)
                        document.getElementById(`branch-tab-${groups[nextIdx].state}`)?.focus()
                      }}
                      className={cn(
                        'relative w-[244px] shrink-0 whitespace-nowrap px-6 py-5 text-left text-[24px] font-bold uppercase leading-[normal] transition-colors',
                        selected ? 'text-[#5a3522]' : 'text-[#4a4038]/50 hover:text-[#4a4038]/80',
                      )}
                    >
                      {group.state}
                      {selected ? (
                        <span className="absolute inset-x-0 bottom-0 h-px bg-[#5a3522]" aria-hidden="true" />
                      ) : null}
                    </button>
                  )
                })}
              </div>

              {canLeft ? (
                <button
                  type="button"
                  aria-label="Previous states"
                  onClick={() => scrollTabs(-1)}
                  className="absolute -left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#4a4038] shadow-sm transition-colors hover:text-[#5a3522]"
                >
                  <ChevronLeft className="size-6" strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : null}
              {canRight ? (
                <button
                  type="button"
                  aria-label="More states"
                  onClick={() => scrollTabs(1)}
                  className="absolute -right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#4a4038] shadow-sm transition-colors hover:text-[#5a3522]"
                >
                  <ChevronRight className="size-6" strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
          {/* Full-bleed hairlines */}
          <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#e4d9cb]" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#e4d9cb]" aria-hidden="true" />
        </div>

        <div
          role="tabpanel"
          id={`branch-panel-${activeGroup.state}`}
          aria-labelledby={`branch-tab-${activeGroup.state}`}
          className="bg-[#f7f2e9] pb-[80px] pt-[35px]"
        >
          <div className="container-page">
            <div
              className={cn(
                'grid gap-[20px]',
                single
                  ? 'mx-auto max-w-[431px] grid-cols-1'
                  : double
                    ? 'mx-auto max-w-[880px] grid-cols-2'
                    : 'grid-cols-3',
              )}
            >
              {activeBranches.map((branch) => (
                <article
                  key={branch.id}
                  className="flex min-h-[299px] min-w-0 flex-col bg-white p-[36px_32px_25px]"
                >
                  <BranchCardBody branch={branch} />
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: state accordion */}
      <div className="min-[992px]:hidden">
        <div className="container-page space-y-2">
          {groups.map((group) => {
            const open = group.state === openState
            const panelId = `branch-acc-panel-${group.state}`
            const btnId = `branch-acc-btn-${group.state}`
            return (
              <div key={group.state}>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenState(open ? '' : group.state)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-[5px] px-4 py-4 text-left text-[20px] font-medium leading-[28.8px] transition-colors',
                    open ? 'rounded-b-none bg-[#7a5235] text-white' : 'bg-[#f3ede3] text-black',
                  )}
                >
                  <span>{group.state}</span>
                  <ChevronDown
                    className={cn('size-5 shrink-0 transition-transform duration-300', open && 'rotate-180')}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </button>
                {open ? (
                  <div id={panelId} role="region" aria-labelledby={btnId} className="bg-[#f7f2e9] px-[15px] pb-[25px] pt-[18px]">
                    <div className="grid gap-3">
                      {group.branches.map((branch) => (
                        <article key={branch.id} className="flex min-w-0 flex-col bg-white p-[26px_25px_24px]">
                          <BranchCardBody branch={branch} mobile />
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
