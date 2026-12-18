import { getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { WhatsAppFloatClient } from './WhatsAppFloatClient'

export async function WhatsAppFloat() {
  const site = await getSiteSettings()
  return <WhatsAppFloatClient href={waLink(site.whatsappNumber, site.whatsappMessage)} />
}
