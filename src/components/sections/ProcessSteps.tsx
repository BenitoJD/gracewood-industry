export const PROCESS_STEPS = [
  {
    title: 'Talk to a designer',
    description: 'Share your rooms, budget and timeline. Free consultation at home, at our Nagercoil centre or over WhatsApp.',
  },
  {
    title: 'Drawings & approval',
    description: 'Detailed layouts, 3D views and a clear itemised quote. Nothing is cut until you approve.',
  },
  {
    title: 'CNC production at our factory',
    description: 'Cold press, nesting, edge banding and side boring: precise to 0.1 mm, under one roof.',
  },
  {
    title: 'Delivery & installation',
    description: 'Factory-finished modules delivered on schedule and fitted by our own assembly team.',
  },
  {
    title: 'Handover & support',
    description: 'Quality-checked handover with warranty documents, care guide and lifetime service support.',
  },
]

export function ProcessSteps({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <ol className="grid gap-7 min-[576px]:grid-cols-2 min-[576px]:gap-x-6 min-[992px]:grid-cols-5 min-[992px]:gap-4">
      {PROCESS_STEPS.map((step, i) => (
        <li key={step.title} className={i === PROCESS_STEPS.length - 1 ? 'relative min-[576px]:col-span-2 min-[992px]:col-span-1' : 'relative'}>
          <div className="flex items-center gap-3 min-[992px]:flex-col min-[992px]:items-start">
            <span
              className={
                tone === 'dark'
                  ? 'grid size-10 shrink-0 place-items-center rounded-full border border-brass-light/40 font-display text-lg text-brass-light'
                  : 'grid size-10 shrink-0 place-items-center rounded-full border border-brass/50 bg-card font-display text-lg text-brass-dark'
              }
            >
              {i + 1}
            </span>
            {i < PROCESS_STEPS.length - 1 ? (
              <span className={tone === 'dark' ? 'hidden h-px flex-1 bg-canvas/15 min-[992px]:block' : 'hidden h-px flex-1 bg-line min-[992px]:block'} aria-hidden="true" />
            ) : null}
          </div>
          <h3 className={tone === 'dark' ? 'mt-3 font-display text-lg text-canvas min-[992px]:mt-4' : 'mt-3 font-display text-lg text-ink min-[992px]:mt-4'}>{step.title}</h3>
          <p className={tone === 'dark' ? 'mt-1.5 text-sm leading-relaxed text-canvas/65' : 'mt-1.5 text-sm leading-relaxed text-body'}>{step.description}</p>
        </li>
      ))}
    </ol>
  )
}
