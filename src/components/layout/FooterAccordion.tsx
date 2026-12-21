'use client'

import { createContext, useContext, useId, useState, type ReactNode } from 'react'
import { cn } from '@/lib/format'

type FooterAccordionGroupValue = {
  active: string | null
  toggle: (id: string) => void
}

const FooterAccordionGroupContext = createContext<FooterAccordionGroupValue | null>(null)

/**
 * D'LIFE mobile footer accordion group: one panel open at a time (exclusive),
 * Showrooms / factory entries open by default. Tapping the open panel closes it.
 */
export function FooterAccordionGroup({
  defaultOpen,
  children,
}: {
  defaultOpen?: string
  children: ReactNode
}) {
  const [active, setActive] = useState<string | null>(defaultOpen ?? null)

  return (
    <FooterAccordionGroupContext.Provider
      value={{
        active,
        toggle: (id) => setActive((current) => (current === id ? null : id)),
      }}
    >
      {children}
    </FooterAccordionGroupContext.Provider>
  )
}

/**
 * D'LIFE footer section:
 * - <576px: exclusive accordion with a "+" / "-" indicator (button height 57 open / 55–69 closed).
 * - ≥576px: non-interactive static heading, panels always expanded (headLink layout).
 */
export function FooterAccordion({
  id,
  title,
  subtitle,
  className,
  children,
  defaultOpen = false,
}: {
  id?: string
  title: string
  subtitle?: string
  className?: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  const group = useContext(FooterAccordionGroupContext)
  const reactId = useId().replace(/:/g, '')
  const panelId = `footer-panel-${id || reactId}`
  const [localOpen, setLocalOpen] = useState(defaultOpen)

  const open = group ? group.active === (id || reactId) : localOpen
  const toggle = () => {
    if (group) group.toggle(id || reactId)
    else setLocalOpen((v) => !v)
  }

  return (
    <div className={className} data-footer-section={id || undefined}>
      {/* Mobile accordion trigger (<576px only) */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          'relative flex w-full items-center justify-between gap-3 text-left font-display text-[18px] font-light uppercase leading-[25px] tracking-normal text-[#4a4038] min-[576px]:hidden',
          open ? 'pb-[10px] pt-[22px]' : 'py-[15px] min-[400px]:py-[22px]',
        )}
      >
        <span className="block">{title}</span>
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center text-[18px] font-light leading-none text-[#4a4038]"
        >
          {open ? '-' : '+'}
        </span>
      </button>

      {/* Desktop / tablet static heading (≥576px only, not interactive) */}
      <div className="hidden min-[576px]:block">
        <div className="mb-[18px] font-display text-[18px] font-light uppercase leading-[normal] tracking-normal text-[#4a4038] min-[992px]:mb-[24px] min-[992px]:text-[20px] min-[1441px]:mb-[30px] min-[1441px]:text-[22px]">
          {title}
          {subtitle ? (
            <>
              <br />
              <span className="text-[14px] font-light uppercase leading-[normal] text-[#4a4038]/50 min-[992px]:text-[16px]">
                {subtitle}
              </span>
            </>
          ) : null}
        </div>
      </div>

      <div id={panelId} className={cn(open ? 'block' : 'hidden', 'min-[576px]:block')}>
        {children}
      </div>
    </div>
  )
}
