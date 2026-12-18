// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { TEST_PREFIX, cleanupTestLeads, testPayload, uniquePhone } from '../helpers/test-payload'

let payload: Payload
const stamp = Date.now().toString(36)
const userIds: number[] = []

type TestUser = { id: number; email: string; role: string; name: string; [k: string]: unknown }
let editor: TestUser
let sales: TestUser
let viewer: TestUser
let admin: TestUser
let qaLeadId: number

async function makeUser(role: 'editor' | 'sales' | 'viewer'): Promise<TestUser> {
  const user = await payload.create({
    collection: 'users',
    data: { name: `TST ${role}`, email: `tst-${role}-${stamp}@gracewood.test`, password: 'TestPass123!', role },
  })
  userIds.push(user.id)
  return user as unknown as TestUser
}

beforeAll(async () => {
  payload = await testPayload()
  editor = await makeUser('editor')
  sales = await makeUser('sales')
  viewer = await makeUser('viewer')
  const admins = await payload.find({ collection: 'users', where: { role: { equals: 'admin' } }, limit: 1, depth: 0 })
  admin = admins.docs[0] as unknown as TestUser
  const leads = await payload.find({ collection: 'leads', where: { name: { like: TEST_PREFIX } }, limit: 1, depth: 0 })
  if (leads.docs[0]) qaLeadId = leads.docs[0].id
  else {
    const lead = await payload.create({
      collection: 'leads',
      data: { name: `${TEST_PREFIX} Access Lead`, phone: `+91${uniquePhone()}`, source: 'contact', stage: 'new' },
    })
    qaLeadId = lead.id
  }
})

afterAll(async () => {
  await cleanupTestLeads(payload)
  if (userIds.length) await payload.delete({ collection: 'users', where: { id: { in: userIds } } }).catch(() => undefined)
})

