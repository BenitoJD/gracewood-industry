import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { RATE_CATEGORIES, RATE_FOOTNOTE, type RateCategoryId } from '@/lib/rates'
import { RateCard } from './RateCard'

type CategoryNote = {
  eyebrow: string
  title: string
  body: string
  href: string
  linkLabel: string
}

/** Helpful context cards that fill the two-card categories with practical trade guidance. */
const CATEGORY_NOTES: Partial<Record<RateCategoryId, CategoryNote>> = {
  'cutting-machining': {
    eyebrow: 'Cutting & machining',
    title: 'Free nesting review with every cut list',
    body: 'Cutting charge covers CNC panel cutting and machining per sheet; acrylic sheet cutting is quoted separately. Send DXF/DWG, PDF or an Excel cut list and we check finished vs cut sizes, sheet count and edge-band allowances before nesting.',
    href: '/services/cnc-cutting',
    linkLabel: 'See CNC cutting & nesting',
  },
  'edgeband-lipping': {
    eyebrow: 'Edgeband lipping',
    title: 'Banding allowance confirmed before cutting',
    body: 'Standard runs use 0.8 / 1 mm PVC tape with EVA glue; 2 mm PVC, ABS and PUR tape are quoted on enquiry. Edge banding adds 0.8–2 mm per edge, so finished sizes and banding allowances are reconciled on your cut list first.',
    href: '/services/edge-banding',
    linkLabel: 'See edge banding',
  },
  'drilling-assembly': {
    eyebrow: 'Drilling & assembly',
    title: 'Boring patterns from your drawing',
    body: 'Holes cover standard panel drilling; connector drill charge covers cam and dowel connector holes. Share your 32 mm shelf-pin rows, hinge pattern or hardware template and we check the boring layout against your approved cut list.',
    href: '/services/side-boring',
    linkLabel: 'See side boring',
  },
  'assembly-installation': {
    eyebrow: 'Assembly & installation',
    title: 'Assembly at our unit or on site',
    body: 'Factory assembling runs at our Chettikulam unit after machining; on-site installation is scheduled by our team at the listed rate. Every panel is labelled by batch, room and unit so your fitters or ours can assemble faster. Design and finishing stay with you.',
    href: '/services/panel-processing',
    linkLabel: 'See panel processing',
  },
}

/**
 * Full rate list, displayed category by category with every price listed separately.
 * Used on the homepage (replacing the old package cards) and on /offers.
 */
export function RateGrid({
  showFootnotes = true,
  showCategoryHeadings = true,
}: {
  showFootnotes?: boolean
  showCategoryHeadings?: boolean
}) {
  return (
    <div className="space-y-12 min-[992px]:space-y-16">
      {RATE_CATEGORIES.map((category, categoryIndex) => {
        const note = category.items.length === 2 ? CATEGORY_NOTES[category.id] : null
        return (
          <div key={category.id} id={category.id} className="scroll-mt-28">
            {showCategoryHeadings ? (
              <div className="mb-6 flex items-center justify-center gap-4 min-[992px]:mb-8">
                <span className="hidden h-px flex-1 bg-[#e4d9cb] min-[576px]:block" aria-hidden="true" />
                <h3 className="text-center text-[19px] font-normal uppercase leading-[1.3] tracking-[0.04em] text-[#4a4038] min-[576px]:text-[22px] min-[992px]:text-[26px]">
                  {category.name}
                </h3>
                <span className="hidden h-px flex-1 bg-[#e4d9cb] min-[576px]:block" aria-hidden="true" />
              </div>
            ) : null}
            <div className="flex flex-wrap justify-center gap-[18px] min-[576px]:gap-[20px]">
              {category.items.map((item, i) => (
                <RateCard key={item.id} item={item} priority={categoryIndex === 0 && i < 2} />
              ))}
              {note ? (
                <article className="flex w-full max-w-[340px] flex-col border border-[#e4d9cb] bg-[#f7f2e9] p-6 text-left min-[576px]:max-w-[640px] min-[992px]:w-auto min-[992px]:min-w-[360px] min-[992px]:max-w-[660px] min-[992px]:flex-1 min-[992px]:basis-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5a3522]">{note.eyebrow}</p>
                  <h4 className="mt-2 font-display text-[22px] font-medium leading-[1.2] text-[#241c16]">{note.title}</h4>
                  <p className="mt-3 text-[14px] leading-[22px] text-[#4a4038]">{note.body}</p>
                  <Link
                    href={note.href}
                    className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#5a3522] hover:underline"
                  >
                    {note.linkLabel} <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ) : null}
            </div>
          </div>
        )
      })}
      {showFootnotes ? (
        <p className="mx-auto max-w-[760px] px-1 text-center text-[12px] leading-[18px] text-[#6e665c]">
          *{RATE_FOOTNOTE}
        </p>
      ) : null}
    </div>
  )
}
