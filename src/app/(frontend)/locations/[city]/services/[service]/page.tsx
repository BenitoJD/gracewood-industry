import { permanentRedirect } from 'next/navigation'

type Props = { params: Promise<{ city: string; service: string }> }

/**
 * City × service doorway pages are retired. The service page is the canonical URL for
 * each process now that Gracewood operates one factory in Nagercoil.
 */
export default async function CityServiceRedirectPage({ params }: Props) {
  const { service } = await params
  permanentRedirect(`/services/${service}`)
}

export const dynamic = 'force-dynamic'
