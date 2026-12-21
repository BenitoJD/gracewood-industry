'use client'

import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { cn, formatINR } from '@/lib/format'
import type { PackageDoc } from '@/lib/types'
import { OfferCtaRow } from './OfferCtaRow'
import { PriceTag } from './PriceTag'

type PackageItem = PackageDoc['rooms'][number]['items'][number]

/** Natural quantity label: hide unit counts, "Included" and layout notes; keep real quantities e.g. "Per 8×4 sheet". */
function quantityLabel(qty?: string | null) {
  const raw = (qty || '').trim()
  if (!raw) return null
  if (/^(as per|included)$/i.test(raw)) return null
  const match = raw.match(/^(\d+(?:\.\d+)?)/)
  if (match) {
    const n = Number(match[1])
    if (!Number.isFinite(n) || n <= 1) return null
  }
  return raw
}

function ItemLabel({ item }: { item: PackageItem }) {
  const qty = quantityLabel(item.qty)
  const brand = item.brand && !item.name.toLowerCase().includes(item.brand.toLowerCase()) ? item.brand : null
  return (
    <>
      {item.name}
      {qty ? <span> ({qty})</span> : null}
      {brand ? <span className="text-[#4a4038]"> ({brand})</span> : null}
      {item.warrantyNote ? <span className="text-[#4a4038]"> · {item.warrantyNote}</span> : null}
    </>
  )
}

/**
 * Cream inclusions panel under each job-work package image.
 * Desktop (≥992px): always expanded, two CSS columns when the package has two or more scope groups;
 * a balanced single-column layout (included list beside optional add-ons when both exist) when it has only one.
 * Odd/even cream tones alternate on desktop.
 * Mobile (<992px): rate + tagline + "View details" toggle; collapsed by default, panel switches #f4f2ee → #f8f0e7.
 */
