import { Cormorant_Garamond } from 'next/font/google'
import type { Metadata } from 'next'
import { ReferralLanding } from '@/components/referrals/ReferralLanding'
import { REFERRAL_FAQS } from '@/components/referrals/content'
import { JsonLd } from '@/components/seo/JsonLd'
import { getGalleryAlbums, getPackages, getPageBySlug, getSiteSettings, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, SITE_URL } from '@/lib/seo'
import type { Media } from '@/lib/types'

export const dynamic = 'force-dynamic'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-referral-display',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('referrals')
  return buildMetadata({
    title: page?.seo?.title || 'Trade Partner Programme: Work With Gracewood Industry',
    description:
      page?.seo?.description ||
      'Carpenters, kitchen and wardrobe studios, interior designers, builders and furniture makers: refer a job-work batch or partner with Gracewood Industry for CNC panel processing in Nagercoil.',
    path: '/referrals',
    image: page?.seo?.image || page?.heroImage,
    noIndex: page?.seo?.noIndex,
  })
}

export default async function ReferralsPage() {
  const [site, packages, albums] = await Promise.all([getSiteSettings(), getPackages(), getGalleryAlbums()])

  const interiors = albums
    .filter((a) => a.albumType !== 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m))

  const heroImage = one((packages.find((p) => p.slug === 'complete-panel-kit') ?? packages[0])?.heroImage)
  const whyImage =
    site.heroImage ??
    interiors.find((m) => m.filename?.includes('recent-work-1')) ??
    interiors[0] ??
    null
  const ctaImage =
    interiors.find((m) => m.filename?.includes('recent-work-3')) ??
    interiors.find((m) => m.filename?.includes('recent-work-5')) ??
    interiors[2] ??
    interiors[1] ??
    interiors[0] ??
    null

  return (
    <>
      <JsonLd
        id="referrals-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Trade Partner Programme', path: '/referrals' },
          ]),
          { '@type': 'WebPage', name: 'Trade Partner Programme: Gracewood Industry', url: `${SITE_URL}/referrals` },
          {
            '@type': 'FAQPage',
            mainEntity: REFERRAL_FAQS.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ]}
      />
      <div className={cormorant.variable}>
        <ReferralLanding
          heroImage={heroImage}
          whyImage={whyImage}
          ctaImage={ctaImage}
          phone={site.phone}
          phoneE164={site.phoneE164}
          whatsappNumber={site.whatsappNumber}
          socials={{
            facebook: site.facebook,
            youtube: site.youtube,
            linkedin: site.linkedin,
            instagram: site.instagram,
          }}
        />
      </div>
    </>
  )
}
