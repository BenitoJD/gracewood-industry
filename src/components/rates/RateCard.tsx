import Image from 'next/image'
import { rateAmount, type RateItem } from '@/lib/rates'

/**
 * Individual rate card — the single-price equivalent of the old job-work package card.
 * Photo with a translucent title plate, then the exact price and a short caption below.
 */
export function RateCard({ item, priority = false }: { item: RateItem; priority?: boolean }) {
  return (
    <article className="group flex h-full w-full max-w-[340px] flex-col bg-white text-center text-black shadow-[0_3px_25px_rgba(0,0,0,0.09)] transition-shadow duration-300 hover:shadow-[0_10px_34px_rgba(0,0,0,0.14)] min-[576px]:w-[310px]">
      <div className="relative h-[205px] overflow-hidden bg-[#2a1e16] min-[992px]:h-[220px]">
        <Image
          src={item.image}
          alt={item.alt}
          fill
          priority={priority}
          sizes="(min-width: 576px) 310px, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-black/10" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex min-h-[78px] w-fit min-w-[220px] max-w-[86%] flex-col items-center justify-center bg-white/78 px-[13px] pb-[10px] pt-[14px] text-center uppercase text-black backdrop-blur-[1px]">
          <span className="text-[11px] font-normal leading-[1.2] tracking-[0.06em] text-[#4a4038] min-[992px]:text-[12px]">
            {item.category.replace(/-/g, ' ')}
          </span>
          <h3 className="mt-1 text-[17px] font-black leading-[1.12] text-[#1f3d30] min-[992px]:text-[19px]">
            {item.label}
          </h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-start px-[15px] pb-[22px] pt-[20px]">
        <div className="flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-0.5">
          <span className="text-[28px] font-semibold leading-none text-[#1f3d30] min-[992px]:text-[32px]">
            {rateAmount(item)}
          </span>
          {item.unit ? (
            <span className="text-[15px] font-normal leading-none text-[#4a4038] min-[992px]:text-[17px]">{item.unit}</span>
          ) : null}
        </div>
        <p className="mt-3 text-[12px] uppercase leading-[1.45] tracking-[0.02em] text-black min-[992px]:text-[13px]">
          {item.note}
        </p>
      </div>
    </article>
  )
}
