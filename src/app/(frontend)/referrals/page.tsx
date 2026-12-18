import type { Metadata } from 'next'
import { CmsPage } from '@/components/layout/CmsPage'
import { getPageBySlug } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('referrals')
  return buildMetadata({
    title: page?.seo?.title || 'Refer a Friend — Referral & Partner Programme',
    description:
      page?.seo?.description ||
      'Know someone planning home interiors? Refer them to Gracewood Industry — we’ll take great care of them and thank you for it. Architects and builders welcome too.',
    path: '/referrals',
    image: page?.seo?.image || page?.heroImage,
    noIndex: page?.seo?.noIndex,
  })
}

export default function ReferralsPage() {
  return <CmsPage slug="referrals" />
}
