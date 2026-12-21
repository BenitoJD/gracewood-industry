import { permanentRedirect } from 'next/navigation'

/**
 * Old package detail URLs had per-sheet package pricing that has been replaced by the single
 * itemised price list. Redirect every old slug to /offers so shared links and search results
 * keep landing on the current rates.
 */
export default function PackageDetailRedirectPage() {
  permanentRedirect('/offers')
}

export const dynamic = 'force-dynamic'
