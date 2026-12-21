import { permanentRedirect } from 'next/navigation'

type Props = { params: Promise<{ city: string }> }

/**
 * Only one physical branch exists - the factory & pickup point in Chettikulam, Nagercoil.
 * Retired city hub URLs permanently redirect to the canonical showroom/visit page.
 */
export default async function LocationRedirectPage({ params }: Props) {
  const { city } = await params
  if (city === 'nagercoil') permanentRedirect('/showrooms/nagercoil')
  permanentRedirect('/locations#service-areas')
}

export const dynamic = 'force-dynamic'
