import Link from 'next/link'
import type { AdminViewServerProps, CollectionSlug, Payload, Where } from 'payload'
import type { ReactNode } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Inbox,
  Layers,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Wrench,
} from 'lucide-react'

type Role = 'admin' | 'editor' | 'sales' | 'viewer'

type SessionUser = {
  id?: number | string
  name?: string | null
  email?: string | null
  role?: string | null
}

type LeadRow = {
  id: number | string
  name?: string | null
  phone?: string | null
  email?: string | null
  city?: string | null
  source?: string | null
  stage?: string | null
  priority?: string | null
  assignedTo?: unknown
  nextFollowUpAt?: string | null
  value?: number | null
  createdAt?: string | null
}

type PostRow = {
  id: number | string
  title?: string | null
  slug?: string | null
  excerpt?: string | null
  quickAnswer?: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  aiGenerated?: boolean | null
  seo?: { description?: string | null; title?: string | null } | null
}

type ApplicationRow = {
  id: number | string
  name?: string | null
  status?: string | null
  createdAt?: string | null
  job?: { title?: string | null } | number | string | null
}

type VisitorRow = {
  id: number | string
  visitorId?: string | null
  engagement?: string | null
  pageViewCount?: number | null
  city?: string | null
  landingPage?: string | null
  lastPage?: string | null
  lastSeenAt?: string | null
  estimateSummary?: string | null
  quizSummary?: string | null
  utmSource?: string | null
}

const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  editor: 'Content editor',
  sales: 'Sales desk',
  viewer: 'Read-only viewer',
}

const STAGE_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  consultation_scheduled: 'Cut-list review scheduled',
  proposal_sent: 'Proposal sent',
  won: 'Won',
  lost: 'Lost',
  junk: 'Junk',
  merged: 'Merged',
}

const SOURCE_LABELS: Record<string, string> = {
  free_estimate: 'Quote request',
  callback: 'Callback request',
  contact: 'Contact form',
  package_enquiry: 'Package enquiry',
  product_enquiry: 'Product enquiry',
  project_enquiry: 'Project enquiry',
  estimate: 'Instant estimate',
  style_quiz: 'Finish finder',
  phone: 'Phone call',
  whatsapp: 'WhatsApp',
  walkin: 'Walk-in',
  careers: 'Careers',
  other: 'Other',
}

const APPLICATION_STATUS: Record<string, string> = {
  new: 'New',
  screening: 'Screening',
  interview: 'Interview',
  offered: 'Offered',
  hired: 'Hired',
  rejected: 'Rejected',
}

const TERMINAL_STAGES = new Set(['won', 'lost', 'junk', 'merged'])

function roleOf(value: string | null | undefined): Role {
  if (value === 'admin' || value === 'editor' || value === 'sales' || value === 'viewer') return value
  return 'viewer'
}

function greetingForNow() {
  const hour = Number(
    new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()),
  )
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

async function currentTimestamp() {
  return Date.now()
}

function formatDateTime(value?: string | null) {
  if (!value) return 'Not set'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not set'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(date)
}

function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
}

function initialsOf(name?: string | null, email?: string | null) {
  const source = (name || email || 'Gracewood team').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return source.slice(0, 2).toUpperCase()
}

async function countSafe(payload: Payload, collection: CollectionSlug, user: unknown, where?: Where) {
  try {
    const result = await payload.count({
      collection,
      where,
      overrideAccess: false,
      user: user as never,
    })
    return result.totalDocs
  } catch {
    return 0
  }
}

