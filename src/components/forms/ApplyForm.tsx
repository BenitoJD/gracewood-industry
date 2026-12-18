'use client'

import { CheckCircle2, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/format'

const inputCls =
  'h-12 w-full rounded-control border border-line bg-canvas/60 px-4 text-[0.9375rem] text-ink placeholder:text-muted/55 transition-colors focus:border-evergreen focus:bg-card focus:outline-none focus:ring-2 focus:ring-evergreen/15'

export function ApplyForm({ jobId, jobTitle }: { jobId: number; jobTitle: string }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const startedAt = useRef(0)
  const [consent, setConsent] = useState(false)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    fd.set('formStartedAt', String(startedAt.current))
    fd.set('consent', consent ? 'on' : '')
    if (!consent) {
      setError('Please allow us to store your application.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/applications', { method: 'POST', body: fd })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not submit your application. Please try again or email your CV to info.gracewoodindustry@gmail.com.')
        return
      }
      setDone(true)
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="rounded-card border border-line bg-card p-6 text-center md:p-8" role="status" aria-live="polite">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/10">
          <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-display text-2xl text-ink">Application received</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-body">
          Thank you for applying for <strong className="text-ink">{jobTitle}</strong>. Our team will review your application and contact shortlisted candidates within 7 working days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="rounded-card border border-line bg-card p-6 shadow-soft md:p-7" noValidate>
      <h3 className="font-display text-2xl text-ink">Apply for this role</h3>
      <p className="mt-1 text-sm text-body">Fields marked * are required. PDF or Word documents up to 5 MB.</p>
      <input type="hidden" name="jobId" value={jobId} />
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="app-website">Website</label>
        <input id="app-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Full name *</span>
          <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={inputCls} placeholder="Your name" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Mobile number *</span>
          <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="10-digit mobile number" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Email</span>
          <input name="email" type="email" autoComplete="email" className={inputCls} placeholder="you@example.com" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Current city</span>
          <input name="city" autoComplete="address-level2" className={inputCls} placeholder="e.g. Nagercoil" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Portfolio / LinkedIn link</span>
          <input name="portfolioUrl" type="url" className={inputCls} placeholder="https://…" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Resume / CV *</span>
          <input
            name="resume"
            type="file"
            required
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="block w-full rounded-control border border-dashed border-line bg-canvas/60 px-4 py-3 text-sm text-body file:mr-3 file:rounded-full file:border-0 file:bg-evergreen file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-canvas"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Why are you a good fit?</span>
          <textarea name="note" rows={3} maxLength={1500} className={cn(inputCls, 'h-auto py-3')} placeholder="A few lines about your experience and what excites you about this role" />
        </label>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-body">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 rounded border-line accent-evergreen" />
        <span>I agree that Gracewood Industry may store and process my application and CV for recruitment purposes.</span>
      </label>

      {error ? (
        <p className="mt-4 rounded-control bg-error/10 px-3.5 py-2.5 text-sm font-medium text-error" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" variant="brass" size="lg" disabled={submitting} className="mt-6 w-full sm:w-auto">
        {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {submitting ? 'Submitting…' : 'Submit application'}
      </Button>
    </form>
  )
}
