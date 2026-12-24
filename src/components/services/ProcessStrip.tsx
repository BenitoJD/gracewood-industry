'use client'

import { useEffect, useState } from 'react'
import { DESIGN_STEPS } from '@/components/dl/designStepsData'
import { cn } from '@/lib/format'

type StripStep = {
  lines: [string, string]
  description: string
  icon: { src: string; width: number; height: number }
}

/** D'LIFE process icon assets (75×72 / 70×62 / 110×105 / 91×49 / 83×83 line-art SVGs). */
const STEP_META: { lines: [string, string]; icon: StripStep['icon'] }[] = [
  { lines: ['Send cut list / DXF', '& job details'], icon: { src: '/icons/process/meeting.svg', width: 75, height: 72 } },
  { lines: ['File check, nesting', '& written quote'], icon: { src: '/icons/process/approved.svg', width: 70, height: 62 } },
  { lines: ['Press, nest, band', '& bore in-house'], icon: { src: '/icons/process/production.svg', width: 110, height: 105 } },
  { lines: ['First-piece check,', 'labelling & packing'], icon: { src: '/icons/process/deal.svg', width: 83, height: 83 } },
  { lines: ['Pickup at Nagercoil', 'or delivery'], icon: { src: '/icons/process/truck.svg', width: 91, height: 49 } },
]

const STEPS: StripStep[] = STEP_META.map((meta, i) => ({
  ...meta,
  description: DESIGN_STEPS[i]?.description ?? '',
}))

const CIRCLE_CLASS =
  'relative z-10 grid size-[84px] shrink-0 place-items-center rounded-full border border-[#6e665c] transition-colors duration-300 group-hover/step:bg-[#5a3522] min-[468px]:size-[94px] min-[992px]:size-[150px] min-[1200px]:size-[100px] min-[1441px]:size-[165px] mb-[15px] min-[468px]:mb-[18px] min-[768px]:mb-[25px] min-[992px]:mb-[35px] min-[1200px]:mb-[25px] min-[1441px]:mb-[35px]'

const ICON_CLASS =
  'h-auto w-auto object-contain transition-[filter] duration-300 max-w-[36px] min-[468px]:max-w-[40px] min-[577px]:max-w-[50px] min-[1441px]:max-w-[75px]'

const LABEL_CLASS =
  'gw-step-label max-w-full text-center font-light leading-[18px] text-black text-[12px] min-[428px]:text-[14px] min-[428px]:leading-[20px] min-[768px]:text-[19px] min-[768px]:leading-[26px] min-[1200px]:text-[15px] min-[1200px]:leading-[22px] min-[1441px]:text-[21px] min-[1441px]:leading-[28px]'

const CONNECTOR_CLASS =
  'pointer-events-none absolute left-[calc(50%_+_42px)] top-[42px] z-0 h-px w-[calc(100%_-_86px)] -translate-y-1/2 bg-black min-[468px]:left-[calc(50%_+_47px)] min-[468px]:top-[47px] min-[468px]:w-[calc(100%_-_96px)] min-[992px]:left-[calc(50%_+_75px)] min-[992px]:top-[75px] min-[992px]:w-[calc(100%_-_168px)] min-[1200px]:left-[calc(50%_+_50px)] min-[1200px]:top-[50px] min-[1200px]:w-[calc(100%_-_119px)] min-[1441px]:left-[calc(50%_+_82.5px)] min-[1441px]:top-[82.5px] min-[1441px]:w-[calc(100%_-_183px)]'

const ARROW_CLASS =
  'absolute right-[1px] top-1/2 size-[10px] -translate-y-1/2 rotate-45 border-r border-t bg-transparent transition-colors duration-300 min-[400px]:size-[14px] min-[576px]:right-1 min-[576px]:size-[18px] min-[768px]:size-[22px] min-[992px]:size-[28px] min-[1200px]:size-[18px] min-[1681px]:size-[28px]'

/**
 * D'LIFE #DesignSec CompletionSteps strip used by /services/[slug] and /factory: five circular
 * icon steps connected by hairlines with an arrow tip. Steps activate cumulatively (1→2→3→4→5
 * then reset) every 3s; the latest connector fills over 3s and the arrow flips purple. Pauses on
 * hover/focus and stays static with prefers-reduced-motion. Below 992px it becomes a 3-up
 * auto-advancing carousel with mobile connectors.
 */
export function ProcessStrip({ className }: { className?: string }) {
  const [count, setCount] = useState(1)
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)
  const mobilePages = Math.max(1, STEPS.length - 2)

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      setCount((c) => (c >= STEPS.length ? 1 : c + 1))
    }, 3000)
    return () => window.clearInterval(id)
  }, [paused])

  useEffect(() => {
    if (paused || mobilePages <= 1) return
    const id = window.setInterval(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      setPage((p) => (p + 1) % mobilePages)
    }, 6000)
    return () => window.clearInterval(id)
  }, [paused, mobilePages])

  const connector = (isFilled: boolean) => (
    <span aria-hidden="true" className={CONNECTOR_CLASS}>
      <span
        className={cn(
          'absolute inset-y-0 left-0 w-full origin-left bg-[#5a3522] transition-transform duration-[3000ms] ease-linear motion-reduce:transition-none',
          isFilled ? 'scale-x-100' : 'scale-x-0',
        )}
      />
      <span className={cn(ARROW_CLASS, isFilled ? 'border-[#5a3522] delay-[3000ms]' : 'border-black delay-0')} />
    </span>
  )

  const renderIcon = (step: StripStep, isActive: boolean) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={step.icon.src}
      alt=""
      width={step.icon.width}
      height={step.icon.height}
      className={cn(ICON_CLASS, isActive ? '[filter:invert(1)_brightness(22)]' : 'group-hover/step:[filter:invert(1)_brightness(22)]')}
      loading="lazy"
    />
  )

  const label = (step: StripStep) => (
    <p className={cn(LABEL_CLASS, 'min-h-[54px] max-w-[116px] min-[992px]:min-h-0 min-[992px]:max-w-[230px]')}>
      {step.lines[0]}
      <br />
      {step.lines[1]}
      <span className="sr-only">: {step.description}</span>
    </p>
  )

  return (
    <div
      className={cn('relative mx-auto w-full max-w-[1320px]', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Desktop (≥992px) */}
      <div className="hidden min-[992px]:block">
        <ol className="flex w-full items-start" aria-label="Our five-step job-work process">
          {STEPS.map((step, i) => {
            const isActive = i < count
            const isLast = i === STEPS.length - 1
            return (
              <li key={step.lines.join(' ')} className="group/step relative flex flex-1 flex-col items-center text-center">
                {!isLast ? connector(i < count - 1) : null}
                <div className={cn(CIRCLE_CLASS, isActive ? 'bg-[#5a3522]' : 'bg-white')}>{renderIcon(step, isActive)}</div>
                {label(step)}
              </li>
            )
          })}
        </ol>
      </div>

      {/* Mobile / tablet (<992px): 3 steps visible */}
      <div className="relative overflow-hidden min-[992px]:hidden">
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${page * (100 / 3)}%)` }}>
          {STEPS.map((step, i) => {
            const isActive = i < count
            const isLast = i === STEPS.length - 1
            return (
              <div key={step.lines.join(' ')} className="group/step relative flex w-1/3 shrink-0 flex-col items-center text-center">
                {!isLast ? connector(i < count - 1) : null}
                <div className={cn(CIRCLE_CLASS, isActive ? 'bg-[#5a3522]' : 'bg-white')}>{renderIcon(step, isActive)}</div>
                {label(step)}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
