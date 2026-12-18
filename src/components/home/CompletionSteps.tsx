import { ChevronRight, Factory, FileCheck2, KeyRound, MessagesSquare, Truck } from 'lucide-react'
import { cn } from '@/lib/format'

const STEPS = [
  { title: 'Talk to our Interior Designer & Get an Estimate', icon: MessagesSquare },
  { title: 'Detailed Drawings & Approval', icon: FileCheck2 },
  { title: 'Production at Our Own Factory', icon: Factory },
  { title: 'Material Delivery & Execution', icon: Truck },
  { title: 'On-Time Project Handover', icon: KeyRound },
]

/** D'LIFE-style circular process timeline used on the homepage. */
export function CompletionSteps() {
  return (
    <div className="relative mx-auto mt-9 max-w-[1280px] lg:mt-12">
      <div
        className="pointer-events-none absolute left-[10%] right-[10%] top-[54px] hidden h-px bg-[#8a8a8a] lg:block xl:top-[70px]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 top-[54px] hidden lg:block xl:top-[70px]" aria-hidden="true">
        {[20, 40, 60, 80].map((pos) => (
          <span key={pos} className="absolute -translate-x-1/2 -translate-y-1/2 text-[#212529]" style={{ left: `${pos}%` }}>
            <ChevronRight className="size-4" strokeWidth={1.5} />
          </span>
        ))}
      </div>
      <ol className="relative grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-0">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className={cn('flex flex-col items-center text-center', i === STEPS.length - 1 && 'col-span-2 sm:col-span-1')}
          >
            <div className="relative z-10 grid size-[104px] shrink-0 place-items-center rounded-full border border-[#707070] bg-white text-[#814882] shadow-[0_0_0_7px_#fff] lg:size-[110px] xl:size-[142px]">
              <step.icon className="size-9 lg:size-9 xl:size-12" strokeWidth={1.3} aria-hidden="true" />
            </div>
            <p className="mt-4 max-w-[205px] text-[14px] font-light leading-[1.45] text-black lg:mt-5 lg:max-w-[165px] lg:text-[14px] xl:max-w-[225px] xl:text-[19px] xl:leading-[1.4]">
              {step.title}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
