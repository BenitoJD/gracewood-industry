import { cn, formatLakh } from '@/lib/format'

function parsePrice(value?: number | null) {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  const formatted = formatLakh(value)
  const match = formatted.match(/^(₹)([\d.,]+)\s*(.*)$/)
  if (!match) return null
  return { sign: match[1], amount: match[2], unit: match[3] }
}

/**
 * D'LIFE-style price display: separate sign / amount / unit spans so the unit can be
 * rendered smaller than the amount (e.g. "₹6.37 Lac*").
 */
export function Price({
  value,
  className,
  signClassName,
  unitClassName,
  unitSuffix = '',
}: {
  value?: number | null
  className?: string
  signClassName?: string
  unitClassName?: string
  unitSuffix?: string
}) {
  const parts = parsePrice(value)
  if (!parts) return <span className={cn(className, 'leading-[normal]')}>On request</span>
  return (
    <span className={cn('inline-flex items-baseline', className, 'leading-[normal]')}>
      <span className={signClassName}>{parts.sign}</span>
      <span>{parts.amount}</span>
      {parts.unit ? (
        <>
          {' '}
          <span className={cn('ml-2', unitClassName)}>
            {parts.unit}
            {unitSuffix}
          </span>
        </>
      ) : null}
    </span>
  )
}
