'use client'

import { Loader2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { cn } from '@/lib/format'
import { SITE_FALLBACK } from '@/lib/site'
import { EnquiryDialog } from './EnquiryDialog'
import { EnquirySuccess } from './EnquirySuccess'
import {
  DEFAULT_ENQUIRY_SUBTITLE,
  DL_ERROR_CLASS,
  DL_FIELD_CLASS,
  DL_MODAL_SUBMIT_CLASS,
} from './formTokens'
import type { EnquiryContact } from './shared'
import { LocalizedLink } from '@/components/i18n/LocalizedLink'

const INITIAL_VALUES = { name: '', phone: '', email: '', city: '', consent: false }

type Values = typeof INITIAL_VALUES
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

export type EnquiryModalProps = {
  onClose: () => void
  title: string
  interestLabel?: string
  source?: 'contact' | 'other'
  contact?: EnquiryContact
  snapshot?: Record<string, unknown>
  submitLabel?: string
  subtitle?: string
  /** Kept for parity with the old /factory modal props. */
  modalSubtitle?: string
  /** Require project location/city (default false, unified across all enquiry modals). */
  requireCity?: boolean
}

export function EnquiryModal({
  onClose,
  title,
  interestLabel,
  source = 'contact',
  contact,
  snapshot,
  submitLabel = 'Send enquiry',
  subtitle,
  modalSubtitle,
  requireCity = false,
}: EnquiryModalProps) {
  const uid = useId()
  const errorId = `enquiry-error-${uid}`
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const startedAt = useRef(0)

  const [values, setValues] = useState<Values>(INITIAL_VALUES)
  const [error, setError] = useState<string | null>(null)
  const [errorField, setErrorField] = useState<FieldName | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ reference: string } | null>(null)

  const phone = contact?.phone || SITE_FALLBACK.phoneDisplay
  const phoneE164 = contact?.phoneE164 || SITE_FALLBACK.phoneE164
  const whatsappNumber = contact?.whatsappNumber || SITE_FALLBACK.whatsappNumber
  const slaMinutes = contact?.slaMinutes ?? 5
  const copy = subtitle ?? modalSubtitle ?? DEFAULT_ENQUIRY_SUBTITLE

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    setError(null)
    setErrorField(null)
  }

  const fail = (field: FieldName, message: string) => {
    setError(message)
    setErrorField(field)
  }

  const reset = () => {
    setValues(INITIAL_VALUES)
    setError(null)
    setErrorField(null)
    setResult(null)
    startedAt.current = Date.now()
    window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), 30)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const name = values.name.trim()
    const phoneValue = values.phone.trim()
    const email = values.email.trim()
    const city = values.city.trim()

    if (name.length < 2) {
      fail('name', 'Please enter your name')
      return
    }
    const digits = phoneValue.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 13) {
      fail('phone', 'Please enter a valid contact number')
      return
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      fail('email', 'Please enter a valid email address')
      return
    }
    if (requireCity && city.length < 2) {
      fail('city', 'Please enter your job location or city')
      return
    }
    if (!values.consent) {
      fail('consent', 'Please accept the privacy consent to continue')
      return
    }

    setSubmitting(true)
    setError(null)
    setErrorField(null)
    try {
      const attr = readAttribution()
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: phoneValue,
          email: email || undefined,
          city: city || undefined,
          source,
          interestLabel: interestLabel || title,
          estimateSnapshot: snapshot,
          pageUrl: window.location.href,
          referrer: document.referrer || undefined,
          ...attr,
          consent: values.consent,
          website: honeypotRef.current?.value || '',
          formStartedAt: startedAt.current || undefined,
        }),
      })
      const data = (await res.json()) as { ok?: boolean; reference?: string; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Something went wrong. Please try again or call us.')
        return
      }
      trackLead(source, { reference: data.reference, interest: interestLabel || title })
      setResult({ reference: data.reference || 'GW' })
    } catch {
      setError('Network error. Please check your connection and try again, or call us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  const firstName = values.name.trim().split(/\s+/)[0] || 'there'
  const invalid = (field: FieldName) => (errorField === field ? true : undefined)
  const describedBy = (field: FieldName) => (errorField === field ? errorId : undefined)

  return (
    <EnquiryDialog
      title={title}
      subtitle={result ? undefined : copy}
      busy={submitting}
      onClose={onClose}
      initialFocusRef={firstFieldRef}
    >
      {result ? (
        <EnquirySuccess
          firstName={firstName}
          reference={result.reference}
          interestLabel={interestLabel || title}
          slaMinutes={slaMinutes}
          whatsappNumber={whatsappNumber}
          phone={phone}
          phoneE164={phoneE164}
          onReset={reset}
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate aria-busy={submitting} aria-label={title}>
          {/* Honeypot */}
          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor={`website-${uid}`}>Website</label>
            <input ref={honeypotRef} id={`website-${uid}`} name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex flex-col gap-3 min-[576px]:gap-[15px] min-[1200px]:gap-[10px] min-[1551px]:gap-[15px]">
            <label htmlFor={`enquiry-name-${uid}`} className="sr-only">
              Name
            </label>
            <input
              ref={firstFieldRef}
              id={`enquiry-name-${uid}`}
              name="name"
              autoComplete="name"
              className={DL_FIELD_CLASS}
              placeholder="Name"
              value={values.name}
              onChange={(e) => set('name', e.target.value)}
              required
              aria-invalid={invalid('name')}
              aria-describedby={describedBy('name')}
            />
            <label htmlFor={`enquiry-phone-${uid}`} className="sr-only">
              Contact Number
            </label>
            <input
              id={`enquiry-phone-${uid}`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className={DL_FIELD_CLASS}
              placeholder="Contact Number"
              value={values.phone}
              onChange={(e) => set('phone', e.target.value)}
              required
              aria-invalid={invalid('phone')}
              aria-describedby={describedBy('phone')}
            />
            <label htmlFor={`enquiry-email-${uid}`} className="sr-only">
              Email Address
            </label>
            <input
              id={`enquiry-email-${uid}`}
              name="email"
              type="email"
              autoComplete="email"
              className={DL_FIELD_CLASS}
              placeholder="Email Address"
              value={values.email}
              onChange={(e) => set('email', e.target.value)}
              aria-invalid={invalid('email')}
              aria-describedby={describedBy('email')}
            />
            <label htmlFor={`enquiry-city-${uid}`} className="sr-only">
              Job Location or City
            </label>
            <input
              id={`enquiry-city-${uid}`}
              name="city"
              autoComplete="address-level2"
              className={DL_FIELD_CLASS}
              placeholder="Job Location / City"
              value={values.city}
              onChange={(e) => set('city', e.target.value)}
              required={requireCity}
              aria-invalid={invalid('city')}
              aria-describedby={describedBy('city')}
            />
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[12px] leading-[18px] text-[#4a4038]">
            <input
              type="checkbox"
              name="consent"
              checked={values.consent}
              onChange={(e) => set('consent', e.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-[#5a3522]"
              required
              aria-invalid={invalid('consent')}
              aria-describedby={describedBy('consent')}
            />
            <span>
              I agree to be contacted by Gracewood Industry about my enquiry by call, WhatsApp or email, and I accept the{' '}
              <LocalizedLink href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[#5a3522] underline underline-offset-2">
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
            {submitting ? 'Sending…' : submitLabel}
          </button>
        </form>
      )}
    </EnquiryDialog>
  )
}
