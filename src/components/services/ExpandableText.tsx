'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/format'

/**
 * Justified paragraph with a "Read more" / "Read less" toggle for long editorial copy.
 */
export function ExpandableText({
  text,
  className,
  clampClassName = 'line-clamp-4',
  moreLabel = 'Read more',
  lessLabel = 'Read less',
}: {
  text: string
  className?: string
  clampClassName?: string
  moreLabel?: string
  lessLabel?: string
}) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()

  return (
    <div>
      <p id={id} className={cn(className, !expanded && clampClassName)}>
        {text}
      </p>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded((v) => !v)}
        className="mt-2 text-[13px] font-medium text-[#5a3522] underline underline-offset-4 transition-colors hover:text-[#2a1e16]"
      >
        {expanded ? lessLabel : moreLabel}
      </button>
    </div>
  )
}
