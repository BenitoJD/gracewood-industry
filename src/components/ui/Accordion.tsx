import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

export type AccordionItem = {
  id?: string
  question: string
  answer: ReactNode
}

/** Accessible, JS-free accordion based on native <details>. One open at a time via the `name` attribute. */
export function Accordion({
  items,
  name = 'accordion',
  className,
  defaultFirst = false,
  tone = 'light',
}: {
  items: AccordionItem[]
  name?: string
  className?: string
  defaultFirst?: boolean
  tone?: 'light' | 'dark'
}) {
  if (!items.length) return null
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
