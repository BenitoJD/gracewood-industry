'use client'

import { useEffect, useState } from 'react'
import { DlHeading } from '@/components/locations/typography'
import { cn } from '@/lib/format'

export type ProcessStepIcon = 'consult' | 'draw' | 'factory' | 'delivery' | 'handover'

export type ProcessStep = {
  title: string
  icon: ProcessStepIcon
}

const ICONS: Record<ProcessStepIcon, { src: string; width: number; height: number }> = {
  consult: { src: '/icons/process/meeting.svg', width: 75, height: 72 },
  draw: { src: '/icons/process/approved.svg', width: 70, height: 62 },
  factory: { src: '/icons/process/production.svg', width: 110, height: 105 },
  delivery: { src: '/icons/process/truck.svg', width: 91, height: 49 },
  handover: { src: '/icons/process/deal.svg', width: 83, height: 83 },
}

export const DEFAULT_PROCESS_STEPS: ProcessStep[] = [
  { title: 'Send Cut List / DXF & Job Details', icon: 'consult' },
  { title: 'File Check, Nesting & Written Quote', icon: 'draw' },
  { title: 'Press, Nest, Band & Bore In-House', icon: 'factory' },
  { title: 'First-Piece Check, Labelling & Packing', icon: 'delivery' },
  { title: 'Pickup at Nagercoil or Delivery', icon: 'handover' },
]

const STEP_LINES: Record<string, [string, string]> = {
  'Send Cut List / DXF & Job Details': ['Send Cut List / DXF', '& Job Details'],
  'File Check, Nesting & Written Quote': ['File Check, Nesting', '& Written Quote'],
  'Press, Nest, Band & Bore In-House': ['Press, Nest, Band', '& Bore In-House'],
  'First-Piece Check, Labelling & Packing': ['First-Piece Check,', 'Labelling & Packing'],
  'Pickup at Nagercoil or Delivery': ['Pickup at Nagercoil', 'or Delivery'],
}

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
 * Five-step circular icon timeline used on city, service and factory pages.
 * Steps fill cumulatively every 3s (1→2→3→4→5 then reset), each connector sweeps left-to-right
 * over 3s and the arrowhead recolours; pauses on hover/focus; reduced motion stays static.
 * Below 992px it is a 3-up auto-advancing strip with visible mobile connectors.
 */
export function ProcessStrip({
  heading = 'From Cut List to Labelled Panels By One Team',
  steps = DEFAULT_PROCESS_STEPS,
  paragraph,
  className,
}: {
  heading?: string
  steps?: ProcessStep[]
  paragraph?: string
  className?: string
}) {
  const [count, setCount] = useState(1)
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)
  const mobilePages = Math.max(1, steps.length - 2)

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      setCount((c) => (c >= steps.length ? 1 : c + 1))
    }, 3000)
    return () => window.clearInterval(id)
  }, [paused, steps.length])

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

  const labelLines = (title: string): [string, string] | [string] => STEP_LINES[title] ?? [title]

  const renderStepContent = (step: ProcessStep, i: number, isLast: boolean) => {
    const isActive = i < count
    const icon = ICONS[step.icon] ?? ICONS.consult
    const lines = labelLines(step.title)
    return (
      <>
        {!isLast ? connector(i < count - 1) : null}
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
        <p className={cn(LABEL_CLASS, 'min-h-[54px] max-w-[116px] min-[992px]:min-h-0 min-[992px]:max-w-[230px]')}>
          {lines[0]}
          {lines[1] ? (
            <>
              <br />
              {lines[1]}
            </>
          ) : null}
        </p>
      </>
    )
  }

  return (
    <div
      className={className}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="container-page">
        <DlHeading bold className="mb-[24px] min-[992px]:mb-[46px]">
          {heading}
        </DlHeading>

        {/* Desktop (≥992px) */}
        <div className="hidden min-[992px]:block">
          <ol className="flex w-full items-start" aria-label="Our five-step job-work process">
            {steps.map((step, i) => (
              <li key={step.title} className="group/step relative flex flex-1 flex-col items-center text-center">
                {renderStepContent(step, i, i === steps.length - 1)}
              </li>
            ))}
          </ol>
        </div>

        {/* Mobile / tablet (<992px): 3 steps visible */}
        <div className="relative overflow-hidden min-[992px]:hidden">
          <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${page * (100 / 3)}%)` }}>
            {steps.map((step, i) => (
              <div key={step.title} className="group/step relative flex w-1/3 shrink-0 flex-col items-center text-center">
                {renderStepContent(step, i, i === steps.length - 1)}
              </div>
            ))}
          </div>
        </div>

        {paragraph ? (
          <p className="mx-auto mt-[40px] max-w-[1320px] text-justify text-[15px] leading-[22px] text-[#4a4038] min-[992px]:mt-[62px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
            {paragraph}
          </p>
        ) : null}
      </div>
    </div>
  )
}