export function InclusionsDisclosure({
  pkg,
  index = 0,
  mode = 'listing',
}: {
  pkg: PackageDoc
  index?: number
  mode?: 'listing' | 'detail'
}) {
  const [open, setOpen] = useState(false)
  const activeRooms = (pkg.rooms || []).filter((room) => (room.items || []).length > 0)
  const singleGroup = activeRooms.length === 1
  const evenDesktop = index % 2 === 1
  const headingClass =
    'mb-3 text-[20px] font-medium uppercase leading-[1.2] text-black min-[992px]:mb-2 min-[992px]:text-[22px] min-[992px]:leading-[33.6px] min-[1441px]:mb-[10px] min-[1441px]:text-[24px] min-[1441px]:leading-[36px]'
  const listClass =
    'm-0 list-none space-y-2 p-0 text-center text-[16px] leading-[normal] text-black min-[992px]:text-start min-[992px]:text-[17px] min-[1441px]:text-[18px]'

  return (
    <div
      className={cn(
        'relative px-3 pb-[26px] pt-[22px] text-center',
        open ? 'bg-[#f8f0e7]' : 'bg-[#f4f2ee]',
        singleGroup
          ? 'min-[992px]:px-8 min-[992px]:py-9 min-[1200px]:px-[58px] min-[1200px]:py-11 min-[1441px]:px-20 min-[1441px]:py-12'
          : 'min-[992px]:px-8 min-[992px]:py-[55px] min-[1200px]:px-[58px] min-[1200px]:py-[75px] min-[1441px]:px-20 min-[1441px]:pb-[90px] min-[1441px]:pt-[95px]',
        evenDesktop ? 'min-[992px]:bg-[#f4f2ee]' : 'min-[992px]:bg-[#f8f0e7]',
      )}
    >
      {/* Mobile-only price + tagline (desktop keeps these on the image plate) */}
      <div className="min-[992px]:hidden">
        <PriceTag pkg={pkg} variant="panel" />
        <div className="text-[12px] uppercase leading-[normal] text-black min-[576px]:text-[13px]">{pkg.tagline}</div>
      </div>

      {/* Mobile-only disclosure toggle */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${pkg.slug}-inclusions`}
        onClick={() => setOpen((v) => !v)}
        className="btn-sweep mx-auto mt-5 flex h-[39px] min-w-[142px] items-center justify-center rounded-[5px] bg-[#dfd4bd] px-4 text-[15px] leading-none text-black transition-colors duration-300 [--sweep-color:#3b6350] hover:text-white focus-visible:text-white min-[992px]:hidden"
      >
        <span className="relative z-[1] pr-3">{open ? 'Close details' : 'View details'}</span>
        <ChevronDown
          className={cn('relative z-[1] size-3.5 transition-transform duration-300', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      <div
        id={`${pkg.slug}-inclusions`}
        className={cn('mb-5 mt-[45px] min-[992px]:mb-0 min-[992px]:mt-0 min-[992px]:block', open ? 'block' : 'hidden')}
      >
        <div
          className={cn(
            'text-center min-[992px]:text-left',
            singleGroup ? 'mx-auto max-w-[920px]' : 'min-[992px]:columns-2 min-[992px]:[column-gap:16px]',
          )}
        >
          {activeRooms.map((room, ri) => {
            const items = room.items || []
            const included = items.filter((it) => it.inclusionType !== 'optional')
            const optional = items.filter((it) => it.inclusionType === 'optional')
            if (!included.length && !optional.length) return null
            if (singleGroup) {
              const splitColumns = included.length > 0 && optional.length > 0
              return (
                <div key={room.id ?? ri}>
                  <h3 className={headingClass}>{room.name}</h3>
                  {room.note ? <p className="mb-2 text-[14px] leading-[20px] text-[#4a4038]">{room.note}</p> : null}
                  <div
                    className={cn(
                      splitColumns && 'min-[992px]:grid min-[992px]:grid-cols-2 min-[992px]:items-start min-[992px]:gap-x-12',
                    )}
                  >
                    {included.length ? (
                      <ul className={listClass}>
                        {included.map((item, ii) => (
                          <li key={item.id ?? ii}>
                            <ItemLabel item={item} />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {optional.length ? (
                      <div
                        className={cn(
                          'break-inside-avoid pl-[15px]',
                          splitColumns
                            ? 'mt-6 min-[992px]:mt-0 min-[992px]:border-l min-[992px]:border-[#d8ccb9] min-[992px]:pl-10'
                            : included.length
                              ? 'mt-6'
                              : 'mt-3',
                        )}
                      >
                        <h5 className="mb-2.5 text-[18px] font-normal leading-6 text-black">Optional add-ons</h5>
                        <ul className="m-0 list-none space-y-2 p-0 text-[15px] leading-[normal] text-black min-[992px]:text-[16px]">
                          {optional.map((item, oi) => (
                            <li key={item.id ?? `opt-${oi}`}>
                              <ItemLabel item={item} />
                              {item.addOnPrice ? (
                                <span className="ml-1.5 whitespace-nowrap text-[#1f3d30]">+{formatINR(item.addOnPrice)}/sheet</span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              )
            }
            return (
              <div key={room.id ?? ri} className="mb-[35px] break-inside-avoid last:mb-0">
                <h3 className={headingClass}>{room.name}</h3>
                {room.note ? <p className="mb-2 text-[14px] leading-[20px] text-[#4a4038]">{room.note}</p> : null}
                <ul className={listClass}>
                  {included.map((item, ii) => (
                    <li key={item.id ?? ii}>
                      <ItemLabel item={item} />
                    </li>
                  ))}
                </ul>
                {optional.length ? (
                  <div className="mt-[30px] break-inside-avoid pl-[15px]">
                    <h5 className="mb-2.5 text-[18px] font-normal leading-6 text-black">Optional add-ons</h5>
                    <ul className="m-0 list-none space-y-2 p-0 text-[15px] leading-[normal] text-black min-[992px]:text-[16px]">
                      {optional.map((item, oi) => (
                        <li key={item.id ?? `opt-${oi}`}>
                          <ItemLabel item={item} />
                          {item.addOnPrice ? (
                            <span className="ml-1.5 whitespace-nowrap text-[#1f3d30]">+{formatINR(item.addOnPrice)}/sheet</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
        <OfferCtaRow pkg={pkg} mode={mode} singleGroup={singleGroup} />
      </div>
    </div>
  )
}
