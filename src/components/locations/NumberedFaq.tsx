import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

export type FaqItem = {
  id?: string | number
  question: string
  answer: ReactNode
}

/**
 * D'LIFE numbered square FAQ accordion.
 * Native <details name> keeps one item open at a time; first item starts open.
 */
export function NumberedFaq({
  items,
  title,
  name = 'dl-faq',
  className,
  titleAlign = 'left',
}: {
  items: FaqItem[]
  title?: string
  name?: string
  className?: string
  titleAlign?: 'left' | 'center'
}) {
  if (!items.length) return null
  return (
    <div className={cn('w-full', className)}>
      {title ? (
        <h2
          className={cn(
            'mx-auto mb-6 w-full max-w-[1235px] font-display text-[22px] font-bold leading-[28px] text-black min-[992px]:mb-8 min-[992px]:text-[34px] min-[992px]:leading-[38px]',
            titleAlign === 'left' ? 'text-center min-[992px]:text-left' : 'text-center',
          )}
        >
          {title}
        </h2>
      ) : null}
      <div className="mx-auto w-full max-w-[1235px]">
        {items.map((item, i) => (
          <details
            key={item.id ?? `${i}-${item.question}`}
            name={name}
            open={i === 0}
            className="group mb-3 border border-[#d9cdbc] bg-white last:mb-0"
          >
            <summary className="relative flex cursor-pointer list-none items-start py-[15px] pl-[10px] pr-[40px] text-left font-display text-[16px] font-normal leading-[22px] text-black min-[992px]:py-[19px] min-[992px]:pl-[25px] min-[992px]:pr-[70px] min-[992px]:text-[19px] min-[992px]:leading-[22px]">
              <span className="w-[26px] shrink-0 text-[16px] font-medium text-[#1f3d30] min-[992px]:w-[38px] min-[992px]:text-[19px]">
                {i + 1}.
              </span>
              <span className="flex-1 pr-2">{item.question}</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[14px] top-[14px] grid size-5 place-items-center font-sans text-[22px] font-light leading-none text-black min-[992px]:right-[25px] min-[992px]:top-[19px]"
              >
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:block">−</span>
              </span>
            </summary>
            <div className="px-[25px] pb-[20px] pt-0 text-left font-display text-[14px] leading-[20px] text-[#4a4038] min-[992px]:pt-[10px] min-[992px]:text-justify min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
