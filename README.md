# Gracewood Industry

Trade-only CNC job work and panel processing in Nagercoil, Tamil Nadu: cold press lamination, CNC nesting and cutting, edge banding, side boring and quality-checked packing for carpenters, kitchen and wardrobe studios, interior makers and fit-out contractors.

> **Status:** CNC job-work repositioning implemented: full public website, Payload CMS admin, lead CRM, job-work estimator, finish finder, SEO (schema, sitemaps, redirects), machine photography, shop-floor videos and Docker/VPS deployment files.

## Languages

- **English (default, unprefixed URLs), Tamil (`/ta`), Hindi (`/hi`)** — every public page, CMS record, blog post and form label is translated automatically in the browser with bundled dictionaries in `public/i18n/`. Bundled strings are generated once with `npm run i18n:build` (requires the local dev server and the configured AI Agent LLM) and new strings fall back to the cached `/api/translate` endpoint (LLM + `translations` collection). New AI-published blog posts are pre-warmed in both languages.

## What's inside

- **Public website**: home, package offers + room-by-room detail pages, 3-level product catalog (rooms → types → models), projects with before/after case studies, faceted gallery, **video gallery (YouTube, lazy player)**, testimonials listing + **detail pages**, blog with categories + **site-wide search**, single **Nagercoil factory & pickup point** hub + visit page (pickup/delivery service-area coverage, no duplicate city branch pages), **Design ’N’ Build** page, factory/quality page, services, about, **referral & partner programme**, careers with CV applications, contact, FAQ, HTML sitemap, RSS feed: all fully responsive from 360 px phones to wide desktops
- **7 upgrades over D'LIFE**
  1. **Instant Estimate + Build-My-Package + EMI** (`/estimate`): pick a package, home size and city, add/remove items live, copy a shareable estimate link, WhatsApp handoff
  2. **WhatsApp-first lead engine**: contextual prefilled messages, tracked CTA clicks, reply-time promise, spam protection (Turnstile + honeypot + rate limit)
  3. **Style quiz → lookbook** (`/style-quiz`): 6 questions, 6 styles, matching projects, shareable result
  4. **Verified proof stack**: testimonials tied to delivered projects with verified badge, project case studies, trust stats register
  5. **SEO engine**: per-template JSON-LD `@graph` (Organization, Product/Offer, Service, LocalBusiness, FAQPage, Article, JobPosting, BreadcrumbList), dynamic sitemap, robots, legacy redirects
  6. **Single-branch location strategy**: one Nagercoil factory & pickup point (LocalBusiness schema + map) with delivery service-areas shown as coverage zones, not branches
  7. **Performance & accessibility**: next/image AVIF/WebP, dynamic server rendering, reduced-motion support, keyboard-accessible lightbox/accordion/slider, semantic landmarks & skip link
