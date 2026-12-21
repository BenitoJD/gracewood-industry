'use client'

import { useState } from 'react'
import { cn } from '@/lib/format'
import type { FaqEntry } from './content'

/** Hairline FAQ accordion (first item open, animated grid rows, rotating 36px arrow). */
export function ReferralFaq({ items }: { items: FaqEntry[] }) {
  const [open, setOpen] = useState(0)

  return (
    <div className="border-t border-[#aaa]">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.question} className="border-b border-[#aaa]">
            <h3 className="m-0 p-0">
              <button
                type="button"
                id={`referral-faq-trigger-${i}`}
                aria-expanded={isOpen}
                aria-controls={`referral-faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="group flex w-full items-center justify-between gap-4 bg-transparent py-6 text-left min-[992px]:pb-[11px] min-[992px]:pt-[29px]"
              >
                <span className="pr-2 text-[16px] font-medium leading-[1.12] text-[#4a4038] transition-colors duration-300 group-hover:text-black min-[1200px]:text-[20px] min-[1551px]:text-[25px]">
                  {item.question}
                </span>
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-full bg-[#241c16] text-white transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                    isOpen && 'rotate-180',
                  )}
                  aria-hidden="true"
                >
                  <svg width="14" height="9" viewBox="0 0 14 9" fill="none">
                    <path
                      d="M1.5 1.5 7 7l5.5-5.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={`referral-faq-panel-${i}`}
              role="region"
              aria-labelledby={`referral-faq-trigger-${i}`}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <p className="mb-0 max-w-[650px] pb-[25px] pr-8 text-[12px] leading-[1.24] text-[#4a4038] min-[768px]:text-[15px] min-[1200px]:text-[17px] min-[1551px]:text-[22px]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
