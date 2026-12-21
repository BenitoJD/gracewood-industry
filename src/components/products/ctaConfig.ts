import { getLeadSettings, getSiteSettings } from '@/lib/data'
import type { ProductCtaChannels } from './ProductEnquiryForm'

/** Server helper: channel details + SLA + Turnstile key for component quote request modals. */
export async function getProductCtaChannels(): Promise<ProductCtaChannels> {
  const [site, leads] = await Promise.all([getSiteSettings(), getLeadSettings()])
  return {
    phone: site.phone,
    phoneE164: site.phoneE164,
    whatsappNumber: site.whatsappNumber,
    slaMinutes: leads.responseSlaMinutes || 5,
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  }
}