- **Admin & CRM** (`/admin`): Branded Payload CMS 3 operations desk with roles (admin, editor, sales, viewer): custom warm-wood login and role-aware dashboard showing enquiry KPIs, follow-ups due, duplicate-safe recent leads, draft review queue, hiring applications, SEO/GEO readiness checks, quick actions and shortcuts to every collection. Includes content collections, media library, packages/catalog, locations, leads pipeline (stages, priority, tags, assignment, follow-ups, activities, attribution, consent, duplicate detection, CSV-friendly admin), applications inbox with private CV storage. Blog and page rich text supports shared content blocks (Callout box, Key takeaways, Image with caption, Pull quote, CTA banner) from the editor toolbar or `/` menu
- **Lead API** (`POST /api/leads`): Zod validation, Turnstile verification (optional), rate limiting, Indian phone normalisation, duplicate detection, team email + auto-reply via Resend (log-only if not configured)
- **Daily content agent** (`src/agent/`, [guide](docs/CONTENT-AGENT.md)): researches live web signals with a Nagercoil / Kanyakumari trade focus, writes a human-toned blog post, sources real workshop photos internet-first for free (Openverse, then Wikimedia Commons, then the Gracewood photo library; credits/licenses stored in admin only and not shown on posts), and **auto-publishes by default** (set `AGENT_AUTO_PUBLISH=false` to save drafts instead) marked `AI generated` with staff-only research sources. Edit or unpublish in `/admin`; every pipeline run is logged in **Agent Runs**. Twice-daily 06:00 & 18:00 IST slots are handled by a **self-healing in-app scheduler** (catches up today's missed due slots oldest-first, retries failures with backoff; Postgres slot lock + persisted slot key prevent duplicates), with GitHub Actions (`.github/workflows/daily-blog.yml`) as a backup trigger and protected `POST /api/agent/daily` for manual runs
- **Seed script**: admin user, settings, 3 packages with room-by-room inclusions, 6 rooms / 24 types / 24 products, 6 services, 1 Nagercoil factory & pickup point (single branch, service areas as coverage zones), 3 sample projects, 2 gallery albums, 30 sample trade-partner testimonials with licensed stock portraits, 9 sound-designed videos (3 Gracewood shop-floor clips + 6 licensed Pexels studio/stock films), 10 FAQs, 5 blog posts, 2 jobs, 4 CMS pages and redirects. All media is real photography written by `src/scripts/refresh-cnc-media.ts` from `public/cnc/real-photos` (63 Pexels Free License photos with manifest credits), `public/cnc/reviews` (licensed stock portraits for sample reviews), and the original Gracewood machine photos. No SVG art or AI-generated imagery is used.
- **Responsive design system**: fluid display typography (`clamp()`) from 280 px fold screens to 4K/ultrawide, gutter-aware swipeable **snap-rail** card rows on phones/tablets that become 3-column grids on laptops, adaptive header (mega menu ≥1024 px, drawer below), 2×2 mobile room tiles, progressive scroll-reveal that keeps content visible without JS, active nav indicators, and verified zero horizontal overflow across 11 device shapes (280 → 2560 px)

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack) + TypeScript + React 19 |
| CMS / Admin | Payload CMS 3.97 (embedded in Next.js) |
| Database | PostgreSQL 18 (Drizzle adapter, committed migrations, `prodMigrations` at boot) |
| UI | Tailwind CSS v4 + custom design system ("The Warm Modernist": Fraunces + Plus Jakarta Sans, evergreen/brass palette), lucide-react, motion |
| Runtime | Node 26.15.1 LTS · Docker Compose · Caddy 2.11 (blue/green, zero-downtime) · MinIO (S3-compatible media) |
| CI/CD | GitHub Actions (checks + Vitest + Playwright → GHCR image → zero-downtime deploy over SSH) |

## Quick start (local)

Requirements: **Node 26** (`^26.13.1`), **PostgreSQL 16+** running locally.

```bash
npm install
cp .env.example .env         # set DATABASE_URL=postgres://localhost:5432/gracewood_app and PAYLOAD_SECRET
createdb gracewood_app
npm run dev                  # http://localhost:3000  ·  admin: http://localhost:3000/admin
npm run seed                 # optional: admin user + sample content + placeholder media rows
npx tsx src/scripts/refresh-cnc-media.ts  # write real photos + size variants and media credits from public/cnc
```

Seeded admin (local only): `admin@gracewoodindustry.com` / `SEED_ADMIN_PASSWORD` (fallback `Gracewood@2026!`). Change it before exposing the server.

### Useful scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (schema auto-push to local Postgres) |
| `npm run build` / `npm run start` | Production build & serve (build needs no database) |
| `npm run seed` | Seed admin user + full sample content |
| `npx tsx src/scripts/refresh-cnc-media.ts` | Write all real product, category, workshop, blog and review photos plus size variants and credit records into Media |
| `npm run agent:daily` | Run the daily content agent (needs `AGENT_LLM_API_KEY`; auto-publishes by default, add `-- --mock` for a hermetic sample post, `-- --force` to create another post in the current slot, or `-- --slot morning|evening` for a specific slot occurrence) |
| `npm run generate:types` / `generate:importmap` | Regenerate Payload types / admin import map |
| `npm run lint` / `npx tsc --noEmit` | Lint & typecheck |
| `npm run test:unit` | Vitest unit tests (fast, no DB) |
| `npm run test:int` | Vitest unit + integration tests (139 tests, needs local DB) |
| `npm run test:e2e` | Playwright E2E: forms, tools, navigation, SEO/GEO, admin, content blocks, daily content agent posts, responsive matrix, alignment contract (63 tests) |

## Deployment

Production runs on a single VPS (Ubuntu 24.04 + Docker Compose + Caddy + PostgreSQL 18 + MinIO):

