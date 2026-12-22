import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { Reveal } from '@/components/ui/Reveal'
import { SmartImage } from '@/components/ui/SmartImage'
import { waLink } from '@/lib/format'
import type { Media } from '@/lib/types'
import { REFERRAL_DISCLAIMER, REFERRAL_FAQS, REFERRAL_STEPS } from './content'
import { LandingFooter, type LandingSocials } from './LandingFooter'
import { LandingLogo } from './LandingLogo'
import { ReferralFaq } from './ReferralFaq'
import styles from './referrals.module.css'

/** D'LIFE Platinum-style narrow container: 971px at 1200-1550, 1223px ≥1551. */
const CONTAINER = 'mx-auto w-full max-w-[971px] px-10 min-[768px]:px-[60px] min-[1200px]:px-0 min-[1551px]:max-w-[1223px]'

const SECTION_H2 =
  'mb-[10px] text-[34px] font-semibold uppercase leading-[1.5] tracking-[-1.2px] text-black min-[768px]:text-[38px] min-[1200px]:mb-[15px] min-[1200px]:text-[45px] min-[1200px]:tracking-[-1.7px] min-[1551px]:text-[56px]'

export function ReferralLanding({
  heroImage,
  whyImage,
  ctaImage,
  phone,
  phoneE164,
  whatsappNumber,
  socials = {},
}: {
  heroImage: Media | null
  whyImage: Media | null
  ctaImage: Media | null
  phone: string
  phoneE164: string
  whatsappNumber: string
  socials?: LandingSocials
}) {
  const waHref = waLink(
    whatsappNumber,
    'Hi Gracewood Industry, I’d like to share a trade referral for the Trade Partner Programme. Please tell me what details you need to collect from my trade contact and me.',
  )

  return (
    <div className="referrals-landing">
      {/* ------------------------------ Standalone hero (100vh, logo + H1 + lead) ------------------------------ */}
      <header className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#151515] text-white">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <SmartImage
            media={heroImage}
            alt=""
            label="Gracewood job-work factory"
            seed="referral-hero"
            sizes="100vw"
            priority
            className="object-cover object-center"
          />
        </div>
        <div
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(21,21,21,0.84)_0%,rgba(21,21,21,0.7)_45%,rgba(21,21,21,0.94)_100%)] min-[768px]:bg-[linear-gradient(96deg,#151515_0%,rgba(21,21,21,0.96)_34%,rgba(21,21,21,0.74)_62%,rgba(21,21,21,0.34)_100%)]"
          aria-hidden="true"
        />
        <div
          className={`relative z-10 flex flex-1 flex-col pb-[74px] pt-[85px] min-[768px]:pt-[100px] min-[992px]:pb-[137px] min-[992px]:pt-[113px] ${CONTAINER}`}
        >
          {/* Logo-only brand anchor (the site header/nav/rail are hidden on this route) */}
          <Link href="/" aria-label="Gracewood Industry: Home" className="inline-flex w-fit">
            <LandingLogo priority className="h-[33px] w-auto min-[992px]:h-[64px]" />
          </Link>

          <div className="mt-auto max-w-[580px] min-[1551px]:max-w-none">
            <h1
              className={`${styles.heroHeading} mb-[7px] max-w-[580px] text-[49px] min-[768px]:text-[55px] min-[992px]:mb-[15px] min-[992px]:text-[72px] min-[1200px]:text-[92px] min-[1551px]:max-w-none min-[1551px]:text-[117px]`}
            >
              Trade Partner{' '}
              <br />
              Programme
            </h1>
            <p className="m-0 max-w-[580px] text-[14px] font-light leading-[1.5] text-white min-[768px]:text-[18px] min-[992px]:text-[22px] min-[1200px]:text-[27px]">
              Refer a job-work batch or work with us. Carpenters, kitchen and wardrobe studios, designers and builders
              send their cut lists to our Nagercoil CNC factory; you can earn a partner reward when the first batch from a
              trade contact you refer is machined.
            </p>
          </div>
        </div>
      </header>

      {/* ------------------------------ Why refer ------------------------------ */}
      <section className="bg-white pt-[54px] min-[768px]:pt-[60px] min-[1200px]:pt-[87px] min-[1551px]:pt-[112px]">
        <div className={CONTAINER}>
          <div className="flex flex-col items-center gap-12 text-center min-[992px]:flex-row min-[992px]:items-center min-[992px]:gap-[60px] min-[992px]:text-left min-[1200px]:gap-[87px] min-[1551px]:gap-[110px]">
            {/* Copy first on mobile, second (right) on desktop */}
            <Reveal className="order-1 w-full min-[992px]:order-2 min-[992px]:w-[50%] min-[992px]:max-w-[580px]" delay={0.08}>
              <h2 className={SECTION_H2}>Why partner?</h2>
              <p className="mb-[10px] text-[14px] leading-[1.3] text-[#4a4038] min-[768px]:text-[18px] min-[1200px]:text-[22px] min-[1551px]:text-[28px]">
                Recommend a trade contact you know and trust through the{' '}
                <strong className="font-semibold">Gracewood Trade Partner Programme</strong>.
              </p>
              <p className="mb-[10px] text-[14px] leading-[1.3] text-[#4a4038] min-[768px]:text-[18px] min-[1200px]:text-[22px] min-[1551px]:text-[28px]">
                You keep your client and your design; we run the machines. Your recommendation could help a fellow
                carpenter, studio or builder get accurately machined, labelled panels.
              </p>
            </Reveal>

            {/* Flat visual: no invented arch / floating badge */}
            <Reveal
              className="relative order-2 w-full max-w-[360px] min-[992px]:order-1 min-[992px]:max-w-[480px] min-[992px]:basis-[45%]"
              direction="up"
            >
              <div className="mx-auto aspect-[419/425] w-full max-w-[419px] overflow-hidden bg-[#f4f2ee]">
                <SmartImage
                  media={whyImage}
                  label="Machined panels and job work"
                  seed="referral-why"
                  sizes="(min-width: 992px) 419px, 80vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------ How it works ------------------------------ */}
      <section className="bg-[#f6f6f6] pb-[35px] pt-[54px] min-[768px]:pb-[45px] min-[768px]:pt-[60px] min-[1200px]:pb-[60px] min-[1200px]:pt-[86px] min-[1551px]:pb-[76px] min-[1551px]:pt-[108px]">
        <div className={CONTAINER}>
          <Reveal>
            <h2 className={SECTION_H2}>How it works</h2>
            <p className="mb-[23px] max-w-[746px] text-[14px] leading-[1.2] text-[#666] min-[768px]:text-[16px] min-[1200px]:text-[20px]">
              Share a trade contact with us. Once their first job-work batch is confirmed and machined, your partner
              reward is arranged.
            </p>
          </Reveal>

          <div className="mb-9 flex flex-col min-[1200px]:mb-[33px]">
            {REFERRAL_STEPS.map((step, i) => (
              <Reveal
                key={step.num}
                delay={i * 0.06}
                className={i < REFERRAL_STEPS.length - 1 ? 'border-b border-[#aaa]' : undefined}
              >
                <div className="flex flex-col py-[25px] min-[768px]:flex-row min-[768px]:items-start min-[768px]:py-[29px] min-[1551px]:py-[33px]">
                  <div className="mb-[0.65rem] text-[30px] font-light leading-none text-black min-[768px]:mb-0 min-[768px]:w-[35%] min-[768px]:shrink-0 min-[768px]:text-center min-[1200px]:text-[37px] min-[1551px]:text-[47px]">
                    {step.num}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="mb-2 text-[16px] font-semibold uppercase leading-[1.5] text-[#241c16] min-[768px]:text-[20px] min-[1200px]:mb-[9px] min-[1200px]:text-[24px] min-[1551px]:text-[30px]">
                      {step.title}
                    </h3>
                    <p className="m-0 max-w-[650px] text-[14px] leading-[1.2] text-[#4a4038] min-[768px]:text-[16px] min-[992px]:text-[18px] min-[1200px]:text-[20px] min-[1551px]:text-[25px]">
                      {step.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="text-center">
            <a href="#referral-cta" className={`${styles.goldBtn} ${styles.goldBtnLg}`}>
              Share a Trade Referral
            </a>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------ Disclaimer strip ------------------------------ */}
      <aside className="bg-[#d9d9d9] px-5 py-[33px] text-center min-[1551px]:py-[41px]">
        <p className="mx-auto mb-0 max-w-[826px] text-[14px] italic leading-[1.26] text-[#4a4038] min-[768px]:text-[17px] min-[1200px]:text-[19px] min-[1551px]:text-[24px]">
          {REFERRAL_DISCLAIMER}
        </p>
      </aside>

      {/* ------------------------------ Dark referral CTA card ------------------------------ */}
      <section
        id="referral-cta"
        className="bg-white pb-[45px] pt-9 min-[768px]:py-[55px] min-[1200px]:py-[78px] min-[1551px]:py-[100px]"
      >
        <div className={CONTAINER}>
          <Reveal>
            <div
              className={`${styles.ctaCard} relative flex flex-col overflow-hidden rounded-[20px] text-white min-[992px]:min-h-[580px] min-[992px]:flex-row min-[992px]:justify-between min-[992px]:rounded-[28px]`}
            >
              {/* Left content (10px higher than before to match D'LIFE's H2 offset) */}
              <div className="flex flex-col justify-center px-6 pb-8 pt-10 min-[576px]:px-9 min-[992px]:w-1/2 min-[992px]:pb-[66px] min-[992px]:pl-14 min-[992px]:pr-0 min-[992px]:pt-[46px]">
                <h2 className="mb-[17px] text-[30px] font-semibold uppercase leading-[1.15] tracking-[-0.9px] text-white min-[992px]:text-[38px] min-[1200px]:mb-6 min-[1200px]:text-[45px] min-[1200px]:tracking-[-1.7px] min-[1551px]:text-[56px]">
                  <span className="block">Know a trade</span>
                  <span className="block">partner with a</span>
                  <span className="block">panel batch?</span>
                </h2>
                <p className="mb-6 max-w-[520px] text-[14px] leading-[1.24] text-[#dadada] min-[768px]:text-[16px] min-[1200px]:text-[18px]">
                  Your recommendation could help a fellow carpenter, studio or builder get accurately machined panels.
                  And it could earn you a partner reward too.
                </p>
                <div>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className={`${styles.goldBtn} ${styles.goldBtnCta}`}>
                    Refer a Trade Partner
                  </a>
                </div>
                <p className="mb-0 mt-6 text-[14px] leading-[1.35] text-white min-[768px]:text-[16px] min-[1200px]:text-[18px]">
                  Or call us on{' '}
                  <a
                    href={`tel:${phoneE164}`}
                    className="text-white transition-colors duration-300 hover:text-[#ffb914] hover:underline"
                  >
                    {phone}
                  </a>
                </p>
                <p className="mb-0 mt-[5px] text-[13px] leading-[1.35] text-white/75 min-[768px]:text-[15px] min-[1200px]:text-[16px]">
                  to share a trade referral or discuss volume job-work batches.
                </p>
              </div>

              {/* Right visual */}
              <div className="relative flex min-h-[250px] items-end justify-center overflow-hidden min-[992px]:min-h-0 min-[992px]:w-1/2">
                <div
                  className="absolute left-1/2 top-1/2 size-[446px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,#494949_0%,rgba(175,175,175,0)_100%)] blur-[88px]"
                  aria-hidden="true"
                />
                <div className="absolute inset-0">
                  <SmartImage
                    media={ctaImage}
                    label="Machined components by Gracewood Industry"
                    seed="referral-cta"
                    sizes="(min-width: 992px) 50vw, 100vw"
                    className="object-cover object-center"
                  />
                </div>
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1f1f21] via-[#241c16]/25 to-transparent min-[992px]:bg-[linear-gradient(90deg,#3c3c3e_0%,rgba(60,60,62,0.5)_28%,rgba(60,60,62,0)_64%)]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------ FAQ ------------------------------ */}
      <section
        id="faqs"
        className="bg-[#fefefe] py-[30px] min-[768px]:py-[60px] min-[1200px]:py-[71px] min-[1551px]:py-[89px]"
      >
        <div className={CONTAINER}>
          <div className="flex flex-col gap-10 min-[992px]:flex-row min-[992px]:items-center min-[992px]:justify-between min-[992px]:gap-20">
            <Reveal className="min-[992px]:w-[40%]">
              <h2 className="mb-[13px] text-[36px] font-normal leading-[1.11] tracking-[-0.6px] text-[#241c16] min-[1200px]:mb-4 min-[1200px]:text-[45px] min-[1551px]:text-[56px]">
                <span className="block">Partner</span>
                <span className="block">Programme</span>
                <span className="block">FAQs</span>
              </h2>
              <p className="m-0 max-w-[435px] text-[14px] leading-[1.35] text-[#4a4038] min-[992px]:text-[17px] min-[1551px]:text-[22px]">
                Everything you need to know about sharing trade referrals and partnering with Gracewood for CNC panel
                job work.
              </p>
            </Reveal>
            <Reveal className="min-[992px]:w-[60%] min-[992px]:flex-1" delay={0.08}>
              <ReferralFaq items={REFERRAL_FAQS} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------ Compact campaign footer ------------------------------ */}
      <LandingFooter socials={socials} whatsappNumber={whatsappNumber} />
    </div>
  )
}
