'use client'

import { ArrowLeft, ArrowRight, Check, CheckCircle2, Link2, MessageCircle, Minus, Plus, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { LeadForm } from '@/components/forms/LeadForm'
import { Button } from '@/components/ui/Button'
import { cn, calcEmi, formatINR, formatLakh, savingPercent, waLink } from '@/lib/format'

export type EstimatorItem = {
  name: string
  qty?: string | null
  inclusionType?: string | null
  allowRemove?: boolean | null
  removalCredit?: number | null
  addOnPrice?: number | null
  brand?: string | null
}

export type EstimatorRoom = {
  name: string
  items: EstimatorItem[]
}

export type EstimatorPackage = {
  id: number
  slug: string
  title: string
  eyebrow?: string | null
  bhk: string
  tagline: string
  badge?: string | null
  originalPrice: number
  offerPrice: number
  rooms: EstimatorRoom[]
}

export type EstimatorConfig = {
  bhkOptions: { label: string; factor: number }[]
  cityOptions: { name: string; factor: number }[]
  emi: { downPaymentPercent?: number | null; annualInterestRate?: number | null; tenureMonths?: number | null }
  disclaimer?: string | null
  whatsappTemplate?: string | null
}

type Props = {
  packages: EstimatorPackage[]
  settings: EstimatorConfig
  whatsappNumber: string
  phone: string
  phoneE164: string
  slaMinutes?: number
  turnstileSiteKey?: string
  initial?: { pkg?: string; bhk?: number; city?: number; removed?: string; added?: string }
}

const STEPS = ['Choose package', 'Home & city', 'Customise & review']

export function Estimator({ packages, settings, whatsappNumber, phone, phoneE164, slaMinutes = 5, turnstileSiteKey, initial }: Props) {
  const initialPkg = packages.find((p) => p.slug === initial?.pkg) || packages[0]
  const [step, setStep] = useState(initial?.pkg ? (initial?.bhk !== undefined && initial?.city !== undefined ? 2 : 1) : 0)
  const [pkgSlug, setPkgSlug] = useState<string>(initialPkg?.slug || '')
  const [bhkIdx, setBhkIdx] = useState<number>(initial?.bhk && initial.bhk < settings.bhkOptions.length ? initial.bhk : 0)
  const [cityIdx, setCityIdx] = useState<number>(initial?.city && initial.city < settings.cityOptions.length ? initial.city : 0)
  const [removed, setRemoved] = useState<Record<string, boolean>>(() => parseKeys(initial?.removed))
  const [added, setAdded] = useState<Record<string, boolean>>(() => parseKeys(initial?.added))
  const [showForm, setShowForm] = useState(false)
  const [copied, setCopied] = useState(false)

  const pkg = packages.find((p) => p.slug === pkgSlug) || packages[0]
  const bhk = settings.bhkOptions[bhkIdx] || settings.bhkOptions[0]
  const city = settings.cityOptions[cityIdx] || settings.cityOptions[0]

  const calc = useMemo(() => {
    if (!pkg) {
      return { scaledBase: 0, adjustment: 0, total: 0, savings: 0, emi: 0, originalScaled: 0, credits: [] as { key: string; label: string; amount: number }[], additions: [] as { key: string; label: string; amount: number }[] }
    }
    const factor = (bhk?.factor || 1) * (city?.factor || 1)
    const scaledBase = pkg.offerPrice * factor
    const originalScaled = pkg.originalPrice * factor
    const credits: { key: string; label: string; amount: number }[] = []
    const additions: { key: string; label: string; amount: number }[] = []
    let adjustment = 0

    pkg.rooms.forEach((room, ri) => {
      room.items.forEach((item, ii) => {
        const key = `${ri}:${ii}`
        const isOptional = item.inclusionType === 'optional'
        if (isOptional && item.addOnPrice && added[key]) {
          const amount = Math.round(item.addOnPrice * factor)
          adjustment += amount
          additions.push({ key, label: `${item.name} (${room.name})`, amount })
        }
        if (!isOptional && item.allowRemove && item.removalCredit && removed[key]) {
          const amount = Math.round(item.removalCredit * factor)
          adjustment -= amount
          credits.push({ key, label: `${item.name} (${room.name})`, amount })
        }
      })
    })

    const total = Math.max(0, Math.round(scaledBase + adjustment))
    const savings = Math.max(0, Math.round(originalScaled - total))
    const down = (settings.emi?.downPaymentPercent ?? 20) / 100
    const rate = settings.emi?.annualInterestRate ?? 12
    const months = settings.emi?.tenureMonths ?? 36
    const emi = calcEmi(Math.round(total * (1 - down)), rate, months)
    return { scaledBase: Math.round(scaledBase), adjustment, total, savings, emi, originalScaled: Math.round(originalScaled), credits, additions }
  }, [pkg, bhk, city, removed, added, settings.emi])

  useEffect(() => {
    if (step === 2) {
      const w = window as unknown as { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] }
      w.gtag?.('event', 'estimate_complete', { value: calc.total, tier: pkg?.title })
      w.dataLayer?.push({ event: 'estimate_complete', value: calc.total, tier: pkg?.title })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  if (!pkg) {
    return (
      <div className="rounded-card border border-line bg-card p-8 text-center text-body">
        Our packages are being updated. Please call <a className="link-underline text-evergreen" href={`tel:${phoneE164}`}>{phone}</a> for a quote.
      </div>
    )
  }

  const toggleRemoved = (key: string) => setRemoved((m) => ({ ...m, [key]: !m[key] }))
  const toggleAdded = (key: string) => setAdded((m) => ({ ...m, [key]: !m[key] }))

  const shareUrl = () => {
    const params = new URLSearchParams()
    params.set('pkg', pkg.slug)
    params.set('bhk', String(bhkIdx))
    params.set('city', String(cityIdx))
    const r = Object.keys(removed).filter((k) => removed[k])
    const a = Object.keys(added).filter((k) => added[k])
    if (r.length) params.set('removed', r.join(','))
    if (a.length) params.set('added', a.join(','))
    return `${window.location.origin}/estimate?${params.toString()}`
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl())
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      /* clipboard blocked */
    }
  }

  const waMessage = (settings.whatsappTemplate || 'Hi Gracewood Industry, I built an estimate — {tier} for a {bhk} home in {city}. Estimated total: {total}.')
    .replace('{tier}', pkg.title)
    .replace('{bhk}', bhk.label)
    .replace('{city}', city.name)
    .replace('{total}', formatINR(calc.total))

  const snapshot = {
    kind: 'estimator',
    package: pkg.title,
    packageSlug: pkg.slug,
    bhk: bhk.label,
    city: city.name,
    total: calc.total,
    originalTotal: calc.originalScaled,
    savings: calc.savings,
    emi: calc.emi,
    removedItems: calc.credits.map((c) => c.label),
    addedItems: calc.additions.map((c) => c.label),
    shareUrl: typeof window !== 'undefined' ? shareUrl() : undefined,
  }

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      {/* ---------------- main column ---------------- */}
      <div className="min-w-0">
        {/* steps */}
        <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Estimate steps">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-col gap-2">
              <span className={cn('h-1.5 rounded-full transition-colors', i <= step ? 'bg-brass' : 'bg-line')} />
              <span className={cn('text-xs font-medium', i <= step ? 'text-evergreen' : 'text-muted')}>
                {i + 1}. {label}
              </span>
            </li>
          ))}
        </ol>

        {step === 0 ? (
          <div>
            <h2 className="font-display text-2xl text-ink md:text-3xl">Which package fits your home?</h2>
            <p className="mt-2 text-body">Pick a starting point — you can fine-tune every item in the next steps.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3" role="radiogroup" aria-label="Choose package">
              {packages.map((p) => {
                const active = p.slug === pkg.slug
                const save = savingPercent(p.originalPrice, p.offerPrice)
                return (
                  <button
                    key={p.slug}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPkgSlug(p.slug)}
                    className={cn(
                      'relative flex flex-col rounded-card border-2 bg-card p-5 text-left transition-all',
                      active ? 'border-evergreen shadow-soft' : 'border-line hover:border-brass/60',
                    )}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-brass-dark">{p.eyebrow || p.bhk}</span>
                      <span className={cn('grid size-5 place-items-center rounded-full border', active ? 'border-evergreen bg-evergreen text-canvas' : 'border-line')}>
                        {active ? <Check className="size-3" aria-hidden="true" /> : null}
                      </span>
                    </span>
                    <span className="mt-1 font-display text-xl text-ink">{p.title}</span>
                    <span className="mt-1 text-xs text-muted">{p.tagline}</span>
                    <span className="mt-4 flex items-baseline gap-2">
                      <span className="font-display text-2xl text-evergreen">{formatLakh(p.offerPrice)}</span>
                      <span className="text-xs text-muted line-through">{formatLakh(p.originalPrice)}</span>
                    </span>
                    {save ? <span className="mt-1 text-xs font-medium text-success">Save {save}% · {p.bhk}</span> : null}
                  </button>
                )
              })}
            </div>
            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="lg" onClick={() => setStep(1)}>
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div>
            <h2 className="font-display text-2xl text-ink md:text-3xl">Tell us about your home</h2>
            <p className="mt-2 text-body">Package prices scale with home size and location.</p>

            <fieldset className="mt-7">
              <legend className="mb-2 text-sm font-medium text-ink">Home size</legend>
              <div className="flex flex-wrap gap-2">
                {settings.bhkOptions.map((b, i) => (
                  <button
                    key={b.label}
                    type="button"
                    aria-pressed={i === bhkIdx}
                    onClick={() => setBhkIdx(i)}
                    className={cn(
                      'h-11 rounded-full border px-5 text-sm font-medium transition-colors',
                      i === bhkIdx ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
                    )}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="mb-2 text-sm font-medium text-ink">City / town</legend>
              <div className="flex flex-wrap gap-2">
                {settings.cityOptions.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-pressed={i === cityIdx}
                    onClick={() => setCityIdx(i)}
                    className={cn(
                      'h-11 rounded-full border px-5 text-sm font-medium transition-colors',
                      i === cityIdx ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setStep(0)}>
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </Button>
              <Button variant="primary" size="lg" onClick={() => setStep(2)}>
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <h2 className="font-display text-2xl text-ink md:text-3xl">Build your package</h2>
            <p className="mt-2 text-body">
              Remove what you don’t need and add optional extras — your estimate updates live. Everything can still be tailored after a site visit.
            </p>

            <div className="mt-6 space-y-4">
              {pkg.rooms.map((room, ri) => {
                const removable = room.items.filter((it) => it.inclusionType !== 'optional' && it.allowRemove && it.removalCredit)
                const optional = room.items.filter((it) => it.inclusionType === 'optional' && it.addOnPrice)
                const locked = room.items.filter((it) => !(it.inclusionType === 'optional') && !(it.allowRemove && it.removalCredit))
                return (
                  <div key={`${room.name}-${ri}`} className="rounded-card border border-line bg-card">
                    <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                      <h3 className="font-display text-lg text-ink">{room.name}</h3>
                      <span className="text-xs text-muted">
                        {locked.length + removable.length} included{optional.length ? ` · ${optional.length} add-on${optional.length > 1 ? 's' : ''}` : ''}
                      </span>
                    </div>
                    <ul className="divide-y divide-line/70 px-5">
                      {removable.map((item) => {
                        const key = `${ri}:${room.items.indexOf(item)}`
                        const isRemoved = Boolean(removed[key])
                        const credit = Math.round((item.removalCredit || 0) * (bhk.factor || 1) * (city.factor || 1))
                        return (
                          <li key={key} className="flex items-center justify-between gap-3 py-3">
                            <span className={cn('text-sm', isRemoved ? 'text-muted line-through' : 'text-ink')}>
                              {item.name}
                              {item.qty ? <span className="text-muted"> · {item.qty}</span> : null}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRemoved(key)}
                              aria-pressed={isRemoved}
                              className={cn(
                                'inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors',
                                isRemoved ? 'border-success/40 bg-success/10 text-success' : 'border-line text-body hover:border-error/40 hover:text-error',
                              )}
                            >
                              {isRemoved ? <Plus className="size-3.5" aria-hidden="true" /> : <Minus className="size-3.5" aria-hidden="true" />}
                              {isRemoved ? `Add back (${formatINR(credit)})` : `Remove (−${formatINR(credit)})`}
                            </button>
                          </li>
                        )
                      })}
                      {optional.map((item) => {
                        const key = `${ri}:${room.items.indexOf(item)}`
                        const isAdded = Boolean(added[key])
                        const price = Math.round((item.addOnPrice || 0) * (bhk.factor || 1) * (city.factor || 1))
                        return (
                          <li key={key} className="flex items-center justify-between gap-3 py-3">
                            <span className="inline-flex items-center gap-2 text-sm text-body">
                              <Sparkles className="size-3.5 text-brass" aria-hidden="true" />
                              {item.name}
                              <span className="text-xs text-muted">optional</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleAdded(key)}
                              aria-pressed={isAdded}
                              className={cn(
                                'inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors',
                                isAdded ? 'border-success/40 bg-success/10 text-success' : 'border-line text-evergreen hover:border-evergreen/40',
                              )}
                            >
                              {isAdded ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
                              {isAdded ? 'Added' : `Add +${formatINR(price)}`}
                            </button>
                          </li>
                        )
                      })}
                      {locked.map((item) => {
                        const key = `${ri}:${ri}-${item.name}`
                        return (
                          <li key={key} className="flex items-center justify-between gap-3 py-3 text-sm">
                            <span className="text-ink">
                              {item.name}
                              {item.qty ? <span className="text-muted"> · {item.qty}</span> : null}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                              <Check className="size-3.5" aria-hidden="true" /> Included
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </Button>
              <Button variant="outline" onClick={() => setStep(0)}>
                Change package
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      {/* ---------------- summary column ---------------- */}
      <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="overflow-hidden rounded-card border border-evergreen/20 bg-evergreen-deep text-canvas shadow-overlay">
          <div className="border-b border-canvas/10 px-6 py-5">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-brass-light">Your indicative estimate</p>
            <h3 className="mt-1 font-display text-2xl text-canvas">
              {pkg.title} <span className="text-canvas/60">· {bhk.label}</span>
            </h3>
            <p className="mt-1 text-sm text-canvas/65">{city.name} · {pkg.tagline}</p>
          </div>

          <div className="px-6 py-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-3xl leading-none text-canvas sm:text-4xl" style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}>
                {formatINR(calc.total)}
              </span>
              {calc.originalScaled > calc.total ? (
                <span className="text-sm text-canvas/50 line-through">{formatINR(calc.originalScaled)}</span>
              ) : null}
            </div>
            {calc.savings > 0 ? <p className="mt-1.5 text-xs font-medium text-brass-light">You save {formatINR(calc.savings)} on MRP</p> : null}

            <dl className="mt-5 space-y-2 border-t border-canvas/10 pt-4 text-sm">
              <div className="flex justify-between gap-3 text-canvas/70">
                <dt>
                  {pkg.title} package × {bhk.label} × {city.name}
                </dt>
                <dd className="tabular-nums text-canvas/90">{formatINR(calc.scaledBase)}</dd>
              </div>
              {calc.credits.map((c) => (
                <div key={c.key} className="flex justify-between gap-3 text-canvas/70">
                  <dt className="line-clamp-1">Remove {c.label}</dt>
                  <dd className="shrink-0 tabular-nums text-brass-light">−{formatINR(c.amount)}</dd>
                </div>
              ))}
              {calc.additions.map((c) => (
                <div key={c.key} className="flex justify-between gap-3 text-canvas/70">
                  <dt className="line-clamp-1">Add {c.label}</dt>
                  <dd className="shrink-0 tabular-nums text-brass-light">+{formatINR(c.amount)}</dd>
                </div>
              ))}
              {calc.credits.length === 0 && calc.additions.length === 0 ? (
                <div className="text-xs text-canvas/45">Customise items to see credits and add-ons here.</div>
              ) : null}
            </dl>

            <div className="mt-4 rounded-control bg-canvas/10 px-4 py-3 text-sm">
              <p className="font-medium text-canvas">
                EMI from {formatINR(calc.emi)}/month
              </p>
              <p className="mt-0.5 text-xs text-canvas/60">
                {settings.emi?.downPaymentPercent ?? 20}% down payment · {settings.emi?.annualInterestRate ?? 12}% p.a. · {settings.emi?.tenureMonths ?? 36} months (indicative)
              </p>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-canvas/10 px-6 py-5">
            <button
              type="button"
              onClick={() => {
                setShowForm(true)
                setTimeout(() => document.getElementById('estimate-lead-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
              }}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-brass text-sm font-semibold text-evergreen-deep transition-colors hover:bg-brass-light"
            >
              Get my exact quote
            </button>
            <a
              href={waLink(whatsappNumber, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-whatsapp text-sm font-semibold text-white"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control border border-canvas/20 text-sm font-medium text-canvas transition-colors hover:bg-canvas/10"
            >
              {copied ? <CheckCircle2 className="size-4 text-brass-light" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
              {copied ? 'Link copied!' : 'Copy estimate link'}
            </button>
          </div>
        </div>

        {settings.disclaimer ? <p className="mt-3 px-1 text-xs leading-relaxed text-muted">{settings.disclaimer}</p> : null}
      </aside>
      </div>

      {/* Lead form sits below the grid so the sticky summary can never overlap it */}
      {showForm ? (
        <div id="estimate-lead-form" className="mx-auto mt-10 max-w-3xl scroll-mt-28 md:mt-14">
          <LeadForm
            source="estimate"
            packageInterest={pkg.id}
            interestLabel={`Estimate: ${pkg.title} (${bhk.label}, ${city.name}) — ${formatINR(calc.total)}`}
            defaultCity={city.name}
            defaultBhk={bhk.label}
            snapshot={snapshot}
            title="Get your exact quote"
            subtitle="We’ll confirm what’s included, arrange a free measurement visit, and send a written quote."
            submitLabel="Get my exact quote"
            slaMinutes={slaMinutes}
            phone={phone}
            phoneE164={phoneE164}
            whatsappNumber={whatsappNumber}
            turnstileSiteKey={turnstileSiteKey}
          />
        </div>
      ) : null}
    </div>
  )
}

function parseKeys(value?: string): Record<string, boolean> {
  if (!value) return {}
  const out: Record<string, boolean> = {}
  for (const k of value.split(',')) if (/^\d+:\d+$/.test(k)) out[k] = true
  return out
}
