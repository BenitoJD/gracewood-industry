'use client'

import { ArrowLeft, ArrowUpRight, Check, MessageCircle, RotateCcw } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LeadForm } from '@/components/forms/LeadForm'
import { Button } from '@/components/ui/Button'
import { waLink } from '@/lib/format'
import { QUIZ_QUESTIONS, STYLE_INFO, scoreQuiz, type StyleName } from '@/lib/quiz'
import { fetchVisitorState, trackEvent } from '@/lib/track-client'

type QuizProject = {
  title: string
  slug: string
  style?: string | null
  city?: string | null
  bhk?: string | null
}

type Props = {
  projects: QuizProject[]
  whatsappNumber: string
  phone: string
  phoneE164: string
  slaMinutes?: number
  turnstileSiteKey?: string
}

export function StyleQuiz({ projects, whatsappNumber, phone, phoneE164, slaMinutes = 5, turnstileSiteKey }: Props) {
  const [answers, setAnswers] = useState<number[]>([])
  const [showForm, setShowForm] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const lastSavedRef = useRef('[]')
  const current = answers.length
  const done = current >= QUIZ_QUESTIONS.length

  // Restore a silently saved finish-finder draft (returning visitors continue or see their result).
  useEffect(() => {
    let cancelled = false
    fetchVisitorState()
      .then((state) => {
        if (cancelled) return
        const saved = state?.quizDraft?.answers
        if (!Array.isArray(saved) || !saved.length) return
        const valid: number[] = []
        for (let i = 0; i < saved.length && i < QUIZ_QUESTIONS.length; i += 1) {
          const value = saved[i]
          if (
            typeof value !== 'number' ||
            !Number.isInteger(value) ||
            value < 0 ||
            value >= QUIZ_QUESTIONS[i].options.length
          ) {
            break
          }
          valid.push(value)
        }
        if (valid.length) {
          lastSavedRef.current = JSON.stringify(valid)
          setAnswers((prev) => (prev.length ? prev : valid))
        }
      })
      .finally(() => {
        if (!cancelled) setHydrated(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Silently save every answer, back-step and restart — no prompt, no form required.
  useEffect(() => {
    if (!hydrated) return
    const serialized = JSON.stringify(answers)
    if (serialized === lastSavedRef.current) return
    lastSavedRef.current = serialized
    trackEvent('quiz_progress', { answers })
  }, [answers, hydrated])

  const result = useMemo(() => (done ? scoreQuiz(answers) : null), [done, answers])
  const style = result ? STYLE_INFO[result.style as StyleName] : null

  const matching = useMemo(() => {
    if (!style) return []
    const exact = projects.filter((p) => p.style === style.name)
    const others = projects.filter((p) => p.style !== style.name)
    return [...exact, ...others].slice(0, 3)
  }, [style, projects])

  const pick = (optionIdx: number, styleName: StyleName) => {
    const nextAnswers = [...answers, optionIdx]
    setAnswers(nextAnswers)
    const w = window as unknown as { gtag?: (...args: unknown[]) => void }
    w.gtag?.('event', 'quiz_answer', { question: current + 1 })
    if (nextAnswers.length === QUIZ_QUESTIONS.length) {
      w.gtag?.('event', 'quiz_complete', { style: styleName })
    }
  }

  const back = () => setAnswers((a) => a.slice(0, -1))
  const restart = () => {
    setAnswers([])
    setShowForm(false)
  }

  if (!done && !style) {
    const q = QUIZ_QUESTIONS[current]
    return (
      <div className="rounded-card border border-line bg-card p-6 shadow-soft md:p-10">
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
            <span>
              Question {current + 1} of {QUIZ_QUESTIONS.length}
            </span>
            <span>{Math.round((current / QUIZ_QUESTIONS.length) * 100)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full bg-evergreen transition-all duration-500" style={{ width: `${(current / QUIZ_QUESTIONS.length) * 100}%` }} />
          </div>
        </div>
        <h2 className="font-display text-2xl text-ink md:text-3xl">{q.question}</h2>
        {q.hint ? <p className="mt-2 text-sm text-body">{q.hint}</p> : null}
        <div className="mt-6 grid gap-3 min-[576px]:grid-cols-2">
          {q.options.map((opt, i) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => pick(i, (Object.keys(opt.scores)[0] || 'Contemporary') as StyleName)}
              className="group flex items-center gap-4 rounded-card border border-line bg-canvas/50 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-evergreen/50 hover:bg-card hover:shadow-soft"
            >
              {opt.swatch ? (
                <span className="flex size-12 shrink-0 overflow-hidden rounded-lg border border-line" aria-hidden="true">
                  <span className="h-full w-1/2" style={{ background: opt.swatch[0] }} />
                  <span className="h-full w-1/2" style={{ background: opt.swatch[1] }} />
                </span>
              ) : (
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-sand font-display text-lg text-evergreen" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
              )}
              <span className="text-[0.9375rem] font-medium leading-snug text-ink group-hover:text-evergreen">{opt.label}</span>
            </button>
          ))}
        </div>
        {current > 0 ? (
          <div className="mt-6">
            <Button variant="ghost" onClick={back}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </Button>
          </div>
        ) : null}
      </div>
    )
  }

  if (!style || !result) return null

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-card border border-evergreen/15 bg-evergreen-deep text-canvas shadow-overlay">
        <div className="grid gap-0 md:grid-cols-[1.25fr_1fr]">
          <div className="p-7 md:p-10">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/75">Your material profile</p>
            <h2 className="mt-2 font-display text-4xl text-canvas md:text-5xl">{style.name}</h2>
            <p className="mt-3 font-display text-xl text-white/75">{style.tagline}</p>
            <p className="mt-4 max-w-lg text-[0.9375rem] leading-relaxed text-canvas/75">{style.description}</p>
            <ul className="mt-6 grid gap-2 min-[576px]:grid-cols-2">
              {style.traits.map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-canvas/85">
                  <Check className="mt-0.5 size-4 shrink-0 text-white/75" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Button variant="primary" size="lg" onClick={() => setShowForm(true)}>
                Send my cut list for a quote
              </Button>
              <a
                href={waLink(whatsappNumber, `Hi Gracewood Industry, my panel finish profile is ${style.name} (${style.tagline}). I have a cut list and would like a quote for CNC job work.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[45px] items-center justify-center gap-2 rounded-[8px] bg-whatsapp px-5 text-[13px] font-medium text-white"
              >
                <MessageCircle className="size-4" aria-hidden="true" /> Share on WhatsApp
              </a>
              <button
                type="button"
                onClick={restart}
                className="inline-flex h-[45px] items-center justify-center gap-2 rounded-[8px] border border-white/25 px-5 text-[13px] font-medium text-canvas transition-colors hover:bg-canvas/10"
              >
                <RotateCcw className="size-4" aria-hidden="true" /> Retake finish finder
              </button>
            </div>
          </div>
          <div className="relative hidden min-h-[320px] md:block">
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(160deg, ${style.palette[0]} 0%, ${style.palette[1]} 55%, ${style.palette[2]} 100%)`,
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.28),transparent_55%)]" />
            <div className="absolute bottom-6 left-6 flex items-center gap-2">
              {style.palette.map((hex) => (
                <span key={hex} className="flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[0.6875rem] font-medium uppercase tracking-wider text-white backdrop-blur">
                  <span className="size-3 rounded-full border border-white/40" style={{ background: hex }} />
                  {hex}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {matching.length ? (
        <div>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              
              <h3 className="font-display text-2xl text-ink md:text-3xl">Job-work examples that match your profile</h3>
            </div>
            <Link href="/projects" className="hidden text-sm font-semibold text-evergreen link-underline min-[576px]:block">
              View all job-work projects
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {matching.map((p) => (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}`}
                className="group flex items-center justify-between gap-4 rounded-card border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/50 hover:shadow-soft"
              >
                <div>
                  <p className="text-xs font-medium text-muted">
                    {[p.bhk, p.city, p.style].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-1 font-display text-lg text-ink group-hover:text-evergreen">{p.title}</p>
                </div>
                <ArrowUpRight className="size-5 shrink-0 text-evergreen" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {showForm ? (
        <div id="quiz-lead-form">
          <LeadForm
            source="style_quiz"
            interestLabel={`Finish finder: ${style.name}`}
            snapshot={{ kind: 'style_quiz', style: style.name, scores: result.scores }}
            title={`Want panels machined for the ${style.name} profile?`}
            subtitle="Send us your cut list, sheet count and material notes: we’ll review the scope and reply with a written quote for machining your panels."
            submitLabel="Send my cut list for a quote"
            slaMinutes={slaMinutes}
            phone={phone}
            phoneE164={phoneE164}
            whatsappNumber={whatsappNumber}
            turnstileSiteKey={turnstileSiteKey}
            variant="compact"
          />
        </div>
      ) : null}
    </div>
  )
}
