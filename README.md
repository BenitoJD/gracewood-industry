# Gracewood Industry

Premium home interior design & custom wood fabrication platform — matching everything on [dlifeinteriors.com](https://dlifeinteriors.com/) and doing it better.

> **Status:** v1 implemented — full website, Payload CMS admin, lead CRM, estimator, style quiz, SEO (schema, sitemaps, redirects) and Docker/VPS deployment files.

## What's inside

- **Public website** — home, package offers + room-by-room detail pages, 3-level product catalog (rooms → types → models), projects with before/after case studies, faceted gallery, **video gallery (YouTube, lazy player)**, testimonials listing + **detail pages**, blog with categories + **site-wide search**, city/location pages + **city × service landing pages** + showroom page, **Design ’N’ Build** page, factory/quality page, services, about, **referral & partner programme**, careers with CV applications, contact, FAQ, HTML sitemap, RSS feed — all fully responsive from 360 px phones to wide desktops
- **7 upgrades over D'LIFE**
  1. **Instant Estimate + Build-My-Package + EMI** (`/estimate`) — pick a package, home size and city, add/remove items live, copy a shareable estimate link, WhatsApp handoff
  2. **WhatsApp-first lead engine** — contextual prefilled messages, tracked CTA clicks, reply-time promise, spam protection (Turnstile + honeypot + rate limit)
  3. **Style quiz → lookbook** (`/style-quiz`) — 6 questions, 6 styles, matching projects, shareable result
  4. **Verified proof stack** — testimonials tied to delivered projects with verified badge, project case studies, trust stats register
  5. **SEO engine** — per-template JSON-LD `@graph` (Organization, Product/Offer, Service, LocalBusiness, FAQPage, Article, JobPosting, BreadcrumbList), dynamic sitemap, robots, legacy redirects
  6. **Location strategy** — city service-area pages + real showroom page with LocalBusiness schema and maps
  7. **Performance & accessibility** — next/image AVIF/WebP, dynamic server rendering, reduced-motion support, keyboard-accessible lightbox/accordion/slider, semantic landmarks & skip link
- **Admin & CRM** (`/admin`) — Payload CMS 3 with roles (admin, editor, sales, viewer): content collections, media library, packages/catalog, locations, leads pipeline (stages, priority, tags, assignment, follow-ups, activities, attribution, consent, duplicate detection, CSV-friendly admin), applications inbox with private CV storage
- **Lead API** (`POST /api/leads`) — Zod validation, Turnstile verification (optional), rate limiting, Indian phone normalisation, duplicate detection, team email + auto-reply via Resend (log-only if not configured)
- **Seed script** — admin user, settings, 3 packages with room-by-room inclusions, 6 rooms / 24 types / 12 models, 6 services, 4 locations + Nagercoil showroom, 3 sample projects, 2 gallery albums, 3 sample testimonials, 10 FAQs, 3 blog posts, 2 jobs, 4 CMS pages and redirects — with a cohesive **editorial illustration system** (10 SVG scene types × 7 palettes rendered via sharp; replace with real photos anytime). Hero image is editable in Admin → Site Settings → Brand → heroImage
- **Responsive design system** — fluid display typography (`clamp()`) from 280 px fold screens to 4K/ultrawide, gutter-aware swipeable **snap-rail** card rows on phones/tablets that become 3-column grids on laptops, adaptive header (mega menu ≥1024 px, drawer below), 2×2 mobile room tiles, progressive scroll-reveal that keeps content visible without JS, active nav indicators, and verified zero horizontal overflow across 11 device shapes (280 → 2560 px)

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
npm run seed                 # optional: admin user + sample content + placeholder media
```

Seeded admin (local only): `admin@gracewoodindustry.com` / `SEED_ADMIN_PASSWORD` (fallback `Gracewood@2026!`). Change it before exposing the server.

### Useful scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (schema auto-push to local Postgres) |
| `npm run build` / `npm run start` | Production build & serve (build needs no database) |
| `npm run seed` | Seed admin user + full sample content |
| `npm run seed:art` | Regenerate all seeded editorial scene illustrations + the home hero image (links it in Site Settings → Brand → heroImage) |
| `npm run generate:types` / `generate:importmap` | Regenerate Payload types / admin import map |
| `npm run lint` / `npx tsc --noEmit` | Lint & typecheck |
| `npm run test:unit` | Vitest unit tests (fast, no DB) |
| `npm run test:int` | Vitest unit + integration tests (82 tests, needs local DB) |
| `npm run test:e2e` | Playwright E2E — forms, tools, navigation, SEO/GEO, admin, responsive matrix (56 tests) |

## Deployment

Production runs on a single VPS (Ubuntu 24.04 + Docker Compose + Caddy + PostgreSQL 18 + MinIO):

- **CI** (`.github/workflows/ci.yml`): typecheck, lint, build, Vitest (unit + integration against Postgres) and Playwright E2E; pushes `ghcr.io/benitojd/gracewood-industry:{latest,sha-<short>}` on `main`.
- **Deploy** (`.github/workflows/deploy.yml`): triggers after CI succeeds on `main` (or manually via `workflow_dispatch` with an `image_tag`), syncs `/opt/gracewood` and runs `deploy/deploy.sh <tag>`.
- **Zero-downtime**: Caddy load-balances two pinned app slots (`app_blue` 10.88.0.10 / `app_green` 10.88.0.11) with active health checks on `/api/ready`; the idle slot is started gated, smoke-tested, promoted, then the old slot is drained and stopped.
- **Media**: uploads are stored in MinIO (`S3_*` env vars) and streamed through `/media/<key>`.
- **Backups**: daily cron (`deploy/backup.sh`) dumps Postgres and archives the MinIO + private-files volumes into `backups/daily` (14-day DB / 7-day media retention, weekly copies).

Full runbook (server hardening, `.env`, DNS/TLS, MinIO user creation, seeding, backups/restore, rollback, go-live checklist): **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

## Documentation

- **[Master Plan (v1)](docs/MASTER-PLAN.md)** — architecture, sitemap, parity checklist, differentiators, CRM flow, CMS schema, SEO plan, design system, roadmap
- **[Deployment & Operations Runbook](docs/DEPLOYMENT.md)**
- **[SEO + GEO Playbook](docs/SEO-GEO-PLAYBOOK.md)** — technical SEO & Generative Engine Optimization built into the site (`llms.txt`, `llms-full.txt`, AI crawler policy, answer-first content, JSON-LD), plus local/geographic SEO and a monthly action plan
- **[Testing Guide](docs/TESTING.md)** — 138 automated checks (82 Vitest unit/integration + 56 Playwright E2E across forms, tools, navigation, SEO/GEO, admin and 10 device shapes), bugs caught by the suite, how to add tests and a manual QA checklist
- **Research reports** — 10 deep-dive audits in [`docs/research/`](docs/research/):
  [01 Site audit](docs/research/01-site-page-audit.md) · [02 Lead capture](docs/research/02-lead-capture-audit.md) · [03 Offers & catalog](docs/research/03-offers-catalog-analysis.md) · [04 SEO & content](docs/research/04-seo-content-audit.md) · [05 Competitor benchmark](docs/research/05-competitor-benchmark.md) · [06 Portfolio & trust](docs/research/06-portfolio-trust-audit.md) · [07 Payload & CRM](docs/research/07-payload-crm-architecture.md) · [08 Infrastructure & security](docs/research/08-infrastructure-vps-security.md) · [09 UX & design system](docs/research/09-ux-design-brief.md) · [10 Product strategy](docs/research/10-product-strategy-v1.md)

## Repository layout

```
src/
  app/(frontend)/       Public website pages + globals.css
  app/(payload)/        Payload admin + REST/GraphQL routes
  app/api/              Custom APIs: /api/leads, /api/applications, /api/health
  collections/          Payload collections (leads, packages, products, projects …)
  globals/              Site Settings, Lead Settings, Estimator Settings
  components/           Layout chrome, cards, forms, estimator, quiz, gallery, UI
  lib/                  Data access, SEO/schema builders, formatting, quiz, email
  scripts/              Seed script + placeholder image generator
  migrations/           Committed Postgres migrations
  proxy.ts              Legacy Firebase URL redirects
deploy/                 backup.sh, deploy.sh
docs/                   Master plan, deployment runbook, research reports
```

## Brand details

- **Business:** Gracewood Industry — precision wood fabrication, CNC technology & custom home interiors
- **Location:** 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, India
- **Phone:** +91 63740 43346
- **Email:** info.gracewoodindustry@gmail.com
- **WhatsApp:** https://wa.me/916374043346
- **Instagram:** [@gracewood_industry](https://www.instagram.com/gracewood_industry)
- **Previous site:** https://grace-wood-industry-d2899.web.app/
- **Domain:** gracewoodindustry.in
