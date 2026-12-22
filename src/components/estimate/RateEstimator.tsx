'use client'

import { MessageCircle, Phone, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { RATE_CATEGORIES, RATE_FOOTNOTE, formatRate, rateAmount, type RateItem } from '@/lib/rates'
import { waLink } from '@/lib/format'
import { fetchVisitorState, trackEvent } from '@/lib/track-client'

type Props = {
  whatsappNumber: string
  phone: string
  phoneE164: string
  slaMinutes?: number
}

function qtyLabel(item: RateItem): string {
  if (item.unit === '/R.ft') return 'Running ft'
  if (item.unit === '/Sq.ft') return 'Sq.ft'
  if (item.id === 'holes' || item.id === 'connector-drill-charge') return 'Holes'
  if (item.category === 'laminate-finishes' || item.category === 'cutting-machining') return 'Qty'
  return 'Qty'
}

function formatRupees(value: number): string {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(value))}`
}

export function RateEstimator({ whatsappNumber, phone, phoneE164 }: Props) {
  const [quantities, setQuantities] = useState<Record<string, string>>({})
  const [hydrated, setHydrated] = useState(false)
  const lastSavedRef = useRef('{}')
  const pendingRef = useRef<Record<string, string> | null>(null)

  // Restore this browser's silently saved draft (returning visitors resume where they left off).
  useEffect(() => {
    let cancelled = false
    fetchVisitorState()
      .then((state) => {
        if (cancelled) return
        const saved = state?.estimateDraft?.quantities
        if (saved && typeof saved === 'object') {
          const clean: Record<string, string> = {}
          for (const [key, value] of Object.entries(saved)) {
            if (typeof value === 'string' && value.trim() !== '') clean[key] = value
          }
          if (Object.keys(clean).length) {
            lastSavedRef.current = JSON.stringify(clean)
            setQuantities((prev) => (Object.keys(prev).length ? prev : clean))
          }
        }
      })
      .finally(() => {
        if (!cancelled) setHydrated(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Silently save the draft while they enter quantities (debounced; no prompt, no form).
  useEffect(() => {
    if (!hydrated) return
    const serialized = JSON.stringify(quantities)
    if (serialized === lastSavedRef.current) {
      pendingRef.current = null
      return
    }
    pendingRef.current = quantities
    const timer = window.setTimeout(() => {
      lastSavedRef.current = serialized
      pendingRef.current = null
      trackEvent('estimate_progress', { quantities })
    }, 900)
    return () => window.clearTimeout(timer)
  }, [quantities, hydrated])

  // Flush any pending draft when the tab closes, hides or the visitor navigates away.
  useEffect(() => {
    const flush = () => {
      if (!pendingRef.current) return
      const quantitiesToSave = pendingRef.current
      pendingRef.current = null
      lastSavedRef.current = JSON.stringify(quantitiesToSave)
      trackEvent('estimate_progress', { quantities: quantitiesToSave })
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVisibility)
      flush()
    }
  }, [])

  const lines = useMemo(
    () =>
      RATE_CATEGORIES.flatMap((category) =>
        category.items.map((item) => {
          const raw = quantities[item.id] ?? ''
          const qty = Number.parseFloat(raw)
          const safeQty = Number.isFinite(qty) && qty > 0 ? qty : 0
          return { item, category, qty: safeQty, total: safeQty * item.price }
        }),
      ),
    [quantities],
  )

  const activeLines = lines.filter((line) => line.qty > 0)
  const total = activeLines.reduce((sum, line) => sum + line.total, 0)

  const whatsappMessage = useMemo(() => {
    if (!activeLines.length) return 'Hi Gracewood Industry, I would like a price-list quote for my job.'
    const details = activeLines
      .map((line) => `${line.item.label} × ${line.qty}${line.item.unit ? ` ${line.item.unit.replace('/', '')}` : ''} = ${formatRupees(line.total)}`)
      .join('; ')
    return `Hi Gracewood Industry, please confirm a quote from the price list: ${details}. Indicative total: ${formatRupees(total)} (GST extra).`
  }, [activeLines, total])

  const reset = () => setQuantities({})

  return (
    <div className="grid gap-8 min-[992px]:grid-cols-[1.25fr_0.75fr] min-[992px]:items-start">
      <div className="space-y-6">
        {RATE_CATEGORIES.map((category) => (
          <section key={category.id} className="overflow-hidden rounded-card border border-line bg-white">
            <div className="flex items-center justify-between gap-3 bg-[#2a1e16] px-4 py-3 text-white min-[576px]:px-5">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] min-[576px]:text-[14px]">{category.name}</h2>
              <span className="text-[11px] uppercase tracking-[0.08em] text-white/65">Qty × rate</span>
            </div>
            <ul className="divide-y divide-[#f0e9de]">
              {category.items.map((item) => {
                const line = lines.find((l) => l.item.id === item.id)
                const raw = quantities[item.id] ?? ''
                return (
                  <li key={item.id} className="grid grid-cols-1 gap-3 px-4 py-4 min-[576px]:grid-cols-[1fr_auto] min-[576px]:items-center min-[576px]:px-5">
                    <div className="min-w-0">
                      <label htmlFor={`rate-qty-${item.id}`} className="block text-[15px] font-medium leading-[1.35] text-black min-[576px]:text-[16px]">
                        {item.label}
                      </label>
                      <p className="mt-0.5 text-[12px] leading-[18px] text-[#6e665c]">
                        {formatRate(item)} · {item.note}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <input
                          id={`rate-qty-${item.id}`}
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="any"
                          value={raw}
                          onChange={(event) => setQuantities((prev) => ({ ...prev, [item.id]: event.target.value }))}
                          placeholder="0"
                          className="h-[42px] w-[92px] rounded-[8px] border border-[#cbbda9] bg-white px-3 text-right text-[15px] text-black focus:border-[#1f3d30] focus:outline-none focus:ring-2 focus:ring-[#1f3d30]/15"
                        />
                        <span className="w-[70px] text-[12px] leading-[16px] text-[#6e665c]">{qtyLabel(item)}</span>
                      </div>
                      <span className="w-[92px] text-right text-[15px] font-semibold text-[#1f3d30] min-[576px]:w-[104px]">
                        {line && line.qty > 0 ? formatRupees(line.total) : rateAmount(item)}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      <aside className="sticky top-[96px] rounded-card border border-line bg-white p-5 shadow-[0_6px_24px_rgba(42,30,22,0.08)] min-[992px]:top-[110px]">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f3d30]">Indicative total</p>
        <p className="mt-2 text-[34px] font-semibold leading-none text-[#1f3d30]">{formatRupees(total)}</p>
        <p className="mt-2 text-[12px] leading-[18px] text-[#6e665c]">*GST extra. Final quote confirmed after cut-list / site review.</p>

        {activeLines.length ? (
          <ul className="mt-4 space-y-2 border-t border-[#f0e9de] pt-4 text-[13px] leading-[20px] text-[#4a4038]">
            {activeLines.map((line) => (
              <li key={line.item.id} className="flex items-baseline justify-between gap-3">
                <span>
                  {line.item.label} <span className="text-[#6e665c]">× {line.qty}</span>
                </span>
                <span className="whitespace-nowrap font-medium text-black">{formatRupees(line.total)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 border-t border-[#f0e9de] pt-4 text-[13px] leading-[20px] text-[#4a4038]">
            Enter quantities for any item on the left to see an indicative total.
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={waLink(whatsappNumber, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[45px] items-center justify-center gap-2 rounded-[8px] bg-whatsapp px-4 text-[13px] font-medium text-white"
          >
            <MessageCircle className="size-4" aria-hidden="true" /> Send estimate on WhatsApp
          </a>
          <a
            href={`tel:${phoneE164}`}
            className="inline-flex h-[45px] items-center justify-center gap-2 rounded-[8px] border border-[#1f3d30] px-4 text-[13px] font-medium text-[#1f3d30] transition-colors hover:bg-[#1f3d30] hover:text-white"
          >
            <Phone className="size-4" aria-hidden="true" /> Call {phone}
          </a>
          {activeLines.length ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-[40px] items-center justify-center gap-2 text-[12px] font-medium text-[#6e665c] transition-colors hover:text-[#1f3d30]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reset quantities
            </button>
          ) : null}
        </div>
        <p className="mt-4 text-[11px] leading-[17px] text-[#6e665c]">{RATE_FOOTNOTE}</p>
      </aside>
    </div>
  )
}
