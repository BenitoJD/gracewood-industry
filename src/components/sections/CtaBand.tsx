import { Check, MessageCircle, Phone } from 'lucide-react'
import { LeadForm } from '@/components/forms/LeadForm'
import { getLeadSettings, getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'

export async function CtaBand({
  id = 'callback',
  eyebrow = 'Let’s plan your home',
  title = 'Tell us about your space. We’ll take it from there.',
  points = ['Free consultation and site measurement', 'Itemised written quote with no hidden charges', 'Factory-direct pricing, no middlemen'],
  defaultCity,
}: {
  id?: string
  eyebrow?: string
  title?: string
  points?: string[]
  defaultCity?: string
}) {
  const [site, leadSettings] = await Promise.all([getSiteSettings(), getLeadSettings()])
  return (
    <section id={id} className="relative isolate overflow-hidden bg-evergreen py-14 text-white md:py-20">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(255,255,255,0.16),transparent_42%),radial-gradient(circle_at_5%_95%,rgba(252,197,36,0.18),transparent_40%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-grain opacity-30" aria-hidden="true" />
      <div className="container-page relative grid gap-10 lg:grid-cols-[1fr_460px] lg:items-center">
        <div>
          <p className="eyebrow mb-3 text-brass">{eyebrow}</p>
          <h2 className="max-w-xl text-display-md font-normal uppercase text-white">{title}</h2>
          <ul className="mt-6 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-white/90">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/15">
                  <Check className="size-3 text-brass" aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={`tel:${site.phoneE164}`}
              className="inline-flex h-11 items-center gap-2 rounded-control border border-white/40 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <Phone className="size-4" aria-hidden="true" /> {site.phone}
            </a>
            <a
              href={waLink(site.whatsappNumber, site.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-control bg-whatsapp px-5 text-sm font-semibold text-white"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>
          <p className="mt-5 text-xs text-white/65">
            {site.hours} · {site.addressLines.join(', ')}
          </p>
        </div>
        <LeadForm
          source="callback"
          variant="compact"
          defaultCity={defaultCity}
          title="Request a callback"
          subtitle={`Leave your number: a design consultant will call you within ${leadSettings.responseSlaMinutes || 5} minutes during business hours.`}
          submitLabel="Request callback"
          slaMinutes={leadSettings.responseSlaMinutes || 5}
          phone={site.phone}
          phoneE164={site.phoneE164}
          whatsappNumber={site.whatsappNumber}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
        />
      </div>
    </section>
  )
}
