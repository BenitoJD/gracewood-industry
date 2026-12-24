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
    if (paused || stats.length < 2) return
    const id = window.setInterval(() => {
      if (reduced.current) return
      setActive((a) => (a + 1) % Math.max(stats.length, 1))
    }, 3000)
    return () => window.clearInterval(id)
  }, [paused, stats.length])

  if (!stats.length) return null

  return (
    <ul
      className="mx-[-5px] my-[-5px] flex flex-wrap justify-center min-[1200px]:mx-[-14px] min-[1200px]:my-0 min-[1200px]:px-[110px] min-[1681px]:px-[180px] min-[1700px]:px-[235px]"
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
            className="flex w-1/3 cursor-default justify-center p-[5px] min-[768px]:w-1/5 min-[992px]:w-1/6 min-[1200px]:px-[14px] min-[1200px]:py-0"
          >
            <div
              className={cn(
                'gw-stat-circle flex w-[74px] min-h-[74px] shrink-0 flex-col items-center justify-center rounded-full border border-[#e4d9cb] px-1.5 py-2 text-center transition-colors duration-300 min-[320px]:w-[86px] min-[320px]:min-h-[86px] min-[360px]:w-[96px] min-[360px]:min-h-[96px] min-[390px]:w-[106px] min-[390px]:min-h-[106px] min-[576px]:w-[124px] min-[576px]:min-h-[124px] min-[768px]:w-[116px] min-[768px]:min-h-[116px] min-[992px]:w-[134px] min-[992px]:min-h-[134px] min-[1390px]:w-[138px] min-[1390px]:min-h-[138px]',
                isActive ? 'bg-[#5a3522]' : 'bg-white',
              )}
            >
              <span
                className={cn(
                  'gw-stat-value mb-[4px] max-w-full text-[12px] font-medium leading-[normal] transition-colors duration-300 min-[320px]:text-[13px] min-[360px]:text-[14px] min-[390px]:text-[15px] min-[576px]:text-[17px] min-[1390px]:text-[18px]',
                  isActive ? 'text-white' : 'text-[#5a3522]',
                )}
              >
                {stat.value}
              </span>
              <span
                className={cn(
                  'gw-stat-label max-w-full text-[10.5px] leading-[normal] transition-colors duration-300 min-[320px]:text-[11px] min-[360px]:text-[12px] min-[390px]:text-[13px] min-[1390px]:text-[14px]',
                  isActive ? 'text-white' : 'text-black',
                )}
              >
                {stat.label}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
