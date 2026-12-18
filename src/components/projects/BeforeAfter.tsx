'use client'

import Image from 'next/image'
import { useState } from 'react'

export function BeforeAfter({
  beforeSrc,
  afterSrc,
  alt,
  beforeLabel = 'Before',
  afterLabel = 'After',
}: {
  beforeSrc: string
  afterSrc: string
  alt: string
  beforeLabel?: string
  afterLabel?: string
}) {
  const [pos, setPos] = useState(50)
  return (
    <div className="overflow-hidden rounded-card border border-line bg-card">
      <div className="relative aspect-[4/3] select-none overflow-hidden">
        <Image src={afterSrc} alt={`${alt} — ${afterLabel}`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={beforeSrc} alt={`${alt} — ${beforeLabel}`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
          <span className="absolute left-3 top-3 rounded-full bg-evergreen-deep/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-canvas">{beforeLabel}</span>
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-brass px-3 py-1 text-xs font-semibold uppercase tracking-wider text-evergreen-deep">{afterLabel}</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-canvas shadow-[0_0_0_1px_rgba(0,0,0,0.15)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-canvas text-xs font-bold text-evergreen shadow-overlay">
            ↔
          </span>
        </div>
      </div>
      <div className="border-t border-line bg-card px-4 py-3">
        <label htmlFor="ba-range" className="sr-only">
          Drag to compare before and after
        </label>
        <input
          id="ba-range"
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="h-2 w-full cursor-ew-resize accent-evergreen"
          aria-valuetext={`${pos}% before, ${100 - pos}% after`}
        />
      </div>
    </div>
  )
}
