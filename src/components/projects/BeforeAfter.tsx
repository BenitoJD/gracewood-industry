'use client'

import { ArrowLeftRight } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useRef, useState } from 'react'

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
  const [dragging, setDragging] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)

  const setFromClientX = useCallback((clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    const next = ((clientX - rect.left) / rect.width) * 100
    setPos(Math.min(100, Math.max(0, Math.round(next))))
  }, [])

  return (
    <div className="overflow-hidden rounded-[2px] bg-card">
      <div
        ref={frameRef}
        className={
          dragging
            ? 'relative aspect-[16/10] cursor-grabbing touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#1f3d30] focus-visible:ring-offset-2'
            : 'relative aspect-[16/10] cursor-ew-resize touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#1f3d30] focus-visible:ring-offset-2'
        }
        role="slider"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label={`${alt}: drag to compare before and after`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pos}
        aria-valuetext={`${pos}% before, ${100 - pos}% after`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
          setFromClientX(e.clientX)
        }}
        onPointerMove={(e) => {
          if (dragging) setFromClientX(e.clientX)
        }}
        onPointerUp={(e) => {
          setDragging(false)
          if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
        }}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault()
            setPos((p) => Math.max(0, p - 5))
          } else if (e.key === 'ArrowRight') {
            e.preventDefault()
            setPos((p) => Math.min(100, p + 5))
          } else if (e.key === 'Home') {
            e.preventDefault()
            setPos(0)
          } else if (e.key === 'End') {
            e.preventDefault()
            setPos(100)
          }
        }}
      >
        <Image src={afterSrc} alt={`${alt}: ${afterLabel}`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="pointer-events-none object-cover" draggable={false} />
        <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={beforeSrc} alt={`${alt}: ${beforeLabel}`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" draggable={false} />
        </div>
        <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-[#d9a441] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#2a1e16]">
          {afterLabel}
        </span>
        <div className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.15)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-white text-[#1f3d30] shadow-[0_4px_18px_rgba(0,0,0,0.3)]">
            <ArrowLeftRight className="size-[18px]" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  )
}
