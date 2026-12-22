'use client'

import { CheckCircle2, ChevronDown, Loader2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type JobOption = { id: number; title: string }

const inputCls =
  'h-[50px] w-full rounded-[5px] border border-[#6e665c] bg-white px-5 text-[15px] text-[#263948] placeholder:text-[#6e665c] focus:border-[#5a3522] focus:outline-none focus:ring-2 focus:ring-[#5a3522]/15'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * D'LIFE-style careers apply modal ("CONTACT TO DISCUSS"):
 * 450px white panel on a rgba(54,54,54,.8) backdrop, 50px single-column fields,
 * prefilled job selector, PDF biodata upload and contact footer.
 */
export function JobApplyModal({
  open,
  onClose,
  jobs,
  initialJobId,
  contact,
}: {
  open: boolean
  onClose: () => void
  jobs: JobOption[]
  initialJobId?: number
  contact: { email: string; phone: string; phoneE164: string }
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  // Honeypot time-trap measures from when the careers list mounts, so fast humans are not blocked.
  const startedAt = useRef<number | null>(null)

  useEffect(() => {
    if (startedAt.current === null) startedAt.current = Date.now()
  }, [])

  const onCloseRef = useRef(onClose)
  const submittingRef = useRef(submitting)
  useEffect(() => {
    onCloseRef.current = onClose
    submittingRef.current = submitting
  }, [onClose, submitting])

  // Keep keyboard/screen-reader focus inside the dialog after the form unmounts on success.
  useEffect(() => {
    if (!done) return
    const raf = requestAnimationFrame(() => successHeadingRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(raf)
  }, [done])

  const close = useCallback(() => {
    if (submittingRef.current) return
    setSubmitting(false)
    setError(null)
    setDone(false)
    onCloseRef.current()
  }, [])
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  }, [close])

  // Scroll lock, focus management, focus trap and Escape handling while open.
  useEffect(() => {
    if (!open || typeof document === 'undefined') return
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const panel = panelRef.current
    const focusFirst = () => {
      if (!panel) return
      const first =
        panel.querySelector<HTMLElement>('input:not([type="hidden"]):not([type="file"]):not([tabindex="-1"])') ??
        panel.querySelector<HTMLElement>('select, button')
      const target = first ?? panel
      target.focus({ preventScroll: true })
    }
    const raf = requestAnimationFrame(focusFirst)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (!submittingRef.current) closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !panel) return
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      )
      if (!nodes.length) {
        e.preventDefault()
        panel.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement
      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      const prev = previousFocus.current
      if (prev && document.contains(prev)) {
        requestAnimationFrame(() => prev.focus({ preventScroll: true }))
      }
    }
  }, [open])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const resume = fd.get('resume')
    if (!(resume instanceof File) || !resume.size) {
      setError('Please attach your CV or biodata (PDF).')
      return
    }
    if (resume.size > 5 * 1024 * 1024) {
      setError('Your CV or biodata must be 5 MB or smaller.')
      return
    }
    if (resume.type && resume.type !== 'application/pdf' && !resume.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF document.')
      return
    }
    fd.set('formStartedAt', String(startedAt.current ?? 0))
    fd.set('consent', 'on')
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/applications', { method: 'POST', body: fd })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || `Could not submit your application. Please try again or email your CV to ${contact.email}.`)
        return
      }
      setDone(true)
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!open || typeof document === 'undefined') return null

  const selectedJobId = String(initialJobId ?? jobs[0]?.id ?? '')
  const selectedJob = jobs.find((j) => j.id === Number(selectedJobId))

  return createPortal(
    <div
      className="fixed inset-0 z-[1050] flex min-h-full items-center justify-center overflow-y-auto bg-[rgba(54,54,54,0.8)] p-2 min-[576px]:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-modal-title"
        tabIndex={-1}
        className="relative my-auto w-full max-w-[450px] overflow-hidden rounded-[10px] bg-white shadow-none min-[576px]:max-w-[500px] min-[1200px]:max-w-[450px] min-[1551px]:max-w-[600px]"
      >
        <div className="mx-[25px] flex items-center justify-between gap-4 border-b border-[#ccc] pb-5 pt-[25px] min-[576px]:mx-[35px] min-[576px]:pb-[25px] min-[576px]:pt-[35px] min-[992px]:mx-[65px] min-[992px]:pb-[30px] min-[992px]:pt-[45px] min-[1200px]:mx-10 min-[1200px]:pb-[18px] min-[1200px]:pt-6 min-[1551px]:mx-[65px] min-[1551px]:pb-[30px] min-[1551px]:pt-[45px]">
          <h2 id="job-modal-title" className="text-[19px] font-medium uppercase leading-[30px] text-black min-[576px]:text-[22px] min-[992px]:text-[24px] min-[1200px]:text-[20px] min-[1551px]:text-[24px]">
            Contact to discuss
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="shrink-0 text-black transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a3522]"
          >
            <X
              className="size-[18px] min-[576px]:size-[22px] min-[992px]:size-[27px] min-[1200px]:size-5 min-[1551px]:size-[27px]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="px-[25px] pb-10 pt-[25px] min-[576px]:px-[35px] min-[576px]:pb-[65px] min-[576px]:pt-[30px] min-[992px]:px-[65px] min-[992px]:pb-[85px] min-[992px]:pt-[35px] min-[1200px]:px-10 min-[1200px]:pb-10 min-[1200px]:pt-[25px] min-[1551px]:px-[65px] min-[1551px]:pb-[85px] min-[1551px]:pt-[35px]">
          {done ? (
            <div className="py-6 text-center" role="status" aria-live="polite">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#efe6d8]">
                <CheckCircle2 className="size-8 text-[#5a3522]" aria-hidden="true" />
              </span>
              <h3 ref={successHeadingRef} tabIndex={-1} className="mt-4 text-[22px] font-medium leading-7 text-black focus:outline-none">
                Application received
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-[15px] leading-6 text-[#4a4038]">
                Thank you for applying for <strong className="text-black">{selectedJob?.title || 'this role'}</strong>. Our team will review your
                application and contact shortlisted candidates within 7 working days.
              </p>
              <button
                type="button"
                onClick={close}
                className="btn-sweep mt-6 flex h-[45px] w-full items-center justify-center rounded-lg border border-[#5a3522] bg-[#5a3522] text-[15px] font-medium text-white"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3 min-[576px]:space-y-[15px] min-[1200px]:space-y-2.5 min-[1551px]:space-y-[15px]">
              <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="job-modal-website">Website</label>
                <input id="job-modal-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div>
                <label htmlFor="job-modal-name" className="sr-only">
                  Your Name
                </label>
                <input
                  id="job-modal-name"
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your Name"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="job-modal-phone" className="sr-only">
                  Contact Number
                </label>
                <div className="flex h-[50px] w-full overflow-hidden rounded-[5px] border border-[#6e665c] bg-white focus-within:border-[#5a3522] focus-within:ring-2 focus-within:ring-[#5a3522]/15">
                  <span className="flex shrink-0 items-center border-r border-[#e4d9cb] px-4 text-[15px] text-[#263948]" aria-hidden="true">
                    +91
                  </span>
                  <input
                    id="job-modal-phone"
                    name="phone"
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="Contact Number"
                    className="h-full min-w-0 flex-1 bg-white px-4 text-[15px] text-[#263948] placeholder:text-[#6e665c] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="job-modal-email" className="sr-only">
                  Email
                </label>
                <input
                  id="job-modal-email"
                  name="email"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="Email"
                  className={inputCls}
                />
              </div>

              <div className="relative">
                <label htmlFor="job-modal-job" className="sr-only">
                  Job title
                </label>
                <select
                  id="job-modal-job"
                  name="jobId"
                  defaultValue={selectedJobId}
                  className="h-[50px] w-full appearance-none rounded-[5px] border border-[#6e665c] bg-white px-5 pr-11 text-[15px] text-[#263948] focus:border-[#5a3522] focus:outline-none focus:ring-2 focus:ring-[#5a3522]/15"
                >
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#4a4038]"
                  aria-hidden="true"
                />
              </div>

              <div className="flex min-h-[43px] flex-wrap items-center justify-between gap-x-2 gap-y-1 min-[576px]:min-h-[42px] min-[1200px]:min-h-[35px] min-[1551px]:min-h-[42px]">
                <label
                  htmlFor="job-modal-resume"
                  className="text-[14px] leading-5 text-black min-[576px]:text-[15px] min-[1200px]:text-[13px] min-[1551px]:text-[15px]"
                >
                  Attach a biodata with photo (PDF)
                </label>
                <input
                  id="job-modal-resume"
                  name="resume"
                  type="file"
                  required
                  accept=".pdf,application/pdf"
                  className="w-[170px] max-w-full text-[13px] text-[#6e665c] file:mr-2 file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:text-[13px] file:text-[#4a4038] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a3522] min-[992px]:text-[15px] min-[1200px]:text-[13px] min-[1551px]:w-[240px] min-[1551px]:text-[15px]"
                />
              </div>
              <p className="text-[11px] leading-4 text-[#6e665c]">PDF, up to 5 MB. By submitting, you consent to Gracewood Industry storing your application and CV for recruitment.</p>

              {error ? (
                <p className="rounded-[5px] bg-error/10 px-3.5 py-2.5 text-[13px] font-medium text-error" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="btn-sweep mt-5 flex h-[45px] w-full items-center justify-center gap-2 rounded-lg border border-[#5a3522] bg-[#5a3522] text-[15px] font-medium text-white disabled:cursor-wait disabled:opacity-70 min-[576px]:mt-7 min-[992px]:mt-[35px] min-[1200px]:mt-3 min-[1551px]:mt-[35px]"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {submitting ? 'Submitting…' : 'Submit'}
              </button>

              <div className="mt-[25px] text-center text-[14px] leading-[normal] text-black min-[576px]:mt-8 min-[576px]:text-[15px] min-[992px]:mt-10 min-[1200px]:mt-[15px] min-[1551px]:mt-10">
                <p className="mb-[6px] min-[576px]:mb-2 min-[992px]:mb-2.5 min-[1200px]:mb-1">If you have any further questions, please contact us.</p>
                <div className="flex flex-col items-center justify-center gap-x-4 gap-y-1 min-[992px]:flex-row min-[992px]:flex-wrap">
                  <span>
                    <span className="text-[#5a3522]">Email:</span>{' '}
                    <a href={`mailto:${contact.email}`} className="break-all font-bold text-black">
                      {contact.email}
                    </a>
                  </span>
                  <span className="whitespace-nowrap">
                    <span className="text-[#5a3522]">Tel:</span>{' '}
                    <a href={`tel:${contact.phoneE164}`} className="font-bold text-black">
                      {contact.phone}
                    </a>
                  </span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
