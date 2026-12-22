import { RATE_CATEGORIES, formatRate, rateAmount, type RateItem } from '@/lib/rates'

/** Semantic, printable price list grouped by category. */
export function RateTable() {
  return (
    <div className="overflow-hidden border border-[#e4d9cb] bg-white">
      {RATE_CATEGORIES.map((category) => (
        <div key={category.id} className="border-b border-[#e4d9cb] last:border-b-0">
          <div className="bg-[#2a1e16] px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-white min-[576px]:px-7">
            {category.name}
          </div>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{category.name} rates</caption>
            <tbody>
              {category.items.map((item) => (
                <tr key={item.id} className="border-b border-[#f0e9de] last:border-b-0">
                  <th scope="row" className="px-5 py-3.5 text-[14px] font-normal leading-[1.4] text-black min-[576px]:px-7 min-[576px]:text-[15px]">
                    {item.label}
                  </th>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right text-[15px] font-semibold leading-[1.4] text-[#5a3522] min-[576px]:px-7 min-[576px]:text-[16px]">
                    {rateAmount(item)}
                    {item.unit ? <span className="ml-1 text-[12px] font-normal text-[#4a4038] min-[576px]:text-[13px]">{item.unit}</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}

/** Compact promo for blog sidebars — highlights four rates with a link to the full list. */
export function RatePromoCard({ className, titleId }: { className?: string; titleId?: string }) {
  const picks: RateItem[] = [
    RATE_CATEGORIES[0].items[1], // Single Side Laminate ₹170
    RATE_CATEGORIES[1].items[0], // Cutting Charge ₹350
    RATE_CATEGORIES[2].items[0], // 2MM Edgeband Lipping ₹9/R.ft
    RATE_CATEGORIES[4].items[0], // Factory Assembling ₹150/Sq.ft
  ]
  return (
    <div className={className}>
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#5a3522]">Price list</p>
      <h3 id={titleId} className="mt-1 font-display text-[22px] font-medium leading-[28px] text-black">Transparent job-work rates</h3>
      <ul className="mt-3 space-y-2 text-[14px] leading-[22px] text-[#4a4038]">
        {picks.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-3 border-b border-[#e4d9cb] pb-2 last:border-b-0">
            <span>{item.label}</span>
            <span className="whitespace-nowrap font-semibold text-[#5a3522]">{formatRate(item)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12px] leading-[18px] text-[#4a4038]">Indicative prices, GST extra. Final quote confirmed after cut-list review.</p>
    </div>
  )
}
