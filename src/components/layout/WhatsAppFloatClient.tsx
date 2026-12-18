'use client'

import { MessageCircle } from 'lucide-react'
import { usePathname } from 'next/navigation'

/** Pages that already show their own prominent WhatsApp / quote CTAs don't need the floating button. */
const HIDE_ON = [/^\/estimate/, /^\/contact/, /^\/style-quiz/, /^\/offers\/.+/, /^\/products\/[^/]+\/[^/]+\/[^/]+/, /^\/testimonials\/.+/]

export function WhatsAppFloatClient({ href }: { href: string }) {
  const pathname = usePathname()
  if (pathname && HIDE_ON.some((re) => re.test(pathname))) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Gracewood Industry on WhatsApp"
      className="fixed bottom-6 right-6 z-30 hidden items-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white shadow-overlay transition-transform hover:scale-[1.03] md:inline-flex"
      style={{ height: '3.25rem' }}
    >
      <MessageCircle className="size-5" aria-hidden="true" />
      Chat on WhatsApp
    </a>
  )
}
