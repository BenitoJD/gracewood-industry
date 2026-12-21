import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

export type AccordionItem = {
  id?: string
  question: string
  answer: ReactNode
}

/**
 * Accessible, JS-free accordion based on native <details>. One open at a time via the `name` attribute.
 *
 * Variants:
 * - `default`: rounded bordered card with chevrons (existing Gracewood pages).
 * - `dl`: D'LIFE FAQ style - separate square bordered items with a gap, grey collapsed header,
 *   purple index number and a thin +/− indicator. Pass `numbered` to show the index prefix.
 */
export function Accordion({
  items,
  name = 'accordion',
  className,
  defaultFirst = false,
  tone = 'light',
  variant = 'default',
  numbered = false,
}: {
  items: AccordionItem[]
  name?: string
  className?: string
  defaultFirst?: boolean
  tone?: 'light' | 'dark'
  variant?: 'default' | 'dl'
  numbered?: boolean
}) {
  if (!items.length) return null

  if (variant === 'dl') {
    return (
      <div className={cn('space-y-3', className)}>
        {items.map((item, i) => (
          <details key={item.id ?? item.question} name={name} open={defaultFirst && i === 0} className="group border border-[#d9cdbc] bg-white">
            <summary className="relative flex cursor-pointer list-none items-start bg-[#f0e9de] py-[15px] pl-[10px] pr-10 text-left text-[16px] font-normal leading-[22px] text-black transition-colors group-open:bg-transparent min-[576px]:py-[19px] min-[576px]:pl-[25px] min-[576px]:pr-[70px] min-[576px]:text-[17px] min-[992px]:text-[18px] min-[1200px]:text-[19px] min-[1441px]:text-[20px]">
              {numbered ? (
                <span className="shrink-0 pr-[6px] font-medium text-[#1f3d30] min-[576px]:pr-3 min-[992px]:pr-[18px] min-[1200px]:pr-[22px]">
                  {i + 1}.
                </span>
              ) : null}
              <span className="min-w-0 flex-1">{item.question}</span>
              <span
                className="pointer-events-none absolute right-[15px] top-1/2 flex size-[15px] -translate-y-1/2 items-center justify-center text-[30px] font-thin leading-none text-black min-[576px]:right-[25px] min-[576px]:size-5 min-[576px]:text-[38px] min-[992px]:right-[45px] min-[992px]:size-[25px] min-[992px]:text-[45px]"
                aria-hidden="true"
              >
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>
            <div className="px-[25px] pb-5 pt-0 text-left text-[14px] leading-5 text-[#4a4038] [&_a]:text-[#1f3d30] [&_a]:underline [&_a]:underline-offset-2 min-[576px]:pt-2.5 min-[576px]:text-[16px] min-[576px]:leading-[26px] min-[992px]:text-justify">
              {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
            </div>
          </details>
        ))}
      </div>
    )
  }

  return (
    <div className={cn('divide-y divide-line rounded-card border border-line bg-card', tone === 'dark' && 'border-canvas/15 bg-white/5 divide-canvas/15', className)}>
      {items.map((item, i) => (
        <details key={item.id ?? item.question} name={name} open={defaultFirst && i === 0} className="group">
          <summary
            className={cn(
              'flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-[0.9375rem] font-medium md:px-6 md:py-5',
              tone === 'dark' ? 'text-canvas' : 'text-ink',
            )}
          >
            <span>{item.question}</span>
            <ChevronDown
              className="size-4 shrink-0 text-brass transition-transform duration-300 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className={cn('px-5 pb-5 text-[0.9375rem] leading-relaxed md:px-6 md:pb-6', tone === 'dark' ? 'text-canvas/70' : 'text-body')}>
            {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
          </div>
        </details>
      ))}
    </div>
  )
}
