'use client'

import { useState } from 'react'
import { cn } from '@/lib/format'

/**
 * D'LIFE `.comnContentBox` + `.readBtn`: clamps long copy (line-clamp or scroll box on desktop)
 * and toggles between "Read more.." and "Read less". Visibility of the toggle is controlled by
 * the caller through `buttonClassName` so each section can match its own breakpoint rules.
 */
export function ReadMoreText({
  paragraphs,
  wrapperClassName,
  collapsedClassName,
  expandedClassName,
  paragraphClassName,
  buttonClassName,
  moreLabel = 'Read more..',
  lessLabel = 'Read less',
  defaultExpanded = false,
}: {
  paragraphs: string[]
  wrapperClassName?: string
  collapsedClassName: string
  expandedClassName?: string
  paragraphClassName?: string
  buttonClassName?: string
  moreLabel?: string
  lessLabel?: string
  defaultExpanded?: boolean
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  if (!paragraphs.length) return null

  return (
    <>
      <div className={cn(wrapperClassName, expanded ? expandedClassName : collapsedClassName)}>
        {paragraphs.map((paragraph, i) => (
          <p key={i} className={paragraphClassName}>
            {paragraph}
          </p>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className={cn(
          'relative text-left text-[15px] leading-[normal] text-[#1f3d30] transition-[letter-spacing] duration-[400ms] after:absolute after:inset-x-0 after:-inset-y-[10px] after:content-[""] hover:tracking-[1px]',
          buttonClassName,
        )}
      >
        {expanded ? lessLabel : moreLabel}
      </button>
    </>
  )
}
