import crypto from 'crypto'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'
import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import { escapeHtml, sendEmail } from '@/lib/email'
import { payloadRestFor } from '@/lib/payload-rest'

export const runtime = 'nodejs'

// This static route shadows Payload's `/api/[...slug]` REST handler, which the admin UI calls for
// the Applications collection list and bulk actions. Non-POST methods delegate to Payload's REST
// endpoint for `/api/applications`; POST below is the public careers application endpoint.
const applicationsRest = payloadRestFor('/applications')
export const GET = applicationsRest
export const PATCH = applicationsRest
export const PUT = applicationsRest
export const DELETE = applicationsRest
export const OPTIONS = applicationsRest

const ALLOWED = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

export async function POST(req: NextRequest) {
  try {
    const fd = await req.formData()
    const honeypot = String(fd.get('website') || '')
    if (honeypot.trim()) return NextResponse.json({ ok: true })

    const startedAt = Number(fd.get('formStartedAt') || 0)
    if (startedAt && Date.now() - startedAt < 1200) {
      return NextResponse.json({ ok: false, error: 'Please take a moment to complete the form and try again.' }, { status: 400 })
    }

    const jobId = Number(fd.get('jobId'))
    const name = String(fd.get('name') || '').trim()
    const phone = String(fd.get('phone') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const city = String(fd.get('city') || '').trim()
    const portfolioUrl = String(fd.get('portfolioUrl') || '').trim()
    const note = String(fd.get('note') || '').trim()
    const consent = String(fd.get('consent') || '') === 'on' || String(fd.get('consent') || '') === 'true'
    const resume = fd.get('resume')

    if (!Number.isInteger(jobId) || jobId <= 0) return NextResponse.json({ ok: false, error: 'Invalid job.' }, { status: 400 })
    if (name.length < 2) return NextResponse.json({ ok: false, error: 'Please enter your full name.' }, { status: 422 })
    if (phone.replace(/\D/g, '').length < 10) return NextResponse.json({ ok: false, error: 'Please enter a valid mobile number.' }, { status: 422 })
    if (!consent) return NextResponse.json({ ok: false, error: 'Please allow us to store your application.' }, { status: 422 })
    if (!(resume instanceof File)) return NextResponse.json({ ok: false, error: 'Please attach your CV (PDF or Word).' }, { status: 422 })
    if (resume.size > 5 * 1024 * 1024) return NextResponse.json({ ok: false, error: 'Your CV must be 5 MB or smaller.' }, { status: 422 })
    if (resume.type && !ALLOWED.has(resume.type)) return NextResponse.json({ ok: false, error: 'Please upload a PDF or Word document.' }, { status: 422 })

    const payload = await getPayload({ config })
    let job
    try {
      job = await payload.findByID({ collection: 'jobs', id: jobId, depth: 0 })
    } catch {
      return NextResponse.json({ ok: false, error: 'This job is no longer available.' }, { status: 404 })
    }

    // Save CV privately
    const ext = resume.name.toLowerCase().endsWith('.docx') ? '.docx' : resume.name.toLowerCase().endsWith('.doc') ? '.doc' : '.pdf'
    const safeBase = `${job.slug}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`
    const tmpDir = path.join(os.tmpdir(), 'gw-applications')
    await fs.mkdir(tmpDir, { recursive: true })
    const tmpPath = path.join(tmpDir, safeBase)
    const buffer = Buffer.from(await resume.arrayBuffer())
    await fs.writeFile(tmpPath, buffer)

    let fileDocId: number | undefined
    try {
      const fileDoc = await payload.create({
        collection: 'private-files',
        data: { label: `CV — ${name} (${job.title})`, originalName: resume.name },
        filePath: tmpPath,
      })
      fileDocId = fileDoc.id
    } finally {
      await fs.unlink(tmpPath).catch(() => undefined)
    }

    const phoneDigits = phone.replace(/\D/g, '')
    const normalizedPhone = `+${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}`

    const application = await payload.create({
      collection: 'applications',
      data: {
        job: job.id,
        name,
        phone: normalizedPhone,
        email: email || undefined,
        city: city || undefined,
        portfolioUrl: portfolioUrl || undefined,
        note: note || undefined,
        resume: fileDocId,
        consent: true,
        status: 'new',
      },
    })

    try {
      const settings = await payload.findGlobal({ slug: 'lead-settings', depth: 0 })
      const staffEmailsFromSetting = (settings.notificationEmails || []).filter(Boolean) as string[]
      const to = [`${process.env.HR_NOTIFY_EMAIL || ''}`.trim(), ...staffEmailsFromSetting].filter(Boolean)
      const text = [
        `New job application: ${job.title}`,
        ``,
        `Name: ${name}`,
        `Phone: ${normalizedPhone}`,
        email ? `Email: ${email}` : null,
        city ? `City: ${city}` : null,
        portfolioUrl ? `Portfolio: ${portfolioUrl}` : null,
        note ? `Note: ${note}` : null,
        ``,
        `Application #${application.id} — review in the admin panel (HR → Applications).`,
      ]
        .filter((l): l is string => l !== null)
        .join('\n')
      if (to.length) {
        await sendEmail({
          to,
          subject: `New application: ${name} — ${job.title}`,
          text,
          html: `<pre style="font-family:ui-monospace,Menlo,monospace;font-size:13px;line-height:1.6;white-space:pre-wrap">${escapeHtml(text)}</pre>`,
        })
      }
    } catch {
      /* notification best-effort */
    }

    return NextResponse.json({ ok: true, id: application.id })
  } catch (err) {
    console.error('[applications] failed', err)
    return NextResponse.json({ ok: false, error: 'Something went wrong. Please try again or email your CV to info.gracewoodindustry@gmail.com.' }, { status: 500 })
  }
}