- **CI** (`.github/workflows/ci.yml`): typecheck, lint, build, Vitest (unit + integration against Postgres) and Playwright E2E; pushes `ghcr.io/benitojd/gracewood-industry:{latest,sha-<short>}` on `main`.
- **Deploy** (`.github/workflows/deploy.yml`): triggers after CI succeeds on `main` (or manually via `workflow_dispatch` with an `image_tag`), syncs `/opt/gracewood` and runs `deploy/deploy.sh <tag>`.
- **Zero-downtime**: Caddy load-balances two pinned app slots (`app_blue` 10.88.0.10 / `app_green` 10.88.0.11) with active health checks on `/api/ready`; the idle slot is started gated, smoke-tested, promoted, then the old slot is drained and stopped.
- **Media**: uploads are stored in MinIO (`S3_*` env vars) and streamed through `/media/<key>`.
- **Backups**: daily cron (`deploy/backup.sh`) dumps Postgres and archives the MinIO + private-files volumes into `backups/daily` (14-day DB / 7-day media retention, weekly copies).

Full runbook (server hardening, `.env`, DNS/TLS, MinIO user creation, seeding, backups/restore, rollback, go-live checklist): **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

## Documentation

- **[Master Plan (v1)](docs/MASTER-PLAN.md)**: architecture, sitemap, parity checklist, differentiators, CRM flow, CMS schema, SEO plan, design system, roadmap
- **[Deployment & Operations Runbook](docs/DEPLOYMENT.md)**
- **[SEO + GEO Playbook](docs/SEO-GEO-PLAYBOOK.md)**: technical SEO & Generative Engine Optimization built into the site (`llms.txt`, `llms-full.txt`, AI crawler policy, answer-first content, JSON-LD), plus local/geographic SEO and a monthly action plan
- **[Daily Content Agent Guide](docs/CONTENT-AGENT.md)**: how the Nagercoil-focused research → write → auto-publish pipeline works, env/provider setup, internet-first image licensing, manual/HTTP triggers, twice-daily scheduling and how to change prompts/blocks
- **[Testing Guide](docs/TESTING.md)**: Automated checks across Vitest unit and integration suites plus Playwright E2E for forms, tools, navigation, SEO/GEO, admin, content blocks, daily content agent posts, alignment contract and responsive devices, bugs caught by the suite, how to add tests and a manual QA checklist
- **Research reports**: 10 deep-dive audits in [`docs/research/`](docs/research/):
  [01 Site audit](docs/research/01-site-page-audit.md) · [02 Lead capture](docs/research/02-lead-capture-audit.md) · [03 Offers & catalog](docs/research/03-offers-catalog-analysis.md) · [04 SEO & content](docs/research/04-seo-content-audit.md) · [05 Competitor benchmark](docs/research/05-competitor-benchmark.md) · [06 Portfolio & trust](docs/research/06-portfolio-trust-audit.md) · [07 Payload & CRM](docs/research/07-payload-crm-architecture.md) · [08 Infrastructure & security](docs/research/08-infrastructure-vps-security.md) · [09 UX & design system](docs/research/09-ux-design-brief.md) · [10 Product strategy](docs/research/10-product-strategy-v1.md)

## Repository layout

```
src/
  app/(frontend)/       Public website pages + globals.css
  app/(payload)/        Payload admin + REST/GraphQL routes
  app/api/              Custom APIs: /api/leads, /api/applications, /api/health
  collections/          Payload collections (leads, packages, products, projects …)
  blocks/               Shared Lexical content block definitions + frontend renderers
  agent/                Daily content agent: research, LLM prompts, image sourcing, Lexical builder, Payload store, self-healing slot scheduler
  instrumentation.ts    Production startup hook: launches the daily agent scheduler (06:00/18:00 IST catch-up + retries)
  globals/              Site Settings, Lead Settings, Estimator Settings
  components/           Layout chrome, cards, forms, estimator, quiz, gallery, UI
  lib/                  Data access, SEO/schema builders, formatting, quiz, email
  scripts/              Seed script, real-photo media refresh, video/photo manifests and agent scripts
  migrations/           Committed Postgres migrations
  proxy.ts              Legacy Firebase URL redirects
deploy/                 backup.sh, deploy.sh
docs/                   Master plan, deployment runbook, research reports
```

## Brand details

- **Business:** Gracewood Industry: precision wood fabrication, CNC technology & custom home interiors
- **Location:** 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, India
- **Phone:** +91 63740 43346
- **Email:** info.gracewoodindustry@gmail.com
- **WhatsApp:** https://wa.me/916374043346
- **Instagram:** [@gracewood_industry](https://www.instagram.com/gracewood_industry)
- **Previous site:** https://grace-wood-industry-d2899.web.app/
- **Domain:** gracewoodindustry.in
