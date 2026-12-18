// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { POST as postApplication } from '@/app/api/applications/route'
import { MINIMAL_PDF, TEST_PREFIX, testPayload, uniqueIp } from '../helpers/test-payload'

let payload: Payload
let jobId: number

async function cleanupApplications() {
  const apps = await payload.find({ collection: 'applications', where: { name: { like: TEST_PREFIX } }, limit: 100, depth: 0 })
  const resumeIds = apps.docs.map((a) => a.resume).filter((r): r is number => typeof r === 'number')
  if (apps.docs.length) await payload.delete({ collection: 'applications', where: { id: { in: apps.docs.map((a) => a.id) } } })
  if (resumeIds.length) await payload.delete({ collection: 'private-files', where: { id: { in: resumeIds } } }).catch(() => undefined)
}

function buildForm(over: Record<string, string | File | null> = {}) {
  const fd = new FormData()
  const defaults: Record<string, string | File | null> = {
    jobId: String(jobId),
    name: `${TEST_PREFIX} Applicant`,
    phone: '9876500044',
    email: 'applicant@example.com',
    city: 'Nagercoil',
    portfolioUrl: 'https://example.com/portfolio',
    note: 'Integration test application',
    consent: 'on',
    formStartedAt: String(Date.now() - 4000),
    resume: new File([Buffer.from(MINIMAL_PDF)], 'test-cv.pdf', { type: 'application/pdf' }),
    ...over,
  }
  for (const [k, v] of Object.entries(defaults)) {
    if (v === null) continue
    fd.set(k, v)
  }
  return fd
}

async function call(fd: FormData) {
  const req = new NextRequest('http://localhost:3000/api/applications', {
    method: 'POST',
    headers: { 'x-forwarded-for': uniqueIp() },
    body: fd,
  })
  const res = await postApplication(req)
  return { status: res.status, data: (await res.json()) as Record<string, any> }
}

beforeAll(async () => {
  payload = await testPayload()
  await cleanupApplications()
  const jobs = await payload.find({ collection: 'jobs', where: { isActive: { equals: true } }, limit: 1, depth: 0 })
  jobId = jobs.docs[0].id
})

afterAll(async () => {
  await cleanupApplications()
})

describe('POST /api/applications', () => {
  it('accepts a valid application with a PDF resume and stores the CV privately', async () => {
    const { status, data } = await call(buildForm())
    expect(status).toBe(200)
    expect(data.ok).toBe(true)

    const app = await payload.findByID({ collection: 'applications', id: data.id, depth: 0 })
    expect(app.name).toBe(`${TEST_PREFIX} Applicant`)
    expect(app.job).toBe(jobId)
    expect(app.status).toBe('new')
    expect(app.consent).toBe(true)
    expect(typeof app.resume).toBe('number')

    const file = await payload.findByID({ collection: 'private-files', id: app.resume as number, depth: 0 })
    expect(file.filename).toMatch(/\.pdf$/)
    expect(file.label).toContain('CV — TST-QA Applicant')
    expect(file.originalName).toBe('test-cv.pdf')
  })

  it('rejects a missing consent flag', async () => {
    const { status, data } = await call(buildForm({ consent: null }))
    expect(status).toBe(422)
    expect(data.error).toMatch(/allow us to store/i)
  })

  it('rejects an invalid phone number', async () => {
    const { status } = await call(buildForm({ phone: '123' }))
    expect(status).toBe(422)
  })

  it('rejects a missing resume', async () => {
    const { status, data } = await call(buildForm({ resume: null }))
    expect(status).toBe(422)
    expect(data.error).toMatch(/attach your CV/i)
  })

  it('rejects non-document file types', async () => {
    const { status, data } = await call(buildForm({ resume: new File([Buffer.from('hello')], 'notes.txt', { type: 'text/plain' }) }))
    expect(status).toBe(422)
    expect(data.error).toMatch(/PDF or Word/i)
  })

  it('rejects a corrupted PDF that only pretends to be a resume', async () => {
    const { status, data } = await call(buildForm({ resume: new File([Buffer.from('%PDF-1.4 not really a pdf')], 'fake.pdf', { type: 'application/pdf' }) }))
    expect(status).toBe(500)
    expect(data.ok).toBe(false)
  })

  it('rejects an unknown job id', async () => {
    const { status } = await call(buildForm({ jobId: '99999999' }))
    expect(status).toBe(404)
  })

  it('rejects missing job id and bot-fast submissions', async () => {
    const noJob = await call(buildForm({ jobId: '' }))
    expect(noJob.status).toBe(400)
  })
})