function MetricBar({
  label,
  value,
  total,
  href,
}: {
  label: string
  value: number
  total: number
  href: string
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0
  const complete = total > 0 && value >= total
  return (
    <Link href={href} className="gw-dash-meter">
      <span className="gw-dash-meter__top">
        <span className="gw-dash-meter__label">{label}</span>
        <span className="gw-dash-meter__value">
          {value}/{total}
        </span>
      </span>
      <span className="gw-dash-meter__track" aria-hidden="true">
        <span
          className={complete ? 'gw-dash-meter__fill gw-dash-meter__fill--ok' : 'gw-dash-meter__fill'}
          style={{ width: `${pct}%` }}
        />
      </span>
    </Link>
  )
}

export async function AdminDashboard(props: AdminViewServerProps) {
  const { payload } = props
  const requestUser = props.initPageResult?.req?.user as SessionUser | null | undefined
  const sessionUser = (requestUser ?? (props.user as SessionUser | null | undefined)) ?? null
  const role = roleOf(sessionUser?.role)
  const roleLabel = ROLE_LABELS[role]
  const canLeads = role === 'admin' || role === 'sales'
  const canVisitors = role === 'admin'
  const canApps = role === 'admin' || role === 'editor'
  const canEdit = role === 'admin' || role === 'editor'
  const canSettings = role === 'admin' || role === 'editor'
  const userKey = sessionUser as unknown
  const siteUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
  const now = await currentTimestamp()

  const [
    productsCount,
    packagesCount,
    servicesCount,
    projectsCount,
    mediaCount,
    publishedCount,
    draftCount,
    activeJobsCount,
    missingAltCount,
    appsTotal,
    appsNew,
    leadsRes,
    appsRes,
    publishedRes,
    draftsRes,
  ] = await Promise.all([
    countSafe(payload, 'products', userKey),
    countSafe(payload, 'packages', userKey),
    countSafe(payload, 'services', userKey),
    countSafe(payload, 'projects', userKey),
    countSafe(payload, 'media', userKey),
    countSafe(payload, 'blog-posts', userKey, { _status: { equals: 'published' } }),
    countSafe(payload, 'blog-posts', userKey, { _status: { equals: 'draft' } }),
    countSafe(payload, 'jobs', userKey, { isActive: { equals: true } }),
    countSafe(payload, 'media', userKey, {
      or: [{ alt: { exists: false } }, { alt: { equals: '' } }],
    } as Where),
    canApps ? countSafe(payload, 'applications', userKey) : Promise.resolve(0),
    canApps ? countSafe(payload, 'applications', userKey, { status: { equals: 'new' } }) : Promise.resolve(0),
    canLeads
      ? payload
          .find({
            collection: 'leads',
            limit: 1000,
            sort: '-createdAt',
            depth: 0,
            overrideAccess: false,
            user: userKey as never,
          })
          .catch(() => null)
      : Promise.resolve(null),
    canApps
      ? payload
          .find({
            collection: 'applications',
            limit: 5,
            sort: '-createdAt',
            depth: 1,
            overrideAccess: false,
            user: userKey as never,
          })
          .catch(() => null)
      : Promise.resolve(null),
    payload
      .find({
        collection: 'blog-posts',
        where: { _status: { equals: 'published' } },
        limit: 200,
        sort: '-publishedAt',
        depth: 0,
        overrideAccess: false,
        user: userKey as never,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'blog-posts',
        where: { _status: { equals: 'draft' } },
        limit: 5,
        sort: '-updatedAt',
        depth: 0,
        overrideAccess: false,
        user: userKey as never,
      })
      .catch(() => null),
  ])

  // Anonymous first-party visitor analytics — admin-only (collections enforce the same access).
  const visitorsTodayStart = new Date(
    `${new Date(now).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}T00:00:00+05:30`,
  ).toISOString()
  const visitorsWeekStart = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString()
  const [visitorsTodayRes, visitorsWeekRes, hotVisitorsRes] = canVisitors
    ? await Promise.all([
        payload
          .count({
            collection: 'visitor-sessions',
            where: { lastSeenAt: { greater_than: visitorsTodayStart } },
            overrideAccess: false,
            user: userKey as never,
          })
          .catch(() => null),
        payload
          .count({
            collection: 'visitor-sessions',
            where: { lastSeenAt: { greater_than: visitorsWeekStart } },
            overrideAccess: false,
            user: userKey as never,
          })
          .catch(() => null),
        payload
          .find({
            collection: 'visitor-sessions',
            where: { engagement: { in: ['hot', 'warm'] } },
            sort: '-lastSeenAt',
            limit: 5,
            depth: 0,
            overrideAccess: false,
            user: userKey as never,
          })
          .catch(() => null),
      ])
    : [null, null, null]
  const visitorsToday = visitorsTodayRes?.totalDocs ?? 0
  const visitorsWeek = visitorsWeekRes?.totalDocs ?? 0
  const hotVisitors = ((hotVisitorsRes?.docs || []) as unknown as VisitorRow[]).filter(Boolean)
  const hotVisitorCount = hotVisitorsRes?.totalDocs ?? hotVisitors.length

  const leads = ((leadsRes?.docs || []) as unknown as LeadRow[]).filter(Boolean)
  const openLeads = leads.filter((lead) => !TERMINAL_STAGES.has(lead.stage || 'new'))
  const newLeads = leads.filter((lead) => (lead.stage || 'new') === 'new')
  const overdueLeads = openLeads.filter(
    (lead) => Boolean(lead.nextFollowUpAt) && new Date(lead.nextFollowUpAt as string).getTime() < now,
  )
  const unassignedLeads = openLeads.filter((lead) => !lead.assignedTo)
  const recentLeads = leads.slice(0, 5)
  const leadsTotal = leadsRes?.totalDocs ?? leads.length
  const wonValue = leads
    .filter((lead) => lead.stage === 'won')
    .reduce((sum, lead) => sum + (typeof lead.value === 'number' ? lead.value : 0), 0)

  const applications = (appsRes?.docs || []) as unknown as ApplicationRow[]
  const publishedPosts = (publishedRes?.docs || []) as unknown as PostRow[]
  const draftPosts = (draftsRes?.docs || []) as unknown as PostRow[]
  const quickAnswers = publishedPosts.filter((post) => Boolean(post.quickAnswer?.trim())).length
  const metaDescriptions = publishedPosts.filter(
    (post) => Boolean(post.seo?.description?.trim()) || Boolean(post.excerpt?.trim()),
  ).length
  const seoIssues = Math.max(0, publishedCount - quickAnswers) + Math.max(0, publishedCount - metaDescriptions) + missingAltCount

  const firstName = (sessionUser?.name || sessionUser?.email || 'team').split(/[\s@]/)[0]
  const greeting = greetingForNow()

  const kpis: {
    label: string
    value: string | number
    note: string
    href: string
    icon: ReactNode
    tone?: 'attention' | 'good'
  }[] = []

  if (canLeads) {
    kpis.push({
      label: 'New leads',
      value: newLeads.length,
      note: `${leadsTotal} total · ${openLeads.length} open · ${unassignedLeads.length} unassigned`,
      href: '/admin/collections/leads',
      icon: <Inbox className="gw-dash-ico" aria-hidden="true" />,
      tone: newLeads.length > 0 ? 'attention' : undefined,
    })
    kpis.push({
      label: 'Follow-ups due',
      value: overdueLeads.length,
      note: overdueLeads.length > 0 ? 'Leads past their next follow-up time' : 'Nothing overdue right now',
      href: '/admin/collections/leads',
      icon: <CalendarClock className="gw-dash-ico" aria-hidden="true" />,
      tone: overdueLeads.length > 0 ? 'attention' : 'good',
    })
  }
  if (canVisitors) {
    kpis.push({
      label: 'Anonymous visitors',
      value: visitorsWeek,
      note: `${visitorsToday} today · ${hotVisitorCount} hot/warm sessions · admin-only`,
      href: '/admin/collections/visitor-sessions',
      icon: <Activity className="gw-dash-ico" aria-hidden="true" />,
    })
  }
  if (canApps) {
    kpis.push({
      label: 'Job applications',
      value: appsNew,
      note: `${appsTotal} total received · ${activeJobsCount} active job openings`,
      href: '/admin/collections/applications',
      icon: <UserPlus className="gw-dash-ico" aria-hidden="true" />,
      tone: appsNew > 0 ? 'attention' : undefined,
    })
  }
  kpis.push({
    label: 'Published guides',
    value: publishedCount,
    note: draftCount > 0 ? `${draftCount} draft${draftCount === 1 ? '' : 's'} waiting for review` : 'No drafts pending',
    href: '/admin/collections/blog-posts',
    icon: <BookOpen className="gw-dash-ico" aria-hidden="true" />,
  })
  kpis.push({
    label: 'Catalog items',
    value: productsCount,
    note: `${packagesCount} packages · ${servicesCount} services · ${projectsCount} case studies`,
    href: '/admin/collections/products',
    icon: <Layers className="gw-dash-ico" aria-hidden="true" />,
  })
  kpis.push({
    label: 'SEO & GEO readiness',
    value: seoIssues === 0 ? 'Clear' : `${seoIssues} to check`,
    note: `${quickAnswers}/${publishedCount} guides have a quick answer · ${mediaCount - missingAltCount}/${mediaCount} images have alt text`,
    href: `${siteUrl}/llms.txt`,
    icon: <Search className="gw-dash-ico" aria-hidden="true" />,
    tone: seoIssues === 0 ? 'good' : undefined,
  })

  const technicalChecks: { label: string; detail: string; href?: string; external?: boolean }[] = [
    {
      label: 'robots.txt',
      detail: 'Allows public pages and AI answer-engine crawlers; blocks admin, API, search and thank-you pages.',
      href: `${siteUrl}/robots.txt`,
      external: true,
    },
    {
      label: 'sitemap.xml',
      detail: 'Dynamic sitemap for published pages, catalog, trade guides and the single Nagercoil factory.',
      href: `${siteUrl}/sitemap.xml`,
      external: true,
    },
    {
      label: 'llms.txt',
      detail: 'Answer-engine summary map with live packages, rates, components, services and service areas.',
      href: `${siteUrl}/llms.txt`,
      external: true,
    },
    {
      label: 'llms-full.txt',
      detail: 'Full plain-text corpus built for citations in ChatGPT, Perplexity, Gemini and Claude answers.',
      href: `${siteUrl}/llms-full.txt`,
      external: true,
    },
    {
      label: 'RSS feed',
      detail: 'Trade guides feed at /feed.xml with canonical links and article descriptions.',
      href: `${siteUrl}/feed.xml`,
      external: true,
    },
    {
      label: 'Structured data',
      detail: 'Organization, LocalBusiness, Service, Product, Offer, Article, FAQ and Breadcrumb JSON-LD on public pages.',
    },
    {
      label: 'Metadata',
      detail: 'Unique titles, canonical URLs, Open Graph and Twitter cards; search and admin pages are noindex.',
    },
  ]

  const quickActions: { label: string; href: string; icon: ReactNode; external?: boolean }[] = []
  if (canLeads) quickActions.push({ label: 'Open enquiry desk', href: '/admin/collections/leads', icon: <Inbox className="gw-dash-ico" aria-hidden="true" /> })
  if (canEdit) {
    quickActions.push({ label: 'New blog post', href: '/admin/collections/blog-posts/create', icon: <Plus className="gw-dash-ico" aria-hidden="true" /> })
    quickActions.push({ label: 'New project', href: '/admin/collections/projects/create', icon: <Briefcase className="gw-dash-ico" aria-hidden="true" /> })
    quickActions.push({ label: 'New product', href: '/admin/collections/products/create', icon: <Package className="gw-dash-ico" aria-hidden="true" /> })
    quickActions.push({ label: 'Upload media', href: '/admin/collections/media/create', icon: <ImageIcon className="gw-dash-ico" aria-hidden="true" /> })
  }
  if (canSettings) quickActions.push({ label: 'Site & SEO settings', href: '/admin/globals/site-settings', icon: <Settings className="gw-dash-ico" aria-hidden="true" /> })
  quickActions.push({ label: 'Home page builder', href: '/admin/globals/home-page', icon: <Sparkles className="gw-dash-ico" aria-hidden="true" /> })
  quickActions.push({ label: 'Open live website', href: siteUrl, icon: <ExternalLink className="gw-dash-ico" aria-hidden="true" />, external: true })

  const shortcuts: { title: string; note: string; links: { label: string; href: string }[] }[] = [
    {
      title: 'Content',
      note: 'Pages, guides, projects and media',
      links: [
        { label: 'Pages', href: '/admin/collections/pages' },
        { label: 'Blog posts', href: '/admin/collections/blog-posts' },
        { label: 'Projects', href: '/admin/collections/projects' },
        { label: 'Gallery albums', href: '/admin/collections/gallery-albums' },
        { label: 'Testimonials', href: '/admin/collections/testimonials' },
        { label: 'Videos', href: '/admin/collections/videos' },
        { label: 'FAQs', href: '/admin/collections/faqs' },
        { label: 'Media', href: '/admin/collections/media' },
        { label: 'Home page', href: '/admin/globals/home-page' },
      ],
    },
    {
      title: 'Catalog',
      note: 'Packages, components and services',
      links: [
        { label: 'Packages', href: '/admin/collections/packages' },
        { label: 'Product categories', href: '/admin/collections/product-categories' },
        { label: 'Products', href: '/admin/collections/products' },
        { label: 'Services', href: '/admin/collections/services' },
        { label: 'Estimator settings', href: '/admin/globals/estimator-settings' },
      ],
    },
    {
      title: 'CRM & HR',
      note: 'Enquiries, activities, jobs and applications',
      links: [
        { label: 'Leads', href: '/admin/collections/leads' },
        { label: 'Lead activities', href: '/admin/collections/lead-activities' },
        { label: 'Jobs', href: '/admin/collections/jobs' },
        { label: 'Applications', href: '/admin/collections/applications' },
        { label: 'Cover letters and CV files', href: '/admin/collections/private-files' },
      ],
    },
    ...(canVisitors
      ? [
          {
            title: 'Analytics',
            note: 'Anonymous visitor journeys, saved drafts and click events',
            links: [
              { label: 'Visitor sessions', href: '/admin/collections/visitor-sessions' },
              { label: 'Tracking events', href: '/admin/collections/tracking-events' },
            ],
          },
        ]
      : []),
    {
      title: 'Factory & settings',
      note: 'Location, SEO defaults, redirects and team',
      links: [
        { label: 'Locations', href: '/admin/collections/locations' },
        { label: 'Showrooms', href: '/admin/collections/showrooms' },
        { label: 'Site settings', href: '/admin/globals/site-settings' },
        { label: 'Lead settings', href: '/admin/globals/lead-settings' },
        { label: 'AI agent settings', href: '/admin/globals/agent-settings' },
        { label: 'Redirects', href: '/admin/collections/redirects' },
        { label: 'Users', href: '/admin/collections/users' },
      ],
    },
  ]

  const hiddenShortcutHrefs = new Set<string>()
  if (!canLeads) {
    hiddenShortcutHrefs.add('/admin/collections/leads')
    hiddenShortcutHrefs.add('/admin/collections/lead-activities')
  }
  if (!canApps) {
    hiddenShortcutHrefs.add('/admin/collections/applications')
    hiddenShortcutHrefs.add('/admin/collections/private-files')
  }
  const visibleShortcuts = shortcuts
    .map((group) => ({ ...group, links: group.links.filter((link) => !hiddenShortcutHrefs.has(link.href)) }))
    .filter((group) => group.links.length > 0)

  return (
    <main className="gw-dash">
      <section className="gw-dash-hero">
        <div className="gw-dash-hero__main">
          <p className="gw-dash-kicker">
            <span className="gw-dash-kicker__dot" aria-hidden="true" />
            Gracewood operations desk
          </p>
          <h1>
            {greeting}, {firstName}.
          </h1>
          <p className="gw-dash-lede">
            Manage trade enquiries, the machined component catalogue, trade guides and SEO readiness from one desk.
            Customers bring the cut list, your team runs the machines.
          </p>
          <div className="gw-dash-hero__actions">
            {canLeads ? (
              <Link href="/admin/collections/leads" className="gw-dash-btn gw-dash-btn--primary">
                <Inbox className="gw-dash-ico" aria-hidden="true" />
                Open enquiry desk
                <ArrowUpRight className="gw-dash-ico" aria-hidden="true" />
              </Link>
            ) : null}
            <Link href="/admin/collections/blog-posts" className="gw-dash-btn">
              <BookOpen className="gw-dash-ico" aria-hidden="true" />
              Review trade guides
            </Link>
            <a href={siteUrl} target="_blank" rel="noreferrer" className="gw-dash-btn gw-dash-btn--ghost">
              <Globe className="gw-dash-ico" aria-hidden="true" />
              View live site
              <ExternalLink className="gw-dash-ico" aria-hidden="true" />
            </a>
          </div>
        </div>
        <aside className="gw-dash-profile">
          <div className="gw-dash-profile__head">
            <span className="gw-dash-avatar" aria-hidden="true">
              {initialsOf(sessionUser?.name, sessionUser?.email)}
            </span>
            <div>
              <strong>{sessionUser?.name || 'Gracewood team'}</strong>
              <span>
                {roleLabel}
                {sessionUser?.email ? ` · ${sessionUser.email}` : ''}
              </span>
            </div>
          </div>
          <dl className="gw-dash-profile__facts">
            <div>
              <dt>Factory &amp; pickup point</dt>
              <dd>Chettikulam, Nagercoil</dd>
            </div>
            <div>
              <dt>Public site</dt>
              <dd>
                <a href={siteUrl} target="_blank" rel="noreferrer">
                  {siteUrl.replace(/^https?:\/\//, '')}
                </a>
              </dd>
            </div>
            <div>
              <dt>Active job openings</dt>
              <dd>{activeJobsCount}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="gw-dash-kpis" aria-label="Admin overview">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className={`gw-dash-kpi${kpi.tone === 'attention' ? ' gw-dash-kpi--attention' : ''}${kpi.tone === 'good' ? ' gw-dash-kpi--good' : ''}`}
            {...(kpi.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
          >
            <span className="gw-dash-kpi__icon">{kpi.icon}</span>
            <span className="gw-dash-kpi__label">{kpi.label}</span>
            <span className="gw-dash-kpi__value">{kpi.value}</span>
            <span className="gw-dash-kpi__note">{kpi.note}</span>
          </Link>
        ))}
      </section>

      <div className="gw-dash-grid">
        <div className="gw-dash-col">
          {canLeads ? (
            <section className="gw-dash-panel">
              <header className="gw-dash-panel__head">
                <div>
                  <p className="gw-dash-panel__eyebrow">CRM · Enquiry desk</p>
                  <h2>Recent trade enquiries</h2>
                </div>
                <Link href="/admin/collections/leads" className="gw-dash-link">
                  View all <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </header>
              {recentLeads.length ? (
                <div className="gw-dash-list">
                  {recentLeads.map((lead) => {
                    const stage = lead.stage || 'new'
                    return (
                      <Link
                        key={lead.id}
                        href={`/admin/collections/leads/${lead.id}`}
                        className="gw-dash-lead"
                      >
                        <span className="gw-dash-lead__main">
                          <strong>{lead.name || 'Unnamed enquiry'}</strong>
                          <span>{[lead.phone, lead.city].filter(Boolean).join(' · ') || 'No phone or city yet'}</span>
                        </span>
                        <span className="gw-dash-lead__meta">
                          <span className={`gw-dash-pill gw-dash-pill--${stage}`}>{STAGE_LABELS[stage] || stage}</span>
                          <span className="gw-dash-lead__source">
                            {SOURCE_LABELS[lead.source || ''] || 'Website enquiry'}
                            {lead.createdAt ? ` · ${formatDateTime(lead.createdAt)}` : ''}
                          </span>
                        </span>
                        <ChevronRight className="gw-dash-ico gw-dash-lead__chev" aria-hidden="true" />
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="gw-dash-empty">
                  <Inbox className="gw-dash-empty__ico" aria-hidden="true" />
                  <div>
                    <strong>No enquiries yet</strong>
                    <p>New quote requests and callback forms from the website land here automatically.</p>
                  </div>
                </div>
              )}
              <footer className="gw-dash-panel__foot">
                <span>
                  <ShieldCheck className="gw-dash-ico" aria-hidden="true" />
                  {openLeads.length} open · {unassignedLeads.length} unassigned
                  {wonValue > 0 ? ` · ${formatINR(wonValue)} won` : ''}
                </span>
                <Link href="/admin/collections/lead-activities" className="gw-dash-link">
                  Activity log <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </footer>
            </section>
          ) : (
            <section className="gw-dash-panel">
              <header className="gw-dash-panel__head">
                <div>
                  <p className="gw-dash-panel__eyebrow">Content · Trade guides</p>
                  <h2>Latest published guides</h2>
                </div>
                <Link href="/admin/collections/blog-posts" className="gw-dash-link">
                  View all <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </header>
              {publishedPosts.length ? (
                <div className="gw-dash-list">
                  {publishedPosts.slice(0, 5).map((post) => (
                    <Link key={post.id} href={`/admin/collections/blog-posts/${post.id}`} className="gw-dash-guide">
                      <span className="gw-dash-guide__icon">
                        <FileText className="gw-dash-ico" aria-hidden="true" />
                      </span>
                      <span className="gw-dash-guide__main">
                        <strong>{post.title || 'Untitled guide'}</strong>
                        <span>{post.publishedAt ? formatDateTime(post.publishedAt) : 'Published'}</span>
                      </span>
                      <ChevronRight className="gw-dash-ico gw-dash-lead__chev" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="gw-dash-empty">
                  <BookOpen className="gw-dash-empty__ico" aria-hidden="true" />
                  <div>
                    <strong>No published guides yet</strong>
                    <p>Publish practical CNC job-work guides to build search and AI answer visibility.</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {canVisitors ? (
            <section className="gw-dash-panel">
              <header className="gw-dash-panel__head">
                <div>
                  <p className="gw-dash-panel__eyebrow">Analytics · Anonymous journeys</p>
                  <h2>Hot anonymous visitors</h2>
                </div>
                <Link href="/admin/collections/visitor-sessions" className="gw-dash-link">
                  All sessions <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </header>
              {hotVisitors.length ? (
                <div className="gw-dash-list">
                  {hotVisitors.map((visitor) => {
                    const engagement = visitor.engagement === 'hot' ? 'hot' : visitor.engagement === 'lead' ? 'lead' : 'warm'
                    const summary = visitor.estimateSummary || visitor.quizSummary
                    const metaParts = [
                      visitor.city,
                      `${visitor.pageViewCount || 0} page${(visitor.pageViewCount || 0) === 1 ? '' : 's'}`,
                      visitor.lastSeenAt ? formatDateTime(visitor.lastSeenAt) : null,
                    ].filter(Boolean)
                    return (
                      <Link
                        key={visitor.id}
                        href={`/admin/collections/visitor-sessions/${visitor.id}`}
                        className="gw-dash-lead"
                      >
                        <span className="gw-dash-lead__main">
                          <strong>{visitor.lastPage || visitor.landingPage || 'Anonymous visitor'}</strong>
                          <span>
                            {summary ||
                              `Landed on ${visitor.landingPage || '/'}${visitor.utmSource ? ` · ${visitor.utmSource}` : ''}`}
                          </span>
                        </span>
                        <span className="gw-dash-lead__meta">
                          <span className={`gw-dash-pill gw-dash-pill--visitor-${engagement}`}>
                            {engagement === 'lead' ? 'Lead' : engagement[0].toUpperCase() + engagement.slice(1)}
                          </span>
                          <span className="gw-dash-lead__source">{metaParts.join(' · ')}</span>
                        </span>
                        <ChevronRight className="gw-dash-ico gw-dash-lead__chev" aria-hidden="true" />
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="gw-dash-empty">
                  <Activity className="gw-dash-empty__ico" aria-hidden="true" />
                  <div>
                    <strong>No visitor activity captured yet</strong>
                    <p>
                      Page views, WhatsApp/call clicks and silently saved calculator or finish-finder drafts appear here
                      automatically — admin-only.
                    </p>
                  </div>
                </div>
              )}
              <footer className="gw-dash-panel__foot">
                <span>
                  <ShieldCheck className="gw-dash-ico" aria-hidden="true" />
                  Anonymous first-party data · admin-only
                </span>
                <Link href="/admin/collections/tracking-events" className="gw-dash-link">
                  Event log <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </footer>
            </section>
          ) : null}

          {canEdit ? (
            <section className="gw-dash-panel">
              <header className="gw-dash-panel__head">
                <div>
                  <p className="gw-dash-panel__eyebrow">Content · Review queue</p>
                  <h2>Drafts waiting for review</h2>
                </div>
                <Link href="/admin/collections/blog-posts" className="gw-dash-link">
                  All posts <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </header>
              {draftPosts.length ? (
                <div className="gw-dash-list">
                  {draftPosts.map((post) => (
                    <Link key={post.id} href={`/admin/collections/blog-posts/${post.id}`} className="gw-dash-guide">
                      <span className="gw-dash-guide__icon">
                        <FileText className="gw-dash-ico" aria-hidden="true" />
                      </span>
                      <span className="gw-dash-guide__main">
                        <strong>{post.title || 'Untitled draft'}</strong>
                        <span>
                          {post.aiGenerated ? 'AI draft' : 'Draft'} · Updated {formatDateTime(post.updatedAt)}
                        </span>
                      </span>
                      <ChevronRight className="gw-dash-ico gw-dash-lead__chev" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="gw-dash-empty">
                  <CheckCircle2 className="gw-dash-empty__ico" aria-hidden="true" />
                  <div>
                    <strong>No drafts waiting</strong>
                    <p>
                      Daily AI drafts and manual drafts appear here for review before they go live. Total drafts:{' '}
                      {draftCount}.
                    </p>
                  </div>
                </div>
              )}
            </section>
          ) : null}

          {canApps ? (
            <section className="gw-dash-panel">
              <header className="gw-dash-panel__head">
                <div>
                  <p className="gw-dash-panel__eyebrow">HR · Hiring</p>
                  <h2>Recent job applications</h2>
                </div>
                <Link href="/admin/collections/applications" className="gw-dash-link">
                  View all <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                </Link>
              </header>
              {applications.length ? (
                <div className="gw-dash-list">
                  {applications.map((application) => {
                    const status = application.status || 'new'
                    const jobTitle =
                      application.job && typeof application.job === 'object' && 'title' in application.job
                        ? application.job.title || 'Shop-floor role'
                        : 'Shop-floor role'
                    return (
                      <Link
                        key={application.id}
                        href={`/admin/collections/applications/${application.id}`}
                        className="gw-dash-guide"
                      >
                        <span className="gw-dash-guide__icon">
                          <UserPlus className="gw-dash-ico" aria-hidden="true" />
                        </span>
                        <span className="gw-dash-guide__main">
                          <strong>{application.name || 'Unnamed applicant'}</strong>
                          <span>
                            {jobTitle} · {formatDateTime(application.createdAt)}
                          </span>
                        </span>
                        <span className={`gw-dash-pill gw-dash-pill--app-${status}`}>
                          {APPLICATION_STATUS[status] || status}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="gw-dash-empty">
                  <Users className="gw-dash-empty__ico" aria-hidden="true" />
                  <div>
                    <strong>No applications yet</strong>
                    <p>Candidates applying from the careers pages appear here with their CV for review.</p>
                  </div>
                </div>
              )}
            </section>
          ) : null}
        </div>

        <div className="gw-dash-col gw-dash-col--side">
          <section className="gw-dash-panel gw-dash-panel--seo">
            <header className="gw-dash-panel__head">
              <div>
                <p className="gw-dash-panel__eyebrow">Search &amp; AI answers</p>
                <h2>SEO &amp; GEO desk</h2>
              </div>
              <span className={`gw-dash-status${seoIssues === 0 ? ' gw-dash-status--ok' : ''}`}>
                {seoIssues === 0 ? <CheckCircle2 className="gw-dash-ico" aria-hidden="true" /> : <CircleAlert className="gw-dash-ico" aria-hidden="true" />}
                {seoIssues === 0 ? 'Ready' : `${seoIssues} to check`}
              </span>
            </header>

            <div className="gw-dash-seo-block">
              <p className="gw-dash-subhead">Editorial readiness</p>
              <div className="gw-dash-meters">
                <MetricBar
                  label="Published guides with a quick answer"
                  value={quickAnswers}
                  total={publishedCount}
                  href="/admin/collections/blog-posts"
                />
                <MetricBar
                  label="Published guides with meta description or excerpt"
                  value={metaDescriptions}
                  total={publishedCount}
                  href="/admin/collections/blog-posts"
                />
                <MetricBar
                  label="Media files with alt text"
                  value={Math.max(0, mediaCount - missingAltCount)}
                  total={mediaCount}
                  href="/admin/collections/media"
                />
              </div>
            </div>

            <div className="gw-dash-seo-block">
              <p className="gw-dash-subhead">Technical checks live on site</p>
              <ul className="gw-dash-checks">
                {technicalChecks.map((check) => (
                  <li key={check.label} className="gw-dash-check">
                    <CheckCircle2 className="gw-dash-check__ico gw-dash-ico" aria-hidden="true" />
                    <span className="gw-dash-check__body">
                      <span className="gw-dash-check__label">{check.label}</span>
                      <span className="gw-dash-check__detail">{check.detail}</span>
                    </span>
                    {check.href ? (
                      <a
                        href={check.href}
                        target={check.external ? '_blank' : undefined}
                        rel={check.external ? 'noreferrer' : undefined}
                        className="gw-dash-check__link"
                        aria-label={`Open ${check.label}`}
                      >
                        <ExternalLink className="gw-dash-ico" aria-hidden="true" />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="gw-dash-panel">
            <header className="gw-dash-panel__head">
              <div>
                <p className="gw-dash-panel__eyebrow">Shortcuts</p>
                <h2>Quick actions</h2>
              </div>
            </header>
            <div className="gw-dash-actions">
              {quickActions.map((action) =>
                action.external ? (
                  <a key={action.label} href={action.href} target="_blank" rel="noreferrer" className="gw-dash-action">
                    {action.icon}
                    <span>{action.label}</span>
                  </a>
                ) : (
                  <Link key={action.label} href={action.href} className="gw-dash-action">
                    {action.icon}
                    <span>{action.label}</span>
                  </Link>
                ),
              )}
            </div>
          </section>

          <section className="gw-dash-panel gw-dash-panel--note">
            <div className="gw-dash-note">
              <span className="gw-dash-note__ico">
                <ShieldCheck className="gw-dash-ico" aria-hidden="true" />
              </span>
              <div>
                <strong>Admin access stays private</strong>
                <p>
                  <code>/admin</code> is blocked in <code>robots.txt</code>, marked <code>noindex, nofollow</code> and
                  kept out of the sitemap. Public pages carry canonical metadata, JSON-LD, llms.txt and llms-full.txt.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="gw-dash-shortcuts" aria-label="All admin areas">
        {visibleShortcuts.map((group) => (
          <div key={group.title} className="gw-dash-shortcut">
            <div className="gw-dash-shortcut__head">
              <span className="gw-dash-shortcut__ico">
                {group.title === 'Content' ? (
                  <FolderOpen className="gw-dash-ico" aria-hidden="true" />
                ) : group.title === 'Catalog' ? (
                  <Package className="gw-dash-ico" aria-hidden="true" />
                ) : group.title === 'CRM & HR' ? (
                  <Users className="gw-dash-ico" aria-hidden="true" />
                ) : group.title === 'Analytics' ? (
                  <Activity className="gw-dash-ico" aria-hidden="true" />
                ) : (
                  <Wrench className="gw-dash-ico" aria-hidden="true" />
                )}
              </span>
              <div>
                <h2>{group.title}</h2>
                <p>{group.note}</p>
              </div>
            </div>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    {link.label}
                    <ChevronRight className="gw-dash-ico" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  )
}
