'use client'

import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import Script from 'next/script'
import { useEffect, useId, useRef, useState } from 'react'
import { DL_ERROR_CLASS, DL_FIELD_CLASS, DL_SUBMIT_FULL_CLASS } from '@/components/dl/formTokens'
import { Button } from '@/components/ui/Button'
import { cn, waLink } from '@/lib/format'
import { SITE_FALLBACK } from '@/lib/site'
import { LocalizedLink } from '@/components/i18n/LocalizedLink'

type LeadSource =
  | 'free_estimate'
  | 'callback'
  | 'contact'
  | 'package_enquiry'
  | 'product_enquiry'
  | 'project_enquiry'
  | 'estimate'
  | 'style_quiz'
  | 'other'

export type LeadFormProps = {
  source: LeadSource
  packageInterest?: number
  interestLabel?: string
  defaultCity?: string
  defaultBhk?: string
  /** full = 3-step estimate form; compact = name + phone callback form */
  variant?: 'full' | 'compact'
  snapshot?: Record<string, unknown>
  title?: string
  subtitle?: string
  submitLabel?: string
  className?: string
  slaMinutes?: number
  phone?: string
  phoneE164?: string
  whatsappNumber?: string
  turnstileSiteKey?: string
  id?: string
}

// Internal values stay aligned with the Leads collection enums; labels are job-work facing.
const PROJECT_TYPES = [
  { label: 'CNC cutting & nesting', value: 'apartment' },
  { label: 'Complete panel kit', value: 'villa' },
  { label: 'Lamination / banding / boring', value: 'independent-house' },
  { label: 'Regular batch production', value: 'commercial' },
  { label: 'Not sure / need advice', value: 'other' },
]
const BHK_OPTIONS = [
  { label: 'Up to 5 sheets', value: '1BHK' },
  { label: '6–10 sheets', value: '2BHK' },
  { label: '11–25 sheets', value: '3BHK' },
  { label: '25+ sheets', value: '4BHK' },
  { label: '100+ sheets / month', value: 'Villa' },
]
const BUDGET_OPTIONS = [
  { label: 'Under ₹25,000', value: 'under-5l' },
  { label: '₹25,000–₹50,000', value: '5-10l' },
  { label: '₹50,000–₹1 Lakh', value: '10-15l' },
  { label: '₹1–2 Lakh', value: '15-25l' },
  { label: '₹2 Lakh+', value: '25l-plus' },
  { label: 'Not sure yet', value: 'not-sure' },
]
const TIMELINE_OPTIONS = [
  { label: 'This week (subject to queue)', value: 'immediate' },
  { label: '1–3 weeks', value: '1-3-months' },
  { label: '3–6 weeks', value: '3-6-months' },
  { label: '6+ weeks / future batch', value: '6-plus-months' },
  { label: 'Just exploring', value: 'not-sure' },
]

function normalizeBhk(raw?: string): string {
  if (!raw) return '2BHK'
  const trimmed = raw.trim()
  const exact = BHK_OPTIONS.find((opt) => opt.value === trimmed || opt.label === trimmed)
  if (exact) return exact.value
  const lower = trimmed.toLowerCase()
  if (lower.includes('100+') || lower.includes('month') || lower.includes('villa')) return 'Villa'
  if (lower.includes('up to 5')) return '1BHK'
  if (lower.includes('6–10') || lower.includes('6-10') || lower.includes('6 to 10')) return '2BHK'
  if (lower.includes('11–25') || lower.includes('11-25') || lower.includes('11 to 25')) return '3BHK'
  if (lower.includes('25+')) return '4BHK'
  if (lower.includes('10+')) return '3BHK'
  return '2BHK'
}

const STEP_LABELS = ['Your job', 'Scope & order value', 'Contact details']

type LeadErrorField = 'name' | 'phone' | 'email' | 'city' | 'consent'

function errorFieldFor(message: string): LeadErrorField {
  if (message.includes('city')) return 'city'
  if (message.includes('name')) return 'name'
  if (message.includes('mobile')) return 'phone'
  if (message.includes('email')) return 'email'
  if (message.includes('consent')) return 'consent'
  return 'name'
}

type Values = {
  city: string
  projectType: string
  bhk: string
  budget: string
  timeline: string
  message: string
  name: string
  phone: string
  email: string
  consent: boolean
}

