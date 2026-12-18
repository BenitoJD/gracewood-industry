import type { Metadata } from 'next'
import { CmsPage } from '@/components/layout/CmsPage'
import { getPageBySlug } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('about')
  return buildMetadata({
    title: page?.seo?.title || 'About Gracewood Industry — Precision Wood Fabrication & Interiors',
    description: page?.seo?.description || page?.heroSubheading || 'Meet Gracewood Industry — a Nagercoil-based interior design and manufacturing company with its own CNC factory.',
    path: '/about',
    image: page?.seo?.image || page?.heroImage,
  })
}

export default function AboutPage() {
  return <CmsPage slug="about" />
}

export const dynamic = 'force-dynamic'
