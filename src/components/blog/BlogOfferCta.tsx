import Image from 'next/image'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { RatePromoCard } from '@/components/rates/RateTable'

/**
 * Price-list promo shown below the guides listing inside the main white column.
 */
export function BlogOfferCta() {
  return (
    <section aria-labelledby="journal-offer" className="mt-6 border-t border-[#e4d9cb] pt-8">
      <div className="flex flex-col gap-5 min-[768px]:flex-row min-[768px]:items-center min-[768px]:gap-7">
        <Link
          href="/offers"
          className="group relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#f0e9de] min-[768px]:aspect-[1080/900] min-[768px]:w-[300px]"
          aria-label="Gracewood Industry price list"
        >
          <Image
            src="/rates/gracewood-price-list.jpg"
            alt="Gracewood Industry price list"
            fill
            sizes="(min-width: 768px) 300px, 100vw"
            className="object-cover object-top transition-transform duration-[600ms] ease-out group-hover:scale-[1.04]"
          />
        </Link>
        <div className="min-w-0 flex-1 text-center min-[768px]:text-left">
          <RatePromoCard titleId="journal-offer" />
          <Link
            href="/offers"
            className="btn-sweep mt-4 inline-flex h-[45px] w-fit items-center justify-center rounded-lg bg-[#5a3522] px-5 text-[13px] font-medium leading-[normal] text-white [--sweep-color:#7a5235]"
          >
            View the full price list
          </Link>
        </div>
      </div>
    </section>
  )
}
