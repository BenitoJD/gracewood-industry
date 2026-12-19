'use client'

import { Fragment, useEffect, useState } from 'react'
import { DEFAULT_PROCESS_STEPS, type HomeStepIcon } from '@/lib/home'
import { cn } from '@/lib/format'

/** D'LIFE process icon assets (75×71 / 70×62 / 110×105 / 91×49 / 83×83 line-art SVGs). */
const STEP_ICONS: Record<HomeStepIcon, { src: string; width: number; height: number }> = {
  design: { src: '/icons/process/meeting.svg', width: 75, height: 72 },
  drawing: { src: '/icons/process/approved.svg', width: 70, height: 62 },
  factory: { src: '/icons/process/production.svg', width: 110, height: 105 },
  delivery: { src: '/icons/process/truck.svg', width: 91, height: 49 },
  handover: { src: '/icons/process/deal.svg', width: 83, height: 83 },
}

const CIRCLE_CLASS =
  'relative z-10 grid size-[84px] shrink-0 place-items-center rounded-full border border-[#707070] transition-colors duration-300 group-hover/step:bg-[#814882] min-[468px]:size-[94px] min-[992px]:size-[150px] min-[1200px]:size-[100px] min-[1441px]:size-[165px] mb-[15px] min-[468px]:mb-[18px] min-[768px]:mb-[25px] min-[992px]:mb-[35px] min-[1200px]:mb-[25px] min-[1441px]:mb-[35px]'

const ICON_CLASS =
  'h-auto w-auto max-w-[36px] object-contain transition-[filter] duration-300 min-[468px]:max-w-[40px] min-[577px]:max-w-[50px] min-[1441px]:max-w-[75px]'

const LABEL_CLASS =
  'text-center font-light leading-[18px] text-black text-[12px] min-[428px]:text-[14px] min-[428px]:leading-[20px] min-[768px]:text-[19px] min-[768px]:leading-[26px] min-[1200px]:text-[15px] min-[1200px]:leading-[22px] min-[1441px]:text-[21px] min-[1441px]:leading-[28px]'

const CONNECTOR_CLASS =
  'pointer-events-none absolute left-[calc(50%_+_42px)] top-[42px] z-0 h-px w-[calc(100%_-_86px)] -translate-y-1/2 bg-black min-[468px]:left-[calc(50%_+_47px)] min-[468px]:top-[47px] min-[468px]:w-[calc(100%_-_96px)] min-[992px]:left-[calc(50%_+_75px)] min-[992px]:top-[75px] min-[992px]:w-[calc(100%_-_168px)] min-[1200px]:left-[calc(50%_+_50px)] min-[1200px]:top-[50px] min-[1200px]:w-[calc(100%_-_119px)] min-[1441px]:left-[calc(50%_+_82.5px)] min-[1441px]:top-[82.5px] min-[1441px]:w-[calc(100%_-_183px)]'

const ARROW_CLASS =
  'absolute right-[1px] top-1/2 size-[10px] -translate-y-1/2 rotate-45 border-r border-t bg-transparent transition-colors duration-300 min-[400px]:size-[14px] min-[576px]:right-1 min-[576px]:size-[18px] min-[768px]:size-[22px] min-[992px]:size-[28px] min-[1200px]:size-[18px] min-[1681px]:size-[28px]'

/** Old seeded labels map onto D'LIFE's two-line labels; custom/CMS labels with \n or <br> also split. */
const LEGACY_LABELS: Record<string, string[]> = {
  'Talk to our Interior Designer & Get an Estimate': ['Talk to our Interior Designer', '& Get an Estimate'],
  'Detailed Drawings & Approval': ['Detailed Drawing', 'and Approval'],
  'Production at Our Own Factory': ['Production at Own', 'Factories'],
  'Material Delivery & Execution': ['Material Delivery', '& Execution'],
  'On-Time Project Handover': ['On Time Project', 'Hand Over'],
  'Detailed Drawing and Approval': ['Detailed Drawing', 'and Approval'],
  'Production at Own Factories': ['Production at Own', 'Factories'],
  'On Time Project Hand Over': ['On Time Project', 'Hand Over'],
}

