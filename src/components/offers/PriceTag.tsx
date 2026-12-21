import { cn, formatINR } from '@/lib/format'

/** Diagonal strike line kept for backwards compatibility; job-work rates have no strike-through MRP. */
export const priceStrikeClass =
  "relative inline-block after:absolute after:left-0 after:top-1/2 after:h-[2px] after:w-full after:bg-[#d80f0f] after:content-[''] after:[transform:rotate(10deg)_translateY(-50%)]"

type PriceTagProps = {
  pkg: {
    originalPrice?: number | null
    offerPrice?: number | null
  }
  /** card = top anchor / other-workflow cards, plate = desktop image plate, panel = mobile cream panel */
  variant?: 'card' | 'plate' | 'panel'
  className?: string
}

/**
 * Job-work rate row: FROM  ₹450  /sheet*.
 * Indicative per-sheet starting rate in whole rupees (no strike-through, no "Offer" label).
 * Keeps the breakpoint scaling from the reference construction.
 */
export function PriceTag({ pkg, variant = 'plate', className }: PriceTagProps) {
  const offer = pkg.offerPrice
  if (offer === null || offer === undefined || Number.isNaN(offer) || offer <= 0) return null

  const sizes =
    variant === 'card'
      ? {
          label: 'text-[14px] min-[992px]:text-[15px]',
          now: 'text-[21px] min-[576px]:text-[24px] min-[992px]:text-[25px]',
          unit: 'text-[14px] min-[576px]:text-[16px] min-[992px]:text-[21px]',
        }
      : variant === 'plate'
        ? {
            label: 'text-[14px] min-[576px]:text-[15px] min-[1200px]:text-[17px]',
            now: 'text-[21px] min-[576px]:text-[24px] min-[992px]:text-[27px] min-[1200px]:text-[31px]',
            unit: 'text-[14px] min-[576px]:text-[16px] min-[992px]:text-[19px] min-[1200px]:text-[21px]',
          }
        : {
            label: 'text-[14px]',
            now: 'text-[21px]',
            unit: 'text-[14px]',
          }

  return (
    <div className={cn('mb-[5px] flex flex-wrap items-center justify-center gap-x-[8px] gap-y-0.5', variant === 'plate' && 'py-1', className)}>
      <span className={cn(sizes.label, 'font-normal leading-[normal] text-[#4a4038]')}>From</span>
      <span className={cn(sizes.now, 'inline-flex items-baseline whitespace-nowrap font-semibold leading-[normal] text-[#1f3d30]')}>
        {formatINR(offer)}
        <span className={cn(sizes.unit, 'ml-[6px] font-normal leading-[normal]')}>/sheet*</span>
      </span>
    </div>
  )
}
