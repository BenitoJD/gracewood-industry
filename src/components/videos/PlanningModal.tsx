'use client'

import { CheckCircle2, Loader2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/format'

const FIELD_CLASS =
  'h-[50px] w-full rounded-[5px] border border-[#6e665c] bg-white px-[20px] text-[15px] text-[#241c16] placeholder:text-[#6e665c] focus:border-[#1f3d30] focus:outline-none focus:ring-2 focus:ring-[#1f3d30]/15 max-[467px]:text-[13px]'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'

type Values = {
  name: string
  contact1: string
  contact2: string
  email: string
  location: string
  consent: boolean
}

const EMPTY_VALUES: Values = {
  name: '',
  contact1: '',
  contact2: '',
  email: '',
  location: '',
  consent: false,
}

function digits(value: string) {
  return value.replace(/\D/g, '')
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
}

/**
 * D'LIFE-style five-field planning modal opened from the /videos purple CTA.
 * Accessible dialog: Esc/backdrop close, body scroll lock, focus trap and focus restore.
 */
export function PlanningModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const uid = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const startedAt = useRef<number>(0)
  const [values, setValues] = useState<Values>(EMPTY_VALUES)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ reference: string } | null>(null)

  const fid = (name: string) => `planning-${name}-${uid}`
  const errorId = `planning-error-${uid}`

  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement as HTMLElement | null
    startedAt.current = Date.now()

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const raf = window.requestAnimationFrame(() => closeRef.current?.focus())

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const root = panelRef.current
      if (!root) return
      const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      )
      if (!focusables.length) {
        e.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const current = document.activeElement
      if (e.shiftKey) {
        if (current === first || !root.contains(current)) {
          e.preventDefault()
          last.focus()
        }
      } else if (current === last || !root.contains(current)) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      restoreRef.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    setError(null)
  }

  const validate = (): string | null => {
    if (values.name.trim().length < 2) return 'Please enter your name'
    const phone1 = digits(values.contact1)
    if (phone1.length < 10 || phone1.length > 13) return 'Please enter a valid Contact Number 1'
    if (values.contact2.trim()) {
      const phone2 = digits(values.contact2)
      if (phone2.length < 10 || phone2.length > 13) return 'Please enter a valid Contact Number 2 or leave it blank'
    }
    if (!isValidEmail(values.email.trim())) return 'Please enter a valid email address'
    if (values.location.trim().length < 2) return 'Please enter your job location or city'
    if (!values.consent) return 'Please accept the privacy consent to continue'
    return null
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    const validation = validate()
    if (validation) {
      setError(validation)
      return
    }
    const form = e.currentTarget
    const fd = new FormData(form)
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: values.contact1.trim(),
          email: values.email.trim(),
          city: values.location.trim(),
          message: [
            values.contact2.trim() ? `Contact Number 2: ${values.contact2.trim()}` : null,
            'Cut-list enquiry from the factory videos.',
          ]
            .filter(Boolean)
            .join(' '),
          source: 'other',
          interestLabel: 'Job-work enquiry (factory videos)',
          pageUrl: window.location.href,
          referrer: document.referrer || undefined,
          consent: values.consent,
          website: (fd.get('website') as string) || '',
          formStartedAt: startedAt.current,
        }),
      })
      const data = (await res.json()) as { ok?: boolean; reference?: string; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Something went wrong. Please try again or call us.')
        return
      }
      setResult({ reference: data.reference || 'GW' })
    } catch {
      setError('Network error. Please check your connection and try again, or call us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-center justify-center overflow-y-auto bg-[rgba(54,54,54,0.8)] p-2"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`planning-title-${uid}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        className="relative my-auto w-[calc(100vw-16px)] max-w-[450px] rounded-[10px] bg-white text-[#241c16]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close enquiry form"
          className="absolute right-[14px] top-[16px] z-10 grid size-8 place-items-center rounded-full text-[#241c16] transition-colors hover:bg-[#f3ede3] hover:text-[#1f3d30] min-[576px]:right-[20px] min-[576px]:top-[20px]"
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        <div className="border-b border-[#ccc] px-[25px] pb-[20px] pt-[25px] min-[576px]:mx-[40px] min-[576px]:px-0 min-[576px]:pb-[18px] min-[576px]:pt-[24px]">
          <h2
            id={`planning-title-${uid}`}
            className="pr-8 text-[19px] font-medium leading-[28.5px] text-[#241c16] min-[576px]:text-[20px] min-[576px]:leading-[30px]"
          >
            Send a Cut List or Discuss a Job
          </h2>
        </div>

        <div className="px-[25px] pb-[40px] pt-[25px] min-[576px]:px-[40px]">
          {result ? (
            <div className="py-4 text-center" role="status" aria-live="polite">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#efe6d8]">
                <CheckCircle2 className="size-7 text-[#1f3d30]" aria-hidden="true" />
              </span>
              <p className="mt-4 text-[18px] font-medium text-[#241c16]">Thank you, {values.name.trim().split(' ')[0] || 'there'}!</p>
              <p className="mt-2 text-[15px] leading-[22px] text-[#4a4038]">
                Your cut-list enquiry is in. Reference <strong className="text-[#241c16]">{result.reference}</strong>. Our
                job-work team will get back to you soon.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-[44px] items-center justify-center rounded-[5px] bg-[#1f3d30] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#3b6350] min-[468px]:h-[45px] min-[468px]:rounded-[8px] min-[468px]:text-[15px]"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <p className="text-justify text-[15px] leading-[22px] text-[#241c16] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
                Share your cut list or job details below and our job-work team will get back to you as soon as possible.
              </p>

              <form onSubmit={submit} noValidate aria-busy={submitting} className="mt-[20px]">
                {/* Honeypot */}
                <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                  <label htmlFor={fid('website')}>Website</label>
                  <input id={fid('website')} name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="flex flex-col gap-[10px]">
                  <div>
                    <label htmlFor={fid('name')} className="sr-only">
                      Name
                    </label>
                    <input
                      id={fid('name')}
                      name="name"
                      autoComplete="name"
                      className={FIELD_CLASS}
                      placeholder="Name"
                      value={values.name}
                      onChange={(e) => set('name', e.target.value)}
                      required
                      aria-invalid={error === 'Please enter your name' ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                    />
                  </div>
                  <div>
                    <label htmlFor={fid('contact1')} className="sr-only">
                      Contact Number 1
                    </label>
                    <input
                      id={fid('contact1')}
                      name="contact1"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className={FIELD_CLASS}
                      placeholder="Contact Number 1"
                      value={values.contact1}
                      onChange={(e) => set('contact1', e.target.value)}
                      required
                      aria-invalid={error?.includes('Contact Number 1') ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                    />
                  </div>
                  <div>
                    <label htmlFor={fid('contact2')} className="sr-only">
                      Contact Number 2 (optional)
                    </label>
                    <input
                      id={fid('contact2')}
                      name="contact2"
                      type="tel"
                      inputMode="tel"
                      autoComplete="off"
                      className={FIELD_CLASS}
                      placeholder="Contact Number 2 (optional)"
                      value={values.contact2}
                      onChange={(e) => set('contact2', e.target.value)}
                      aria-invalid={error?.includes('Contact Number 2') ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                    />
                  </div>
                  <div>
                    <label htmlFor={fid('email')} className="sr-only">
                      Email
                    </label>
                    <input
                      id={fid('email')}
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      className={FIELD_CLASS}
                      placeholder="Email"
                      value={values.email}
                      onChange={(e) => set('email', e.target.value)}
                      required
                      aria-invalid={error?.includes('email') ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                    />
                  </div>
                  <div>
                    <label htmlFor={fid('location')} className="sr-only">
                      Job Location or City
                    </label>
                    <input
                      id={fid('location')}
                      name="location"
                      autoComplete="address-level2"
                      className={FIELD_CLASS}
                      placeholder="Job Location / City"
                      value={values.location}
                      onChange={(e) => set('location', e.target.value)}
                      required
                      aria-invalid={error?.includes('job location') ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                    />
                  </div>
                </div>

                <label className="mt-[14px] flex cursor-pointer items-start gap-2.5 text-[12px] leading-[18px] text-[#241c16] min-[576px]:text-[13px] min-[576px]:leading-[20px]">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={values.consent}
                    onChange={(e) => set('consent', e.target.checked)}
                    className="mt-0.5 size-4 shrink-0 rounded border-[#6e665c] accent-[#1f3d30]"
                    aria-invalid={error === 'Please accept the privacy consent to continue' ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                  />
                  <span>
                    I agree to be contacted by Gracewood Industry about my enquiry by call, WhatsApp or email, and I
                    accept the{' '}
                    <a
                      href="/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1f3d30] transition-colors hover:text-[#d9a441]"
                    >
                      privacy policy
                    </a>
                    . *
                  </span>
                </label>

                {error ? (
                  <p id={errorId} className="mt-3 text-[13px] leading-[18px] text-[#dc3545]" role="alert">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    'mt-4 inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[5px] border border-[#1f3d30] bg-[#1f3d30] px-4 text-[12px] font-medium text-white transition-colors hover:bg-[#3b6350] disabled:opacity-60 min-[468px]:h-[45px] min-[468px]:rounded-[8px] min-[468px]:text-[15px]',
                  )}
                >
                  {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {submitting ? 'Sending…' : 'Submit'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
