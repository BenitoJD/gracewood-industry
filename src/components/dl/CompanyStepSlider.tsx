'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/format'

export type CompanyStep = {
  label: string
  text: string
}

export function CompanyStepSlider({ steps, interval = 2500 }: { steps: CompanyStep[]; interval?: number }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (paused || reduced || steps.length < 2) return
    const id = window.setInterval(() => setActive((i) => (i + 1) % steps.length), interval)
    return () => window.clearInterval(id)
  }, [paused, reduced, interval, steps.length, active])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 992px)').matches) return
    const item = list.children[active] as HTMLElement | undefined
    if (!item) return
    const target = item.offsetLeft - (list.clientWidth - item.clientWidth) / 2
    list.scrollTo({ left: Math.max(0, target), behavior: reduced ? 'auto' : 'smooth' })
  }, [active, reduced])

  return (
    <div
      className="relative mx-auto w-full max-w-[1320px]"
      role="group"
      aria-roledescription="carousel"
      aria-label="Our design-to-installation process"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative">
        {/* Horizontal hairline at the top of the tree */}
        <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-full bg-[#e2e2e2]" />

        <ol ref={listRef} className="relative flex snap-x snap-mandatory overflow-x-auto pt-[56px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[576px]:pt-[66px] min-[768px]:pt-[76px] min-[992px]:grid min-[992px]:grid-cols-5 min-[992px]:overflow-visible min-[992px]:pt-[86px] min-[1200px]:pt-[96px] min-[1441px]:pt-[106px]">
          {steps.map((step, i) => {
            const isActive = active === i
            return (
              <li
                key={step.label}
                className="relative flex w-1/3 min-w-[33.3333%] shrink-0 snap-center flex-col items-center px-[7px] min-[992px]:w-auto min-[992px]:min-w-0"
              >
                {/* Vertical connector to the hairline */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute bottom-full left-1/2 h-[56px] w-px -translate-x-1/2 min-[576px]:h-[66px] min-[768px]:h-[76px] min-[992px]:h-[86px] min-[1200px]:h-[96px] min-[1441px]:h-[106px]',
                    isActive ? 'bg-[#814882]' : 'bg-[#e2e2e2]',
                  )}
                />
                <div className="relative flex flex-col items-center pb-[24px]">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={isActive}
                    className={cn(
                      'flex size-[100px] shrink-0 items-center justify-center rounded-full border px-2 text-center text-[11px] leading-[1.25] transition-all duration-300 min-[468px]:size-[125px] min-[576px]:size-[145px] min-[576px]:text-[14px] min-[768px]:size-[165px] min-[768px]:text-[16px] min-[992px]:size-[150px] min-[992px]:text-[17px] min-[1200px]:size-[185px] min-[1200px]:text-[18px] min-[1441px]:size-[205px] min-[1441px]:text-[20px] min-[1551px]:size-[235px] min-[1551px]:text-[23px]',
                      isActive
                        ? 'border-[#e2e2e2] bg-[#814882] text-white'
                        : 'border-[#e2e2e2] bg-white text-[#4c4c4c] hover:border-[#814882] hover:text-[#814882]',
                    )}
                  >
                    {step.label}
                  </button>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 26 24"
                    fill="none"
                    className={cn(
                      'pointer-events-none absolute left-1/2 top-full mt-[2px] h-[22px] w-[24px] -translate-x-1/2 text-[#814882] transition-opacity duration-300',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                  >
                    <path d="M3 5 L13 17 L23 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      {/* Synced content card */}
      <div className="mx-auto mt-[12px] w-full max-w-[455px] overflow-hidden rounded-[10px] bg-white px-5 pb-[42px] pt-7 shadow-[0_3px_30px_rgba(0,0,0,0.10)] min-[576px]:mt-[20px] min-[576px]:px-[46px] min-[576px]:pb-[42px] min-[576px]:pt-[34px] min-[992px]:mt-[32px] min-[992px]:px-[50px] min-[992px]:pb-[42px] min-[992px]:pt-[42px]">
        <div className="grid">
          {steps.map((step, i) => {
            const isActive = active === i
            return (
              <p
                key={step.label}
                aria-hidden={!isActive}
                className={cn(
                  'col-start-1 row-start-1 text-justify text-[15px] leading-[25px] text-[#4c4c4c] transition-opacity duration-[400ms] min-[576px]:text-base min-[576px]:leading-6',
                  isActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
                )}
              >
                {step.text}
              </p>
            )
          })}
        </div>
      </div>
    </div>
  )
}
