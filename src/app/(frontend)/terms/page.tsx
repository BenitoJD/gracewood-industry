import type { Metadata } from 'next'
import { CmsPage } from '@/components/layout/CmsPage'
import { getPageBySlug } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('terms')
  return buildMetadata({
    title: page?.seo?.title || 'Terms of Service',
    description: page?.seo?.description || 'Terms that apply when you use the Gracewood Industry website and services.',
    path: '/terms',
    noIndex: page?.seo?.noIndex,
  })
}

export default function TermsPage() {
  return <CmsPage slug="terms" legal />
}

export const dynamic = 'force-dynamic'