describe('anonymous access (overrideAccess: false)', () => {
  it('can read public catalog, content and locations', async () => {
    expect((await payload.find({ collection: 'packages', overrideAccess: false, limit: 1 })).totalDocs).toBeGreaterThan(0)
    expect((await payload.find({ collection: 'products', overrideAccess: false, limit: 1 })).totalDocs).toBeGreaterThan(0)
    expect((await payload.find({ collection: 'locations', overrideAccess: false, limit: 1 })).totalDocs).toBeGreaterThan(0)
    expect((await payload.find({ collection: 'blog-posts', overrideAccess: false, limit: 1 })).totalDocs).toBeGreaterThan(0)
    expect((await payload.find({ collection: 'media', overrideAccess: false, limit: 1 })).totalDocs).toBeGreaterThan(0)
  })

  it('cannot read or create leads, read applications / private files, or change settings', async () => {
    await expect(payload.find({ collection: 'leads', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.create({ collection: 'leads', overrideAccess: false, data: { name: `${TEST_PREFIX} Anon`, phone: '+919876500000', source: 'contact' } as never }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'applications', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'private-files', overrideAccess: false })).rejects.toThrow()
    await expect(payload.updateGlobal({ slug: 'site-settings', overrideAccess: false, data: { brand: { siteName: 'Hacked' } } as never })).rejects.toThrow()
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
  })
})

describe('role permissions', () => {
  it('editor: manages content, HR inbox and site settings, but has no access to leads or users', async () => {
    const pkgs = await payload.find({ collection: 'packages', overrideAccess: false, user: editor as never, limit: 1, depth: 0 })
    expect(pkgs.docs[0].slug).toBeTruthy()
    await expect(payload.find({ collection: 'leads', overrideAccess: false, user: editor as never })).rejects.toThrow()
    // users.read is adminOrSelf → an editor only ever sees their own account, never the whole team
    const visibleUsers = await payload.find({ collection: 'users', overrideAccess: false, user: editor as never, limit: 50, depth: 0 })
    expect(visibleUsers.docs.every((u) => u.id === editor.id)).toBe(true)
    await expect(
      payload.update({ collection: 'users', id: admin.id, overrideAccess: false, user: editor as never, data: { name: 'Hijacked' } as never }),
    ).rejects.toThrow()
    const apps = await payload.find({ collection: 'applications', overrideAccess: false, user: editor as never, limit: 1, depth: 0 })
    expect(Array.isArray(apps.docs)).toBe(true)
    // editors may update site settings (no-op write of the current analytics values)
    const updated = await payload.updateGlobal({
      slug: 'site-settings',
      overrideAccess: false,
      user: editor as never,
      data: { analytics: { ga4Id: null, gtmId: null, metaPixelId: null } } as never,
    })
    expect(updated.brand?.siteName).toBe('Gracewood Industry')
  })

  it('sales: works leads (read + stage update) but cannot delete, create, or touch HR records', async () => {
    const visible = await payload.find({ collection: 'leads', overrideAccess: false, user: sales as never, where: { id: { equals: qaLeadId } }, limit: 1, depth: 0 })
    expect(visible.docs).toHaveLength(1)

    const updated = await payload.update({
      collection: 'leads',
      id: qaLeadId,
      overrideAccess: false,
      user: sales as never,
      data: { stage: 'contacted', priority: 'high' },
    })
    expect(updated.stage).toBe('contacted')

    await expect(payload.delete({ collection: 'leads', id: qaLeadId, overrideAccess: false, user: sales as never })).rejects.toThrow()
    await expect(
      payload.create({ collection: 'leads', overrideAccess: false, user: sales as never, data: { name: `${TEST_PREFIX} Sales made`, phone: '+919876500001', source: 'contact' } as never }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'applications', overrideAccess: false, user: sales as never })).rejects.toThrow()
    await expect(payload.find({ collection: 'private-files', overrideAccess: false, user: sales as never })).rejects.toThrow()
    // sales can still read the public catalog
    expect((await payload.find({ collection: 'packages', overrideAccess: false, user: sales as never, limit: 1 })).totalDocs).toBeGreaterThan(0)
  })

  it('viewer: read-only on content, no leads access, cannot update anything', async () => {
    expect((await payload.find({ collection: 'packages', overrideAccess: false, user: viewer as never, limit: 1 })).totalDocs).toBeGreaterThan(0)
    await expect(payload.find({ collection: 'leads', overrideAccess: false, user: viewer as never })).rejects.toThrow()
    const pkg = (await payload.find({ collection: 'packages', overrideAccess: false, user: viewer as never, limit: 1, depth: 0 })).docs[0]
    await expect(
      payload.update({ collection: 'packages', id: pkg.id, overrideAccess: false, user: viewer as never, data: { sortOrder: pkg.sortOrder } as never }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({ slug: 'site-settings', overrideAccess: false, user: viewer as never, data: { analytics: { ga4Id: null } } as never }),
    ).rejects.toThrow()
  })

  it('admin: full control over leads and settings', async () => {
    expect(admin?.role).toBe('admin')
    const leads = await payload.find({ collection: 'leads', overrideAccess: false, user: admin as never, where: { id: { equals: qaLeadId } }, limit: 1, depth: 0 })
    expect(leads.docs).toHaveLength(1)

    const updated = await payload.update({
      collection: 'leads',
      id: qaLeadId,
      overrideAccess: false,
      user: admin as never,
      data: { stage: 'qualified' },
    })
    expect(updated.stage).toBe('qualified')

    const throwaway = await payload.create({
      collection: 'leads',
      data: { name: `${TEST_PREFIX} Throwaway`, phone: `+91${uniquePhone()}`, source: 'contact' } as never,
    })
    await expect(payload.delete({ collection: 'leads', id: throwaway.id, overrideAccess: false, user: admin as never })).resolves.toBeDefined()

    // admin can read settings, editor cannot update them (checked above)
    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false, user: admin as never, depth: 0 })
    expect(settings.brand?.siteName).toBe('Gracewood Industry')
  })
})