function readAttribution() {
  const params = new URLSearchParams(window.location.search)
  const stored = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('gw_attr') || '{}') as Record<string, string>
    } catch {
      return {}
    }
  })()
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']
  const fresh: Record<string, string> = {}
  for (const k of keys) {
    const v = params.get(k)
    if (v) fresh[k] = v
  }
  if (Object.keys(fresh).length) {
    try {
      sessionStorage.setItem('gw_attr', JSON.stringify({ ...stored, ...fresh }))
    } catch {
      /* ignore */
    }
  }
  const merged = { ...stored, ...fresh }
  return {
    utmSource: merged.utm_source,
    utmMedium: merged.utm_medium,
    utmCampaign: merged.utm_campaign,
    utmTerm: merged.utm_term,
    utmContent: merged.utm_content,
    gclid: merged.gclid,
    fbclid: merged.fbclid,
  }
}

function trackLead(source: string, extra?: Record<string, unknown>) {
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
  try {
    w.gtag?.('event', 'lead_submit', { source, ...extra })
    w.fbq?.('track', 'Lead', { source })
    w.dataLayer?.push({ event: 'lead_submit', source })
  } catch {
    /* analytics is best-effort */
  }
}

export function LeadForm({
  source,
  packageInterest,
  interestLabel,
  defaultCity = 'Nagercoil',
  defaultBhk = '',
  variant = 'full',
  snapshot,
  title,
  subtitle,
  submitLabel,
  className,
  slaMinutes = 5,
  phone = SITE_FALLBACK.phoneDisplay,
  phoneE164 = SITE_FALLBACK.phoneE164,
  whatsappNumber = SITE_FALLBACK.whatsappNumber,
  turnstileSiteKey,
  id,
}: LeadFormProps) {
  const isCompact = variant === 'compact'
  const uid = useId()
  const fid = (name: string) => `lead-${name}-${uid}`
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Values>({
    city: defaultCity,
    projectType: 'apartment',
    bhk: normalizeBhk(defaultBhk),
    budget: '',
    timeline: '',
    message: '',
    name: '',
    phone: '',
    email: '',
    consent: false,
  })
  const [error, setError] = useState<string | null>(null)
  const [errorField, setErrorField] = useState<LeadErrorField | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ reference: string } | null>(null)
  const startedAt = useRef<number>(0)
  const [formKey, setFormKey] = useState(0)
  const topRef = useRef<HTMLDivElement>(null)
  const stepRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const stepMounted = useRef(false)
  const errorId = `lead-error-${uid}`

  // Anti-spam timing: record when the form instance was first shown (never during render).
  useEffect(() => {
    startedAt.current = Date.now()
  }, [formKey])

  // Announce step changes and move focus to the step indicator so keyboard/screen-reader users do not stay on the reused button.
  useEffect(() => {
    if (!stepMounted.current) {
      stepMounted.current = true
      return
    }
    stepRef.current?.focus({ preventScroll: true })
  }, [step])

  // Move focus to the success heading instead of letting it drop to <body>.
  useEffect(() => {
    if (result) successRef.current?.focus({ preventScroll: true })
  }, [result])

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    setError(null)
    setErrorField(null)
  }

  const fail = (message: string) => {
    setError(message)
    setErrorField(errorFieldFor(message))
  }

  const invalid = (field: LeadErrorField) => (errorField === field ? true : undefined)
  const describedBy = (field: LeadErrorField) => (errorField === field ? errorId : undefined)

  const validateStep = (s: number): string | null => {
    if (isCompact) {
      if (values.name.trim().length < 2) return 'Please enter your name'
      if (values.phone.replace(/\D/g, '').length < 10) return 'Please enter a valid 10-digit mobile number'
      if (!values.consent) return 'Please accept the privacy consent to continue'
      return null
    }
    if (s === 0) {
      if (values.city.trim().length < 2) return 'Please enter your city or town'
      return null
    }
    if (s === 1) return null
    if (values.name.trim().length < 2) return 'Please enter your name'
    if (values.phone.replace(/\D/g, '').length < 10) return 'Please enter a valid 10-digit mobile number'
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) return 'Please enter a valid email address'
    if (!values.consent) return 'Please accept the privacy consent to continue'
    return null
  }

  const next = () => {
    const err = validateStep(step)
    if (err) {
      fail(err)
      return
    }
    setError(null)
    setErrorField(null)
    setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    topRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const back = () => {
    setError(null)
    setErrorField(null)
    setStep((s) => Math.max(s - 1, 0))
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    const err = validateStep(isCompact ? 0 : step)
    if (err) {
      fail(err)
      return
    }
    if (!isCompact && step < STEP_LABELS.length - 1) {
      next()
      return
    }
    const form = e.currentTarget
    const fd = new FormData(form)
    const token = (fd.get('cf-turnstile-response') as string) || undefined
    const attr = readAttribution()
    setSubmitting(true)
    setError(null)
    setErrorField(null)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          phone: values.phone,
          email: values.email || undefined,
          city: values.city || undefined,
          projectType: isCompact ? undefined : values.projectType || undefined,
          bhk: isCompact ? undefined : values.bhk || undefined,
          budget: isCompact ? undefined : values.budget || undefined,
          timeline: isCompact ? undefined : values.timeline || undefined,
          message: values.message || undefined,
          source,
          packageInterest,
          interestLabel,
          estimateSnapshot: snapshot,
          pageUrl: window.location.href,
          referrer: document.referrer || undefined,
          ...attr,
          consent: values.consent,
          turnstileToken: token,
          website: (fd.get('website') as string) || '',
          formStartedAt: startedAt.current,
        }),
      })
      const data = (await res.json()) as { ok?: boolean; reference?: string; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Something went wrong. Please try again or call us.')
        return
      }
      trackLead(source, { reference: data.reference, interest: interestLabel })
      setResult({ reference: data.reference || 'GW' })
    } catch {
      setError('Network error. Please check your connection and try again, or call us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setResult(null)
    setStep(0)
    setError(null)
    setErrorField(null)
    setValues({
      city: defaultCity,
      projectType: 'apartment',
      bhk: normalizeBhk(defaultBhk),
      budget: '',
      timeline: '',
      message: '',
      name: '',
      phone: '',
      email: '',
      consent: false,
    })
    setFormKey((k) => k + 1)
  }

  /* ------------------------------ success ------------------------------ */
  if (result) {
    const waMessage = `Hi Gracewood Industry, I just submitted a cut-list enquiry (${result.reference})${
      interestLabel ? ` about ${interestLabel}` : ''
    }. Please share the next steps.`
    return (
      <div id={id} className={cn('rounded-card border border-line bg-card p-6 text-center md:p-8', className)} role="status" aria-live="polite">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#efe6d8]">
          <CheckCircle2 className="size-8 text-[#5a3522]" aria-hidden="true" />
        </span>
        <h3 ref={successRef} tabIndex={-1} className="mt-4 font-display text-2xl text-ink outline-none">Thank you, {values.name.split(' ')[0] || 'there'}!</h3>
        <p className="mt-2 text-sm text-body">
          We received your cut-list enquiry. Reference <strong className="text-ink">{result.reference}</strong>.
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm text-body">
          Our job-work team will call or WhatsApp you within <strong className="text-evergreen">{slaMinutes} minutes</strong> during business hours.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 min-[576px]:flex-row min-[576px]:justify-center">
          <a
            href={waLink(whatsappNumber, waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-whatsapp px-5 text-sm font-semibold text-white"
          >
            <MessageCircle className="size-4" aria-hidden="true" /> Continue on WhatsApp
          </a>
          <a
            href={`tel:${phoneE164}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-control border border-evergreen/20 px-5 text-sm font-medium text-evergreen"
          >
            <Phone className="size-4" aria-hidden="true" /> {phone}
          </a>
        </div>
        <button type="button" onClick={reset} className="mt-4 text-xs font-medium text-muted underline underline-offset-4 hover:text-evergreen">
          Submit another enquiry
        </button>
      </div>
    )
  }

  /* -------------------------------- form -------------------------------- */
  const progress = isCompact ? 100 : ((step + 1) / STEP_LABELS.length) * 100

  return (
    <div ref={topRef} id={id} className={cn('min-w-0 rounded-card border border-line bg-card p-5 shadow-soft md:p-7', className)}>
      {title || subtitle ? (
        <div className="mb-5">
          {title ? <h3 className="font-display text-2xl text-ink">{title}</h3> : null}
          {subtitle ? <p className="mt-1.5 text-sm text-body">{subtitle}</p> : null}
        </div>
      ) : null}

      {!isCompact ? (
        <div className="mb-6">
          <div
            ref={stepRef}
            tabIndex={-1}
            aria-live="polite"
            className="mb-2 flex items-center justify-between text-xs font-medium text-muted outline-none"
          >
            <span>
              Step {step + 1} of {STEP_LABELS.length} · <span className="text-evergreen">{STEP_LABELS[step]}</span>
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full bg-evergreen transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : null}

      <form key={formKey} onSubmit={submit} noValidate aria-busy={submitting}>
        {/* honeypot */}
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor={`website-${source}-${id ?? formKey}`}>Website</label>
          <input id={`website-${source}-${id ?? formKey}`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {isCompact ? (
          <div className="grid gap-4 min-[576px]:grid-cols-2">
            <Field label="Your name" htmlFor={fid('name')} required>
              <input
                id={fid('name')}
                name="name"
                autoComplete="name"
                className={inputCls}
                placeholder="e.g. Anand Kumar"
                value={values.name}
                onChange={(e) => set('name', e.target.value)}
                required
                aria-invalid={invalid('name')}
                aria-describedby={describedBy('name')}
              />
            </Field>
            <Field label="Mobile number" htmlFor={fid('phone')} required>
              <input
                id={fid('phone')}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className={inputCls}
                placeholder="10-digit mobile number"
                value={values.phone}
                onChange={(e) => set('phone', e.target.value)}
                required
                aria-invalid={invalid('phone')}
                aria-describedby={describedBy('phone')}
              />
            </Field>
          </div>
        ) : null}

        {!isCompact && step === 0 ? (
          <div className="grid gap-5">
            <Field label="City or town" htmlFor={fid('city')} required>
              <input
                id={fid('city')}
                name="city"
                autoComplete="address-level2"
                className={inputCls}
                placeholder="e.g. Nagercoil, Kanyakumari"
                value={values.city}
                onChange={(e) => set('city', e.target.value)}
                required
                aria-invalid={invalid('city')}
                aria-describedby={describedBy('city')}
              />
            </Field>
            <Field label="What do you need machined?" htmlFor={fid('project-type')}>
              <ChipGroup
                options={PROJECT_TYPES}
                value={values.projectType}
                onChange={(v) => set('projectType', v)}
                ariaLabel="What do you need machined?"
              />
            </Field>
            <Field label="Job size / batch" htmlFor={fid('bhk')}>
              <ChipGroup
                options={BHK_OPTIONS}
                value={values.bhk}
                onChange={(v) => set('bhk', v)}
                ariaLabel="Job size / batch"
              />
            </Field>
          </div>
        ) : null}

        {!isCompact && step === 1 ? (
          <div className="grid gap-5">
            <Field label="Order value band" htmlFor={fid('budget')}>
              <ChipGroup options={BUDGET_OPTIONS} value={values.budget} onChange={(v) => set('budget', v)} ariaLabel="Order value band" />
            </Field>
            <Field label="When do you need it?" htmlFor={fid('timeline')}>
              <ChipGroup options={TIMELINE_OPTIONS} value={values.timeline} onChange={(v) => set('timeline', v)} ariaLabel="When do you need it?" />
            </Field>
            <Field label="Cut-list, board and finish notes" htmlFor={fid('message')} hint="Optional">
              <textarea
                id={fid('message')}
                name="message"
                rows={3}
                className={cn(inputCls, 'h-auto py-3')}
                placeholder="Sheet count, board grade (MR / BWR / BWP), laminate or veneer, edge tape, hinge-boring notes…"
                value={values.message}
                onChange={(e) => set('message', e.target.value)}
              />
            </Field>
          </div>
        ) : null}

        {!isCompact && step === 2 ? (
          <div className="grid gap-4 min-[576px]:grid-cols-2">
            <Field label="Your name" htmlFor={fid('name')} required>
              <input
                id={fid('name')}
                name="name"
                autoComplete="name"
                className={inputCls}
                placeholder="e.g. Anand Kumar"
                value={values.name}
                onChange={(e) => set('name', e.target.value)}
                required
                aria-invalid={invalid('name')}
                aria-describedby={describedBy('name')}
              />
            </Field>
            <Field label="Mobile number" htmlFor={fid('phone')} required>
              <input
                id={fid('phone')}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className={inputCls}
                placeholder="10-digit mobile number"
                value={values.phone}
                onChange={(e) => set('phone', e.target.value)}
                required
                aria-invalid={invalid('phone')}
                aria-describedby={describedBy('phone')}
              />
            </Field>
            <Field label="Email" htmlFor={fid('email')} hint="Optional: for your quote copy" className="min-[576px]:col-span-2">
              <input
                id={fid('email')}
                name="email"
                type="email"
                autoComplete="email"
                className={inputCls}
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) => set('email', e.target.value)}
                aria-invalid={invalid('email')}
                aria-describedby={describedBy('email')}
              />
            </Field>
          </div>
        ) : null}

        {(isCompact || step === STEP_LABELS.length - 1) ? (
          <>
            {turnstileSiteKey ? (
              <>
                <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
                <div className="cf-turnstile mt-5" data-sitekey={turnstileSiteKey} data-size="flexible" />
              </>
            ) : null}
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-body">
              <input
                type="checkbox"
                name="consent"
                checked={values.consent}
                onChange={(e) => set('consent', e.target.checked)}
                className="mt-0.5 size-4 shrink-0 rounded border-line accent-evergreen"
                aria-invalid={invalid('consent')}
                aria-describedby={describedBy('consent')}
              />
              <span>
                I agree to be contacted by Gracewood Industry about my enquiry by call, WhatsApp or email, and I accept the{' '}
                <LocalizedLink href="/privacy-policy" className="link-underline text-evergreen" target="_blank" rel="noopener noreferrer">
                  privacy policy
                </LocalizedLink>
                . *
              </span>
            </label>
          </>
        ) : null}

        {error ? (
          <p id={errorId} className={cn(DL_ERROR_CLASS, 'mt-4')} role="alert">
            {error}
          </p>
        ) : null}

        {isCompact ? (
          <div className="mt-6 flex flex-col gap-4">
            <p className="flex items-start gap-1.5 text-xs text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#5a3522]" aria-hidden="true" />
              <span>Reply within {slaMinutes} min during business hours</span>
            </p>
            <button type="submit" disabled={submitting} className={DL_SUBMIT_FULL_CLASS}>
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? 'Sending…' : submitLabel || 'Request callback'}
            </button>
          </div>
        ) : step === STEP_LABELS.length - 1 ? (
          <div className="mt-6 flex flex-col gap-3">
            <div>
              <Button type="button" variant="ghost" size="md" onClick={back} disabled={submitting}>
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </Button>
            </div>
            <button type="submit" disabled={submitting} className={DL_SUBMIT_FULL_CLASS}>
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? 'Sending…' : submitLabel || 'Get my quote'}
            </button>
          </div>
        ) : (
          <div className="mt-6 flex flex-col-reverse gap-3 min-[576px]:flex-row min-[576px]:items-center min-[576px]:justify-between">
            {step > 0 ? (
              <Button type="button" variant="ghost" size="md" onClick={back} disabled={submitting}>
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </Button>
            ) : (
              <p className="flex items-start gap-1.5 text-xs text-muted">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#5a3522]" aria-hidden="true" />
                <span>No obligation · Reply within {slaMinutes} min</span>
              </p>
            )}
            <Button type="button" variant="primary" size="lg" onClick={next} className="w-full min-[576px]:w-auto">
              Continue <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}

const inputCls = DL_FIELD_CLASS

function Field({
  label,
  htmlFor,
  required,
  hint,
  className,
  children,
}: {
  label: string
  htmlFor?: string
  required?: boolean
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
          {label} {required ? <span className="text-[#5a3522]">*</span> : null}
        </label>
        {hint ? <span className="text-xs text-muted">{hint}</span> : null}
      </div>
      {children}
    </div>
  )
}

function ChipGroup({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { label: string; value: string }[]
  value: string
  onChange: (value: string) => void
  ariaLabel: string
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors',
              active ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-canvas/60 text-body hover:border-evergreen/40 hover:text-evergreen',
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
