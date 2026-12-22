'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { cn } from '@/lib/format'
import { ModelCard, type ModelCardItem } from './ModelCard'

/**
 * D'LIFE photo-tile grid with client-side Load More.
 * SSR renders the mobile initial batch (6) visible; at desktop (≥992px) items 4–5 are hidden via CSS
 * so the initial 4 desktop cards show immediately without a blank flash. Load More adds 3 (subcategory)
 * or 4 desktop / 3 mobile (model pages) and disappears once everything is visible.
 */
export function ModelGrid({
  items,
  initialDesktop = 4,
  initialMobile = 6,
  stepDesktop = 3,
  stepMobile = 3,
  ariaLabel,
}: {
  items: ModelCardItem[]
  initialDesktop?: number
  initialMobile?: number
  stepDesktop?: number
  stepMobile?: number
  ariaLabel?: string
}) {
  const mobileInitial = Math.min(initialMobile, items.length)
  const desktopInitial = Math.min(initialDesktop, items.length)
  const [visible, setVisible] = useState(mobileInitial)
  const [expanded, setExpanded] = useState(false)
  const [revealFrom, setRevealFrom] = useState<number>(Number.POSITIVE_INFINITY)
  const gridId = useId()

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 992px)')
    const apply = () => {
      if (mq.matches) {
        setVisible((v) => (v === mobileInitial ? desktopInitial : v))
      } else {
        setVisible((v) => (v === desktopInitial ? mobileInitial : v))
      }
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [mobileInitial, desktopInitial])

  const shown = items.slice(0, visible)
  const hasMore = items.length > visible
  // Pre-hydration / small mobile: when total ≤ 6 the Load More button only applies to desktop (4 → +step).
  const desktopOnlyButton = !hasMore && !expanded && visible === mobileInitial && items.length > initialDesktop
  const showButton = hasMore || desktopOnlyButton

  const loadMore = () => {
    const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 992px)').matches
    const step = isDesktop ? stepDesktop : stepMobile
    setRevealFrom(visible)
    setExpanded(true)
    setVisible((v) => Math.min(items.length, v + step))
  }

  const isSingle = items.length === 1
  const isPair = items.length === 2

  return (
    <div>
      <style>{`@keyframes gwModelFade{from{opacity:0}to{opacity:1}}.gw-model-fade{animation:gwModelFade .6s ease both}`}</style>
      <div
        id={gridId}
        role="list"
        className="-mx-[2px] -mb-[2px] -mt-[2px] flex flex-wrap min-[576px]:-mx-1 min-[576px]:-mt-1 min-[992px]:-mx-[5px] min-[992px]:-mb-[6px] min-[1200px]:-mx-[6px] min-[1200px]:-mt-[6px] min-[1441px]:-mx-2 min-[1441px]:-mt-[7px]"
        aria-label={ariaLabel}
      >
        {shown.map((item, i) => {
          const hideOnDesktop = !expanded && i >= initialDesktop && i < initialMobile
          const isNew = i >= revealFrom
          return (
            <div
              key={item.id}
              role="listitem"
              className={cn(
                isSingle
                  ? 'mx-auto w-1/2 min-w-[240px] max-w-[460px] p-[6px] min-[576px]:p-2 min-[992px]:p-3'
                  : isPair
                    ? 'w-1/2 p-[3px] min-[768px]:mx-auto min-[768px]:max-w-[560px] min-[768px]:p-2'
                    : 'w-1/3 p-[2px] min-[576px]:p-1 min-[992px]:w-1/4 min-[992px]:p-[5px] min-[1200px]:p-[6px] min-[1441px]:px-2 min-[1441px]:py-[7px]',
                hideOnDesktop && 'min-[992px]:hidden',
                isNew && 'gw-model-fade',
              )}
            >
              <ModelCard
                item={item}
                heightClass={isSingle ? 'h-[240px] min-[576px]:h-[300px] min-[992px]:h-[340px] min-[1200px]:h-[380px]' : undefined}
                sizes={isSingle ? '(min-width: 992px) 460px, 50vw' : isPair ? '(min-width: 768px) 560px, 50vw' : undefined}
                nameClass={isSingle ? 'pb-4 text-[16px] min-[576px]:pb-5 min-[576px]:text-[20px] min-[992px]:text-[24px]' : undefined}
              />
            </div>
          )
        })}
      </div>

      {showButton ? (
        <div className={cn('mt-2 flex justify-end min-[576px]:mt-[14px] min-[992px]:mt-[18px] min-[1200px]:mt-6 min-[1441px]:mt-7', desktopOnlyButton && 'hidden min-[992px]:flex')}>
          <button
            type="button"
            onClick={loadMore}
            aria-controls={gridId}
            className="dl-load-btn btn-sweep h-11 min-h-0 min-w-[112px] rounded-none px-2 text-[14px] [--sweep-color:#7a5235] hover:text-white min-[576px]:h-11 min-[576px]:min-w-[128px] min-[576px]:px-3 min-[576px]:text-[15px] min-[992px]:h-11 min-[992px]:min-w-[144px] min-[992px]:text-[16px] min-[1200px]:h-11 min-[1200px]:min-w-[165px] min-[1200px]:text-[18px] min-[1441px]:h-[45px] min-[1441px]:min-w-[185px] min-[1441px]:text-[20px]"
          >
            <span className="pr-2 min-[576px]:pr-4 min-[992px]:pr-5 min-[1200px]:pr-[25px]">Load More</span>
            <ChevronDown className="size-[9px] shrink-0 min-[576px]:size-[11px] min-[992px]:size-[13px]" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
