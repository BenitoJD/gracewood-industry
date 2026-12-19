import { Star } from 'lucide-react'
import { cn } from '@/lib/format'

/** D'LIFE-style 14px yellow (#FFC107) star rating row. */
export function RatingStars({ rating, className }: { rating: number; className?: string }) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating || 0)))
  return (
    <span
      className={cn('inline-flex shrink-0 items-center gap-[2px]', className)}
      role="img"
      aria-label={`${rating || 0} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            'size-[14px]',
            i < rounded ? 'fill-[#FFC107] text-[#FFC107]' : 'fill-transparent text-[#d9d9d9]',
          )}
        />
      ))}
    </span>
  )
}
