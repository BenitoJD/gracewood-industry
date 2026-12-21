import { RATE_CATEGORIES, RATE_FOOTNOTE } from '@/lib/rates'
import { RateCard } from './RateCard'

/**
 * Full rate list, displayed category by category with every price listed separately.
 * Used on the homepage (replacing the old package cards) and on /offers.
 */
export function RateGrid({
  showFootnotes = true,
  showCategoryHeadings = true,
}: {
  showFootnotes?: boolean
  showCategoryHeadings?: boolean
}) {
  return (
    <div className="space-y-12 min-[992px]:space-y-16">
      {RATE_CATEGORIES.map((category, categoryIndex) => (
        <div key={category.id} id={category.id} className="scroll-mt-28">
          {showCategoryHeadings ? (
            <div className="mb-6 flex items-center justify-center gap-4 min-[992px]:mb-8">
              <span className="hidden h-px flex-1 bg-[#e4d9cb] min-[576px]:block" aria-hidden="true" />
              <h3 className="text-center text-[19px] font-normal uppercase leading-[1.3] tracking-[0.04em] text-[#4a4038] min-[576px]:text-[22px] min-[992px]:text-[26px]">
                {category.name}
              </h3>
              <span className="hidden h-px flex-1 bg-[#e4d9cb] min-[576px]:block" aria-hidden="true" />
            </div>
          ) : null}
          <div className="flex flex-wrap justify-center gap-[18px] min-[576px]:gap-[20px]">
            {category.items.map((item, i) => (
              <RateCard key={item.id} item={item} priority={categoryIndex === 0 && i < 2} />
            ))}
          </div>
        </div>
      ))}
      {showFootnotes ? (
        <p className="mx-auto max-w-[760px] px-1 text-center text-[12px] leading-[18px] text-[#6e665c]">
          *{RATE_FOOTNOTE}
        </p>
      ) : null}
    </div>
  )
}
