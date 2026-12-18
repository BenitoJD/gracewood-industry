'use client'

import { Factory, FileCheck2, KeyRound, MessagesSquare, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'

const STEPS = [
  { title: 'Talk to our Interior Designer & Get an Estimate', icon: MessagesSquare },
  { title: 'Detailed Drawings & Approval', icon: FileCheck2 },
  { title: 'Production at Our Own Factory', icon: Factory },
  { title: 'Material Delivery & Execution', icon: Truck },
  { title: 'On-Time Project Handover', icon: KeyRound },
]

/**
 * D'LIFE CompletionSteps: every 3s one more step turns active (steps stay purple cumulatively),
 * its connector line fills over 3s and the arrow flips purple after the 3s delay. After the last
 * step the whole row clears for 3s and the cycle restarts from step 0 (18s cycle).
 */
export function CompletionSteps() {
  // count = number of active steps (0 = all cleared, 1..5 = steps 0..count-1 active)
  const [count, setCount] = useState(1)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setCount((c) => (c >= STEPS.length ? 0 : c + 1)), 3000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="relative mx-auto mt-9 max-w-[1280px] lg:mt-12">
      <ol className="relative grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:flex lg:items-start lg:gap-0">
        {STEPS.map((step, i) => {
          const isActive = i < count
          const isLast = i === STEPS.length - 1
          return (
            <li key={step.title} className={cn('group/step relative flex flex-1 flex-col items-center text-center', isLast && 'col-span-2 sm:col-span-1')}>
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[calc(50%+58px)] top-[47px] hidden h-px w-[calc(100%-116px)] bg-black/70 lg:block xl:left-[calc(50%+62px)] xl:top-[50px] xl:w-[calc(100%-124px)]"
                >
                  <span
                    className={cn(
                      'absolute inset-y-0 left-0 w-full origin-left bg-[#814882]',
                      isActive ? 'scale-x-100 transition-transform duration-[3000ms] ease-linear' : 'scale-x-0',
                    )}
                  />
                  <span
                    className={cn(
                      'absolute -right-[3px] top-1/2 size-[7px] -translate-y-1/2 rotate-45 border-r border-t transition-colors duration-300',
                      isActive ? 'border-[#814882] delay-[3000ms]' : 'border-black/70 delay-0',
                    )}
                  />
                </span>
              ) : null}

              <div
                className={cn(
                  'relative z-10 grid size-[84px] shrink-0 place-items-center rounded-full border shadow-[0_0_0_7px_#fff] transition-all duration-300 group-hover/step:border-[#814882] group-hover/step:bg-[#814882] group-hover/step:text-white lg:size-[94px] xl:size-[100px]',
                  isActive ? 'border-[#814882] bg-[#814882] text-white' : 'border-[#707070] bg-white text-[#212529]',
                )}
              >
                <step.icon className="size-7 lg:size-8 xl:size-9" strokeWidth={1.3} aria-hidden="true" />
              </div>
              <p
                className={cn(
                  'mt-4 max-w-[190px] text-[12px] font-light leading-[1.45] min-[380px]:text-[13px] lg:mt-5 lg:max-w-[175px] lg:text-[15px] xl:max-w-[205px] xl:text-[15px] xl:leading-[22px] 4xl:text-[21px] 4xl:leading-[28px]',
                  isActive ? 'text-[#212529]' : 'text-black/80',
                )}
              >
                {step.title}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
