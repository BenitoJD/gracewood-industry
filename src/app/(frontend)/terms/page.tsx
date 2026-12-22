import type { Metadata } from 'next'
import { CmsPage } from '@/components/layout/CmsPage'
import { getPageBySlug } from '@/lib/data'
import { buildLocalizedMetadata } from '@/i18n/server'


export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('terms')
  return buildLocalizedMetadata({
    title: page?.seo?.title || 'Terms of Job Work',
    description: page?.seo?.description || 'Terms that apply to CNC job-work quotes, cut-list approvals, material supply, GST, payment, pickup and delivery.',
    path: '/terms',
    noIndex: page?.seo?.noIndex,
  })
}

export default function TermsPage() {
  return <CmsPage slug="terms" legal />
}

export const dynamic = 'force-dynamic'
