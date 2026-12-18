'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/format'

type Stat = { value: string; label: string; note?: string | null }

/**
 * D'LIFE ProfessionalSec trust circles: one circle is active (solid purple, white text) and the
 * active state advances every 3s. Hovering a circle activates it and pauses the cycle; leaving resumes.
 */
export function StatCircles({ stats }: { stats: Stat[] }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useRef(false)

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      if (reduced.current) return
      setActive((a) => (a + 1) % Math.max(stats.length, 1))
    }, 3000)
    return () => window.clearInterval(id)
  }, [paused, stats.length])

  if (!stats.length) return null

  return (
    <ul
      className="mx-auto mt-6 grid max-w-[1180px] grid-cols-2 justify-items-center gap-x-3 gap-y-5 min-[480px]:grid-cols-3 lg:mt-9 lg:flex lg:flex-nowrap lg:items-center lg:justify-between lg:gap-2"
      onMouseLeave={() => setPaused(false)}
    >
      {stats.map((stat, i) => {
        const isActive = i === active
        return (
          <li
            key={`${stat.value}-${stat.label}`}
            onMouseEnter={() => {
              setPaused(true)
              setActive(i)
            }}
            className={cn(
              'flex size-[108px] cursor-default flex-col items-center justify-center rounded-full border px-2 text-center transition-all duration-300 sm:size-[116px] lg:size-[116px] xl:size-[134px] 4xl:size-[148px]',
              isActive
                ? 'border-[#814882] bg-[#814882] text-white shadow-[0_10px_28px_rgba(129,72,130,0.25)]'
                : 'border-[#e2e2e2] bg-white text-[#212529] hover:-translate-y-0.5 hover:border-[#814882]/40',
            )}
          >
            <span
              className={cn(
                'text-[15px] font-medium uppercase leading-tight transition-colors duration-300 sm:text-[17px] xl:text-[20px]',
                isActive ? 'text-white' : 'text-[#814882]',
              )}
            >
              {stat.value}
            </span>
            <span
              className={cn(
                'mt-0.5 text-[11px] leading-tight transition-colors duration-300 sm:text-[12px] xl:text-[13px]',
                isActive ? 'text-white' : 'text-black',
              )}
            >
              {stat.label}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
