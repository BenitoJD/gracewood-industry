type SendEmailInput = {
  to: string | string[]
  subject: string
  text: string
  html?: string
  replyTo?: string
}

/**
 * Sends transactional email through Resend when RESEND_API_KEY is configured.
 * Otherwise logs the message so local development and early deployments work without email setup.
 */
export async function sendEmail({ to, subject, text, html, replyTo }: SendEmailInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  const recipients = Array.isArray(to) ? to : [to]
  if (!key) {
    console.info(`[email:log-only] to=${recipients.join(', ')} subject="${subject}"\n${text}`)
    return false
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.LEADS_FROM_EMAIL || 'Gracewood Industry <onboarding@resend.dev>',
        to: recipients,
        subject,
        text,
        html: html || undefined,
        reply_to: replyTo || undefined,
      }),
    })
    if (!res.ok) {
      console.error('[email] Resend error', res.status, await res.text())
      return false
    }
    return true
  } catch (err) {
    console.error('[email] send failed', err)
    return false
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
