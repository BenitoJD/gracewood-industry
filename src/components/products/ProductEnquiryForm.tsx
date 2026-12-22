'use client'

import { Loader2 } from 'lucide-react'
import Script from 'next/script'
import { useEffect, useId, useRef, useState } from 'react'
import { EnquirySuccess } from '@/components/dl/EnquirySuccess'
import {
  DL_ERROR_CLASS,
  DL_FIELD_CLASS,
  DL_MODAL_SUBMIT_CLASS,
} from '@/components/dl/formTokens'
import { cn } from '@/lib/format'
import { SITE_FALLBACK } from '@/lib/site'
import { LocalizedLink } from '@/components/i18n/LocalizedLink'

export type ProductCtaChannels = {
  phone: string
  phoneE164: string
  whatsappNumber: string
  slaMinutes: number
  turnstileSiteKey?: string
}

export type ProductEnquiryFormProps = {
  title: string
  interestLabel?: string
  snapshot?: Record<string, unknown>
  phone?: string
  phoneE164?: string
  whatsappNumber?: string
  slaMinutes?: number
  turnstileSiteKey?: string
  submitLabel?: string
  onSubmittingChange?: (busy: boolean) => void
  onDoneChange?: (done: boolean) => void
}

type FieldName = 'name' | 'phone' | 'email' | 'city' | 'consent'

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

function trackLead(extra?: Record<string, unknown>) {
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
  try {
    w.gtag?.('event', 'lead_submit', { source: 'product_enquiry', ...extra })
    w.fbq?.('track', 'Lead', { source: 'product_enquiry' })
    w.dataLayer?.push({ event: 'lead_submit', source: 'product_enquiry' })
  } catch {
    /* analytics is best-effort */
  }
}

export function ProductEnquiryForm({
  title,
  interestLabel,
  snapshot,
  phone = SITE_FALLBACK.phoneDisplay,
  phoneE164 = SITE_FALLBACK.phoneE164,
  whatsappNumber = SITE_FALLBACK.whatsappNumber,
  slaMinutes = 5,
  turnstileSiteKey,
  submitLabel = 'Request a Quote',
  onSubmittingChange,
  onDoneChange,
}: ProductEnquiryFormProps) {
  const uid = useId()
  const fid = (name: string) => `pe-${name}-${uid}`
  const errorId = `pe-error-${uid}`
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState({ name: '', phone: '', email: '', city: '', consent: false })
  const [error, setError] = useState<string | null>(null)
  const [errorField, setErrorField] = useState<FieldName | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ reference: string } | null>(null)
  const startedAt = useRef<number>(0)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [formKey])

  useEffect(() => {
    onSubmittingChange?.(submitting)
  }, [submitting, onSubmittingChange])

  useEffect(() => {
    onDoneChange?.(Boolean(result))
  }, [result, onDoneChange])

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    setError(null)
    setErrorField(null)
  }

  const fail = (field: FieldName, message: string) => {
    setError(message)
    setErrorField(field)
    return message
  }

  const validate = () => {
    if (values.name.trim().length < 2) return fail('name', 'Please enter your name or business name')
    const digits = values.phone.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 13) return fail('phone', 'Please enter a valid phone or WhatsApp number')
    const email = values.email.trim()
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('email', 'Please enter a valid email address')
    if (!values.consent) return fail('consent', 'Please accept the privacy consent to continue')
    return undefined
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    const err = validate()
    if (err) return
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
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim() || undefined,
          city: values.city.trim() || undefined,
          message: interestLabel ? `Cut-list / quote request: ${interestLabel}` : undefined,
          source: 'product_enquiry',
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
      trackLead({ reference: data.reference, interest: interestLabel })
      setResult({ reference: data.reference || 'GW' })
    } catch {
      setError('Network error. Please check your connection and try again, or call us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setResult(null)
    setError(null)
    setErrorField(null)
    setValues({ name: '', phone: '', email: '', city: '', consent: false })
    setFormKey((k) => k + 1)
    window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), 30)
  }

  const invalid = (field: FieldName) => (errorField === field ? true : undefined)
  const describedBy = (field: FieldName) => (errorField === field ? errorId : undefined)

  if (result) {
    const firstName = values.name.trim().split(/\s+/)[0] || 'there'
    return (
      <EnquirySuccess
        firstName={firstName}
        reference={result.reference}
        interestLabel={interestLabel}
        slaMinutes={slaMinutes}
        whatsappNumber={whatsappNumber}
        phone={phone}
        phoneE164={phoneE164}
        onReset={reset}
        resetLabel="Request another quote"
      />
    )
  }

  return (
    <form key={formKey} onSubmit={submit} noValidate aria-label={title} aria-busy={submitting}>
      {/* honeypot */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={fid('website')}>Website</label>
        <input id={fid('website')} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-3 min-[576px]:gap-[15px] min-[1200px]:gap-[10px] min-[1551px]:gap-[15px]">
        <div>
          <label htmlFor={fid('name')} className="sr-only">
            Name or business name
          </label>
          <input
            ref={firstFieldRef}
            id={fid('name')}
            name="name"
            autoComplete="name"
            className={DL_FIELD_CLASS}
            placeholder="Name / Studio Name"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            required
            aria-required="true"
            aria-invalid={invalid('name')}
            aria-describedby={describedBy('name')}
          />
        </div>
        <div>
          <label htmlFor={fid('phone')} className="sr-only">
            Phone or WhatsApp number
          </label>
          <input
            id={fid('phone')}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={DL_FIELD_CLASS}
            placeholder="Phone / WhatsApp Number"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
            required
            aria-required="true"
            aria-invalid={invalid('phone')}
            aria-describedby={describedBy('phone')}
          />
        </div>
        <div>
          <label htmlFor={fid('email')} className="sr-only">
            Email address (optional)
          </label>
          <input
            id={fid('email')}
            name="email"
            type="email"
            autoComplete="email"
            className={DL_FIELD_CLASS}
            placeholder="Email Address (optional)"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={invalid('email')}
            aria-describedby={describedBy('email')}
          />
        </div>
        <div>
          <label htmlFor={fid('city')} className="sr-only">
            City or town
          </label>
          <input
            id={fid('city')}
            name="city"
            autoComplete="address-level2"
            className={DL_FIELD_CLASS}
            placeholder="City / Town"
            value={values.city}
            onChange={(e) => set('city', e.target.value)}
            aria-invalid={invalid('city')}
            aria-describedby={describedBy('city')}
          />
        </div>
      </div>

      {turnstileSiteKey ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile mt-4" data-sitekey={turnstileSiteKey} data-size="flexible" />
        </>
      ) : null}

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[12px] leading-[18px] text-[#4a4038]">
        <input
          type="checkbox"
          name="consent"
          checked={values.consent}
          onChange={(e) => set('consent', e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[#5a3522]"
          required
          aria-required="true"
          aria-invalid={invalid('consent')}
          aria-describedby={describedBy('consent')}
        />
        <span>
          I agree to be contacted by Gracewood Industry about this quote request by call, WhatsApp or email, and I accept the{' '}
          <LocalizedLink href="/privacy-policy" className="text-[#5a3522] underline underline-offset-2" target="_blank" rel="noopener noreferrer">
            privacy policy
          </LocalizedLink>
          . *
        </span>
      </label>

      {error ? (
        <p id={errorId} className={cn(DL_ERROR_CLASS, 'mt-3')} role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={submitting} className={DL_MODAL_SUBMIT_CLASS}>
        {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        <span>{submitting ? 'Sending…' : submitLabel}</span>
      </button>
    </form>
  )
}
