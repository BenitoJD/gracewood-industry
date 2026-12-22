import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { FooterSocialIcon, type FooterSocialName } from '@/components/layout/footer/SocialIcon'
import { waLink } from '@/lib/format'
import { LandingLogo } from './LandingLogo'

export type LandingSocials = {
  instagram?: string | null
  facebook?: string | null
  youtube?: string | null
  linkedin?: string | null
  pinterest?: string | null
}

/**
 * Compact D'LIFE-style campaign footer for the standalone referral landing:
 * #241c16, 127px tall at desktop / 159px at mobile, logo + copyright left and social icons right.
 */
export function LandingFooter({
  socials,
  whatsappNumber,
}: {
  socials: LandingSocials
  whatsappNumber: string
}) {
  const items: { label: string; href: string; name: FooterSocialName }[] = []
  if (socials.facebook) items.push({ label: 'Facebook', href: socials.facebook, name: 'facebook' })
  if (socials.pinterest) items.push({ label: 'Pinterest', href: socials.pinterest, name: 'pinterest' })
  if (socials.youtube) items.push({ label: 'YouTube', href: socials.youtube, name: 'youtube' })
  if (socials.linkedin) items.push({ label: 'LinkedIn', href: socials.linkedin, name: 'linkedin' })
  if (socials.instagram) items.push({ label: 'Instagram', href: socials.instagram, name: 'instagram' })
  items.push({
    label: 'WhatsApp',
    href: waLink(whatsappNumber, 'Hi Gracewood Industry, I’d like to know more about the Trade Partner Programme.'),
    name: 'whatsapp',
  })

  return (
    <footer className="bg-[#241c16] text-white">
      <div className="mx-auto flex h-[159px] w-full max-w-[971px] flex-col items-center justify-center gap-[18px] px-10 min-[768px]:px-[60px] min-[992px]:h-[127px] min-[992px]:flex-row min-[992px]:justify-between min-[992px]:gap-0 min-[1200px]:px-0 min-[1551px]:max-w-[1223px]">
        <div className="flex flex-col items-center gap-[18px] min-[992px]:flex-row min-[992px]:gap-9">
          <Link href="/" aria-label="Gracewood Industry: Home" className="hidden min-[992px]:inline-flex">
            <LandingLogo className="h-[36px] w-auto" />
          </Link>
          <p className="m-0 text-center text-[12px] font-light leading-[1.4] text-white min-[992px]:text-[13px] min-[1200px]:text-[14px]">
            © {new Date().getFullYear()} Gracewood Industry. All Rights Reserved.
          </p>
        </div>
        <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-[10px] p-0 min-[1200px]:gap-3">
          {items.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="block size-[30px] rounded-full transition-transform duration-300 hover:scale-110 min-[1200px]:size-[34px]"
              >
                <FooterSocialIcon name={s.name} idPrefix="landing-" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
