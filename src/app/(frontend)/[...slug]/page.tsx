import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { getRedirectFor } from '@/lib/data'

export const dynamic = 'force-dynamic'

/**
 * Catch-all for URLs that don't match any route:
 *  - 301/302 redirects managed in Admin → Redirects (legacy or renamed slugs)
 *  - otherwise the branded 404 page ((frontend)/not-found.tsx)
 */
export default async function CatchAllPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const segments = (slug || []).map((s) => {
    try {
      return decodeURIComponent(s)
    } catch {
      return s
    }
  })
  const path = `/${segments.join('/')}`
  const rule = await getRedirectFor(path)
  if (rule?.to) {
    try {
      if (rule.type === '302') redirect(rule.to)
      permanentRedirect(rule.to)
    } catch (err) {
      // Next's redirect()/permanentRedirect() throw a control-flow error that must propagate
      if (err && typeof err === 'object' && 'digest' in err) throw err
    }
  }
  notFound()
}
