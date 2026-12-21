'use client'

import { CheckCircle2, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/format'

const inputCls =
  'h-[50px] w-full rounded-[5px] border border-[#6e665c] bg-white px-5 text-[15px] text-[#263948] placeholder:text-[#6e665c] transition-colors focus:border-[#1f3d30] focus:outline-none focus:ring-2 focus:ring-[#1f3d30]/15'
const labelCls = 'mb-1 block text-[13px] font-medium leading-5 text-[#4a4038]'

export function ApplyForm({ jobId, jobTitle }: { jobId: number; jobTitle: string }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const startedAt = useRef(0)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)
  const [consent, setConsent] = useState(false)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  useEffect(() => {
    if (!done) return
    const raf = requestAnimationFrame(() => successHeadingRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(raf)
  }, [done])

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
      <div className="rounded-[10px] bg-white p-6 text-center shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[768px]:p-8" role="status" aria-live="polite">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#efe6d8]">
          <CheckCircle2 className="size-8 text-[#1f3d30]" aria-hidden="true" />
        </span>
        <h3 ref={successHeadingRef} tabIndex={-1} className="mt-4 text-[22px] font-medium leading-7 text-black focus:outline-none">Application received</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] leading-6 text-[#4a4038]">
          Thank you for applying for <strong className="text-black">{jobTitle}</strong>. Our team will review your application and contact
          shortlisted candidates within 7 working days.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={submit}
      className="relative rounded-[10px] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[768px]:p-8"
      noValidate
    >
      <div className="border-b border-[#ccc] pb-[18px]">
        <h3 className="text-[19px] font-medium uppercase leading-[30px] text-black min-[576px]:text-[20px]">Apply for this role</h3>
        <p className="mt-1 text-[13px] leading-5 text-[#6e665c]">Fields marked * are required. PDF or Word documents up to 5 MB.</p>
      </div>
      <input type="hidden" name="jobId" value={jobId} />
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="app-website">Website</label>
        <input id="app-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-5 space-y-3">
        <label className="block">
          <span className={labelCls}>Full name *</span>
          <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={inputCls} placeholder="Your Name" />
        </label>
        <label className="block">
          <span className={labelCls}>Mobile number *</span>
          <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="Contact Number" />
        </label>
        <label className="block">
          <span className={labelCls}>Email</span>
          <input name="email" type="email" autoComplete="email" className={inputCls} placeholder="Email" />
        </label>
        <label className="block">
          <span className={labelCls}>Current city</span>
          <input name="city" autoComplete="address-level2" className={inputCls} placeholder="e.g. Nagercoil" />
        </label>
        <label className="block">
          <span className={labelCls}>Portfolio / LinkedIn link</span>
          <input name="portfolioUrl" type="url" className={inputCls} placeholder="https://…" />
        </label>
        <label className="block">
          <span className={labelCls}>Resume / CV *</span>
          <input
            name="resume"
            type="file"
            required
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="block w-full rounded-[5px] border border-[#6e665c] bg-white px-4 py-3 text-[13px] text-[#4a4038] file:mr-3 file:cursor-pointer file:rounded-[5px] file:border-0 file:bg-[#1f3d30] file:px-3.5 file:py-1.5 file:text-[12px] file:font-medium file:text-white"
          />
        </label>
        <label className="block">
          <span className={labelCls}>Why are you a good fit?</span>
          <textarea
            name="note"
            rows={3}
            maxLength={1500}
            className={cn(inputCls, 'h-auto py-3 leading-6')}
            placeholder="A few lines about your experience and what excites you about this role"
          />
        </label>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 text-[12px] leading-relaxed text-[#4a4038]">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 rounded border-[#6e665c] accent-[#1f3d30]"
        />
        <span>I agree that Gracewood Industry may store and process my application and CV for recruitment purposes.</span>
      </label>

      {error ? (
        <p className="mt-4 rounded-[5px] bg-error/10 px-3.5 py-2.5 text-[13px] font-medium text-error" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="btn-sweep mt-5 flex h-[45px] w-full items-center justify-center gap-2 rounded-lg border border-[#1f3d30] bg-[#1f3d30] text-[15px] font-medium text-white disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {submitting ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  )
}
