import { cn } from '@/lib/format'

/** Diagonal strike line used on the original (MRP) price — D'LIFE-style 2px slash, not text line-through. */
export const priceStrikeClass =
  "relative inline-block after:absolute after:left-0 after:top-1/2 after:h-[2px] after:w-full after:bg-[#d80f0f] after:content-[''] after:[transform:rotate(10deg)_translateY(-50%)]"

function lakhValue(value?: number | null) {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  const lakhs = value / 100000
  return lakhs >= 100 ? lakhs.toFixed(0) : lakhs.toFixed(2)
}

type PriceTagProps = {
  pkg: {
    originalPrice?: number | null
    offerPrice?: number | null
  }
  /** card = top anchor / other-package cards, plate = desktop image plate, panel = mobile cream panel */
  variant?: 'card' | 'plate' | 'panel'
  className?: string
}

/**
 * D'LIFE-style price row: OFFER  [old price with diagonal strike]  [new purple price + smaller Lac* unit].
 * Keeps exact breakpoint scaling from the reference construction.
 */
export function PriceTag({ pkg, variant = 'plate', className }: PriceTagProps) {
  const original = lakhValue(pkg.originalPrice)
  const offer = lakhValue(pkg.offerPrice)
  if (!offer) return null

  const sizes =
    variant === 'card'
      ? {
          label: 'text-[14px] min-[992px]:text-[15px]',
          old: 'text-[17px] min-[576px]:text-[20px] min-[992px]:text-[22px]',
          now: 'text-[21px] min-[576px]:text-[24px] min-[992px]:text-[25px]',
          unit: 'text-[14px] min-[576px]:text-[16px] min-[992px]:text-[21px]',
        }
      : variant === 'plate'
        ? {
            label: 'text-[14px] min-[576px]:text-[15px] min-[1200px]:text-[17px]',
            old: 'text-[17px] min-[576px]:text-[20px] min-[992px]:text-[23px] min-[1200px]:text-[26px]',
            now: 'text-[21px] min-[576px]:text-[24px] min-[992px]:text-[27px] min-[1200px]:text-[31px]',
            unit: 'text-[14px] min-[576px]:text-[16px] min-[992px]:text-[19px] min-[1200px]:text-[21px]',
          }
        : {
            label: 'text-[14px]',
            old: 'text-[17px]',
            now: 'text-[21px]',
            unit: 'text-[14px]',
          }

  return (
    <div className={cn('mb-[5px] flex items-center justify-center', variant === 'plate' && 'py-1', className)}>
      <span className={cn(sizes.label, 'mr-[15px] font-normal uppercase leading-[normal] text-[#4c4c4c]')}>Offer</span>
      {original ? (
        <span className={cn(sizes.old, 'mr-[17px] font-normal leading-[normal] text-[#4c4c4c]', priceStrikeClass)}>
          ₹{original}
        </span>
      ) : null}
      <span className={cn(sizes.now, 'inline-flex items-baseline whitespace-nowrap font-semibold leading-[normal] text-[#814882]')}>
        ₹{offer}{' '}
        <span className={cn(sizes.unit, 'ml-[8px] font-normal leading-[normal]')}>Lac*</span>
      </span>
    </div>
  )
}