function stepLines(title: string): string[] {
  const explicit = title
    .split(/\r?\n|<br\s*\/?>/i)
    .map((line) => line.trim())
    .filter(Boolean)
  if (explicit.length > 1) return explicit
  return LEGACY_LABELS[title.trim()] ?? [title]
}

function StepTitle({ title }: { title: string }) {
  const lines = stepLines(title)
  return (
    <p className={LABEL_CLASS}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? (
            <>
              <br className="hidden min-[468px]:inline" />{' '}
            </>
          ) : null}
          {line}
        </Fragment>
      ))}
    </p>
  )
}

/**
 * D'LIFE CompletionSteps: every 3s one more step turns active (steps stay purple cumulatively),
 * its connector line fills over 3s and the arrow flips purple after the 3s delay.
 * Below 992px the steps become a 3-up auto-advancing carousel (6s, rewind) with connectors.
 */
export function CompletionSteps({ steps = DEFAULT_PROCESS_STEPS }: { steps?: { title: string; icon: HomeStepIcon }[] }) {
  const items = steps.length ? steps : DEFAULT_PROCESS_STEPS
  // count = number of active steps; steps 0..count-1 are active (stays fully filled once complete)
  const [count, setCount] = useState(1)
  const [page, setPage] = useState(0)
  const mobilePages = Math.max(1, items.length - 2)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setCount((c) => (c >= items.length ? c : c + 1)), 3000)
    return () => window.clearInterval(id)
  }, [items.length])

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (mobilePages <= 1) return
    const id = window.setInterval(() => setPage((p) => (p + 1) % mobilePages), 6000)
    return () => window.clearInterval(id)
  }, [mobilePages])

  const iconFor = (icon: HomeStepIcon) => STEP_ICONS[icon] ?? STEP_ICONS.design

  const connector = (isActive: boolean) => (
    <span aria-hidden="true" className={CONNECTOR_CLASS}>
      <span
        className={cn(
          'absolute inset-y-0 left-0 w-full origin-left bg-[#814882] transition-transform duration-[3000ms] ease-linear',
          isActive ? 'scale-x-100' : 'scale-x-0',
        )}
      />
      <span
        className={cn(
          ARROW_CLASS,
          isActive ? 'border-[#814882] delay-[3000ms]' : 'border-black delay-0',
        )}
      />
    </span>
  )

  return (
    <div className="relative w-full">
      {/* Desktop (≥992px): 5 equal steps with connectors ending 18px before the next circle */}
      <div className="hidden min-[992px]:block">
        <ol className="flex w-full items-start">
          {items.map((step, i) => {
            const isActive = i < count
            const isLast = i === items.length - 1
            const icon = iconFor(step.icon)
            return (
              <li key={`${step.title}-${i}`} className="group/step relative flex flex-1 flex-col items-center text-center">
                {!isLast ? connector(isActive) : null}

                <div className={cn(CIRCLE_CLASS, isActive ? 'bg-[#814882]' : 'bg-white')}>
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
                <StepTitle title={step.title} />
              </li>
            )
          })}
        </ol>
      </div>

      {/* Mobile / tablet (<992px): 3 steps visible, auto-advancing every 6s */}
      <div className="relative overflow-hidden min-[992px]:hidden">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${page * (100 / 3)}%)` }}
        >
          {items.map((step, i) => {
            const isActive = i < count
            const isLast = i === items.length - 1
            const icon = iconFor(step.icon)
            return (
              <div
                key={`${step.title}-${i}`}
                className="group/step relative flex w-1/3 shrink-0 flex-col items-center text-center"
              >
                {!isLast ? connector(isActive) : null}
                <div className={cn(CIRCLE_CLASS, isActive ? 'bg-[#814882]' : 'bg-white')}>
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
                <StepTitle title={step.title} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
