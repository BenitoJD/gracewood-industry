'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'
import { DESIGN_STEPS } from './designStepsData'

const STEP_ICONS = [
  { src: '/icons/process/meeting.svg', width: 75, height: 72 },
  { src: '/icons/process/approved.svg', width: 70, height: 62 },
  { src: '/icons/process/production.svg', width: 110, height: 105 },
  { src: '/icons/process/truck.svg', width: 91, height: 49 },
  { src: '/icons/process/deal.svg', width: 83, height: 83 },
]

const CIRCLE_CLASS =
  'relative z-10 grid size-[84px] shrink-0 place-items-center rounded-full border border-[#6e665c] transition-colors duration-300 group-hover/step:bg-[#5a3522] min-[468px]:size-[94px] min-[992px]:size-[150px] min-[1200px]:size-[100px] min-[1441px]:size-[165px] mb-[15px] min-[468px]:mb-[18px] min-[768px]:mb-[25px] min-[992px]:mb-[35px] min-[1200px]:mb-[25px] min-[1441px]:mb-[35px]'

const ICON_CLASS =
  'h-auto w-auto object-contain transition-[filter] duration-300 max-w-[36px] min-[468px]:max-w-[40px] min-[577px]:max-w-[50px] min-[1441px]:max-w-[75px]'

const LABEL_CLASS =
  'gw-step-label block max-w-[130px] text-center text-[12px] font-light leading-[18px] text-black transition-colors duration-300 min-[428px]:text-[14px] min-[428px]:leading-[20px] min-[768px]:text-[19px] min-[768px]:leading-[26px] min-[992px]:max-w-[230px] min-[1200px]:text-[15px] min-[1200px]:leading-[22px] min-[1441px]:text-[21px] min-[1441px]:leading-[28px]'

const CONNECTOR_CLASS =
  'pointer-events-none absolute left-[calc(50%_+_42px)] top-[42px] z-0 h-px w-[calc(100%_-_86px)] -translate-y-1/2 bg-black min-[468px]:left-[calc(50%_+_47px)] min-[468px]:top-[47px] min-[468px]:w-[calc(100%_-_96px)] min-[992px]:left-[calc(50%_+_75px)] min-[992px]:top-[75px] min-[992px]:w-[calc(100%_-_168px)] min-[1200px]:left-[calc(50%_+_50px)] min-[1200px]:top-[50px] min-[1200px]:w-[calc(100%_-_119px)] min-[1441px]:left-[calc(50%_+_82.5px)] min-[1441px]:top-[82.5px] min-[1441px]:w-[calc(100%_-_183px)]'

const ARROW_CLASS =
  'absolute right-[1px] top-1/2 size-[10px] -translate-y-1/2 rotate-45 border-r border-t bg-transparent transition-colors duration-300 min-[400px]:size-[14px] min-[576px]:right-1 min-[576px]:size-[18px] min-[768px]:size-[22px] min-[992px]:size-[28px] min-[1200px]:size-[18px] min-[1681px]:size-[28px]'

/**
 * D'LIFE #DesignSec step strip on /design-and-build: five icon steps inside the container,
 * cumulative progress (1→2→3→4→5 then reset) every 3s, connectors/arrows fill left-to-right.
 * Below 992px shows 3 steps at a time with mobile connectors; click a step to set progress.
 */
export function DesignSteps() {
  const [count, setCount] = useState(1)
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const mobilePages = Math.max(1, DESIGN_STEPS.length - 2)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (paused || reduced) return
    const id = window.setInterval(() => setCount((c) => (c >= DESIGN_STEPS.length ? 1 : c + 1)), 3000)
    return () => window.clearInterval(id)
  }, [paused, reduced])

  useEffect(() => {
    if (paused || reduced || mobilePages <= 1) return
    const id = window.setInterval(() => setPage((p) => (p + 1) % mobilePages), 6000)
    return () => window.clearInterval(id)
  }, [paused, reduced, mobilePages])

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

  const renderStep = (step: (typeof DESIGN_STEPS)[number], i: number, isLast: boolean) => {
    const isActive = i < count
    const isCurrent = i === count - 1
    const icon = STEP_ICONS[i] ?? STEP_ICONS[0]
    return (
      <>
        {!isLast ? connector(i < count - 1) : null}
        <button
          type="button"
          onClick={() => setCount(i + 1)}
          aria-label={`Step ${i + 1}: ${step.label}`}
          aria-pressed={isCurrent}
          className="group flex w-full flex-col items-center rounded-[10px] text-center focus-visible:outline-offset-4"
        >
          <div className={cn(CIRCLE_CLASS, isActive ? 'bg-[#5a3522]' : 'bg-white')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={icon.src}
              alt=""
              width={icon.width}
              height={icon.height}
              className={cn(ICON_CLASS, isActive ? '[filter:invert(1)_brightness(22)]' : 'group-hover/step:[filter:invert(1)_brightness(22)]')}
              loading="lazy"
            />
          </div>
          <span className={LABEL_CLASS}>
            {step.lines[0]}
            <br />
            {step.lines[1]}
            <span className="sr-only">: {step.description}</span>
          </span>
        </button>
      </>
    )
  }

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="How our CNC job-work process works"
    >
      {/* Desktop (≥992px) */}
      <div className="hidden min-[992px]:block">
        <ol className="flex w-full items-start">
          {DESIGN_STEPS.map((step, i) => (
            <li key={step.label} className="group/step relative flex flex-1 flex-col items-center text-center">
              {renderStep(step, i, i === DESIGN_STEPS.length - 1)}
            </li>
          ))}
        </ol>
      </div>

      {/* Mobile / tablet (<992px): 3 steps visible */}
      <div className="relative overflow-hidden min-[992px]:hidden">
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${page * (100 / 3)}%)` }}>
          {DESIGN_STEPS.map((step, i) => (
            <div key={step.label} className="group/step relative flex w-1/3 shrink-0 flex-col items-center text-center">
              {renderStep(step, i, i === DESIGN_STEPS.length - 1)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
