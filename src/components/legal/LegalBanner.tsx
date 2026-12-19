import { Container } from '@/components/ui/Section'

export type LegalBannerKind = 'privacy' | 'terms'

/**
 * Bespoke legal banner artwork (privacy shield / terms document) used in place of the
 * generic stock page photos. Ratio-driven like D'LIFE's 428×745 mobile → 1920×670
 * desktop banner, no dark scrim, with the brand title carried in the artwork.
 */
export function LegalBanner({ title, kind }: { title: string; kind: LegalBannerKind }) {
  return (
    <section className="hero-under-header relative isolate aspect-[428/745] min-[468px]:aspect-[1920/670] overflow-hidden bg-[#100a1c] text-white">
      {/* Deep brand gradient backdrop */}
      <div
        className="absolute inset-0 bg-[linear-gradient(135deg,#0c0817_0%,#22112a_46%,#3e1c43_100%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(129,72,130,0.55)_0%,rgba(129,72,130,0.16)_42%,transparent_70%)] min-[468px]:bg-[radial-gradient(ellipse_at_26%_50%,rgba(129,72,130,0.58)_0%,rgba(129,72,130,0.15)_38%,transparent_64%)]"
        aria-hidden="true"
      />
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,0.4)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_18%,transparent_76%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b0715]/75 to-transparent"
        aria-hidden="true"
      />

      <Container className="relative z-10 flex h-full items-center">
        <div className="flex w-full flex-col items-center justify-center gap-8 min-[468px]:flex-row min-[468px]:justify-between min-[468px]:gap-[7%]">
          <div className="w-[58%] max-w-[300px] min-[468px]:w-[36%] min-[468px]:max-w-[390px] min-[1200px]:max-w-[430px]">
            {kind === 'privacy' ? <PrivacyArtwork /> : <TermsArtwork />}
          </div>
          <h1 className="m-0 text-center font-semibold uppercase leading-[1.02] tracking-[0.01em] text-white [font-size:clamp(24px,4.2vw,68px)] [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] max-[467px]:text-[30px] max-[467px]:leading-[1.1] min-[468px]:text-right">
            {title}
          </h1>
        </div>
      </Container>
    </section>
  )
}

function PrivacyArtwork() {
  return (
    <svg viewBox="0 0 420 420" className="h-auto w-full drop-shadow-[0_28px_60px_rgba(129,72,130,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="legal-shield-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7dcff" />
          <stop offset="48%" stopColor="#dba6e7" />
          <stop offset="100%" stopColor="#9c5aa0" />
        </linearGradient>
        <linearGradient id="legal-shield-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#814882" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      {/* Halo rings and hanging pendant */}
      <circle cx="210" cy="208" r="176" fill="none" stroke="#dba6e7" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="4 10" />
      <circle cx="210" cy="208" r="148" fill="none" stroke="#fcc524" strokeOpacity="0.2" strokeWidth="1" />
      <path d="M210 34v28" stroke="#f7dcff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      <circle cx="210" cy="28" r="4.5" fill="#fcc524" />
      {/* Shield */}
      <path
        d="M210 64 318 104v104c0 78-47 126-108 152-61-26-108-74-108-152V104L210 64Z"
        fill="url(#legal-shield-fill)"
        stroke="url(#legal-shield-stroke)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M210 86 298 118v90c0 64-38 104-88 126-50-22-88-62-88-126v-90L210 86Z"
        fill="none"
        stroke="#f7dcff"
        strokeOpacity="0.28"
        strokeWidth="2"
      />
      {/* Padlock */}
      <rect x="178" y="188" width="64" height="72" rx="13" fill="#2a1431" fillOpacity="0.78" stroke="url(#legal-shield-stroke)" strokeWidth="4" />
      <path d="M193 188v-18a17 17 0 0 1 34 0v18" fill="none" stroke="url(#legal-shield-stroke)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="210" cy="220" r="6" fill="#fcc524" />
      <path d="M210 226v14" stroke="#fcc524" strokeWidth="4" strokeLinecap="round" />
      {/* Circuit nodes */}
      <g fill="#dba6e7" fillOpacity="0.65">
        <circle cx="82" cy="300" r="3" />
        <circle cx="338" cy="300" r="3" />
        <circle cx="90" cy="212" r="2.5" />
        <circle cx="330" cy="212" r="2.5" />
      </g>
      <g stroke="#dba6e7" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round">
        <path d="M24 208h48v34h26" />
        <path d="M396 252h-48v-28h-24" />
        <path d="M48 330h62l22 22" />
        <path d="M372 334h-62l-22 22" />
      </g>
    </svg>
  )
}

function TermsArtwork() {
  return (
    <svg viewBox="0 0 420 420" className="h-auto w-full drop-shadow-[0_28px_60px_rgba(129,72,130,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="legal-doc-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7dcff" />
          <stop offset="48%" stopColor="#dba6e7" />
          <stop offset="100%" stopColor="#9c5aa0" />
        </linearGradient>
        <linearGradient id="legal-doc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#814882" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <circle cx="210" cy="210" r="176" fill="none" stroke="#dba6e7" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="4 10" />
      <circle cx="210" cy="210" r="148" fill="none" stroke="#fcc524" strokeOpacity="0.2" strokeWidth="1" />
      {/* Document sheet */}
      <rect x="122" y="58" width="176" height="244" rx="16" fill="url(#legal-doc-fill)" stroke="url(#legal-doc-stroke)" strokeWidth="5" />
      <rect x="142" y="78" width="136" height="204" rx="8" fill="none" stroke="#f7dcff" strokeOpacity="0.22" strokeWidth="2" />
      <g stroke="#f7dcff" strokeLinecap="round">
        <path d="M162 122h96" strokeWidth="5" strokeOpacity="0.85" />
        <path d="M162 148h96" strokeWidth="3" strokeOpacity="0.4" />
        <path d="M162 170h96" strokeWidth="3" strokeOpacity="0.4" />
        <path d="M162 192h70" strokeWidth="3" strokeOpacity="0.4" />
        <path d="M162 214h86" strokeWidth="3" strokeOpacity="0.4" />
        <path d="M162 236h52" strokeWidth="3" strokeOpacity="0.4" />
      </g>
      {/* Seal with tick */}
      <circle cx="292" cy="280" r="46" fill="#24102b" stroke="#fcc524" strokeOpacity="0.85" strokeWidth="4" />
      <circle cx="292" cy="280" r="35" fill="none" stroke="#fcc524" strokeOpacity="0.3" strokeWidth="1.5" />
      <path d="m274 280 12 12 24-26" fill="none" stroke="#fcc524" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#dba6e7" fillOpacity="0.65">
        <circle cx="82" cy="300" r="3" />
        <circle cx="90" cy="150" r="2.5" />
        <circle cx="338" cy="124" r="3" />
      </g>
      <g stroke="#dba6e7" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round">
        <path d="M24 300h60l20-20" />
        <path d="M396 144h-50l-20 22" />
      </g>
    </svg>
  )
}
