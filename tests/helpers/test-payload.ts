import { getPayload, type Payload } from 'payload'
import config from '../../src/payload.config'

let cached: Promise<Payload> | null = null

/** Shared Payload instance for integration/E2E tests (local dev database). */
export function testPayload(): Promise<Payload> {
  if (!cached) cached = getPayload({ config })
  return cached
}

/** Unique-ish IP header so rate limiting buckets don't collide between tests. */
export function uniqueIp(prefix = '10'): string {
  const r = () => Math.floor(Math.random() * 250) + 1
  return `${prefix}.${r()}.${r()}.${r()}`
}

export function uniquePhone(): string {
  // valid Indian mobile format 98xxxxxxxx
  return `98${Math.floor(10000000 + Math.random() * 89999999)}`
}

export const TEST_PREFIX = 'TST-QA'

/** Remove every lead (and its activities) whose name starts with the QA prefix. */
export async function cleanupTestLeads(payload: Payload): Promise<void> {
  const leads = await payload.find({ collection: 'leads', where: { name: { like: TEST_PREFIX } }, limit: 200, depth: 0 })
  const ids = leads.docs.map((l) => l.id)
  if (ids.length) {
    await payload.delete({ collection: 'lead-activities', where: { lead: { in: ids } } }).catch(() => undefined)
    await payload.delete({ collection: 'leads', where: { id: { in: ids } } }).catch(() => undefined)
  }
}

/** Remove QA job applications and their private CV uploads. */
export async function cleanupTestApplications(payload: Payload): Promise<void> {
  const apps = await payload.find({ collection: 'applications', where: { name: { like: TEST_PREFIX } }, limit: 100, depth: 0 })
  const resumeIds = apps.docs.map((a) => a.resume).filter((r): r is number => typeof r === 'number')
  if (apps.docs.length) await payload.delete({ collection: 'applications', where: { id: { in: apps.docs.map((a) => a.id) } } }).catch(() => undefined)
  if (resumeIds.length) await payload.delete({ collection: 'private-files', where: { id: { in: resumeIds } } }).catch(() => undefined)
}

/** Minimal structurally-valid PDF for upload tests (Payload checks %PDF- header, xref and %%EOF). */
export const MINIMAL_PDF = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj
xref
0 4
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
trailer<</Size 4/Root 1 0 R>>
startxref
190
%%EOF
`
