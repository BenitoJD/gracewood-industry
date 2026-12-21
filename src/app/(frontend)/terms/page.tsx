import type { Metadata } from 'next'
import { CmsPage } from '@/components/layout/CmsPage'
import { getPageBySlug } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('terms')
  return buildMetadata({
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
