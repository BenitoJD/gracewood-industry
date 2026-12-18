# Gracewood Industry

Premium home interior design & custom wood fabrication platform — built to match and improve on [dlifeinteriors.com](https://dlifeinteriors.com/).

> **Status:** Planning — architecture, CMS schema and feature spec in progress.

## What we're building

A single v1 release that combines D'LIFE-style consumer experience with Gracewood's real manufacturing depth (CNC fabrication, panel processing, custom furniture, Nagercoil factory):

- **Marketing website** — home, packages/offers, products by room (kitchen, bedroom, living, dining), projects, gallery, testimonials, blog, city/location pages, showrooms, FAQ, careers, contact
- **Offers & packages** — room-by-room inclusions, transparent pricing, comparison
- **Lead capture** — Free Estimate, Callback, Contact, WhatsApp click-to-chat, click-to-call, sticky mobile CTA bar
- **Admin panel & CRM** — Payload CMS for all content, leads pipeline with assignment, follow-ups and notifications
- **SEO** — server-rendered pages, structured data, sitemaps, programmatic city × service landing pages

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| CMS / Admin | Payload CMS 3 (embedded in Next.js) |
| Database | PostgreSQL |
| UI | Tailwind CSS + shadcn/ui + motion |
| Media | Sharp image pipeline + Cloudflare R2 |
| Hosting | Ubuntu 24.04 VPS · Docker Compose · Caddy · Cloudflare |
| CI/CD | GitHub Actions → GHCR → SSH deploy |

## Brand details

- **Business:** Gracewood Industry — precision wood fabrication, CNC technology & custom interiors
- **Location:** 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, India
- **Phone:** +91 63740 43346
- **Email:** info.gracewoodindustry@gmail.com
- **WhatsApp:** https://wa.me/916374043346
- **Instagram:** [@gracewood_industry](https://www.instagram.com/gracewood_industry)
- **Previous site:** https://grace-wood-industry-d2899.web.app/

## Documentation

- **[Master Plan (v1)](docs/MASTER-PLAN.md)** — architecture, sitemap, feature parity checklist, 7 differentiators, CRM flow, CMS schema, SEO plan, design system, deployment plan and build roadmap
- **Research reports** — 10 deep-dive audits in [`docs/research/`](docs/research/):
  - [01 Site & page audit](docs/research/01-site-page-audit.md)
  - [02 Lead capture audit](docs/research/02-lead-capture-audit.md)
  - [03 Offers & catalog analysis](docs/research/03-offers-catalog-analysis.md)
  - [04 SEO & content audit](docs/research/04-seo-content-audit.md)
  - [05 Competitor benchmark](docs/research/05-competitor-benchmark.md)
  - [06 Portfolio & trust audit](docs/research/06-portfolio-trust-audit.md)
  - [07 Payload CMS & CRM architecture](docs/research/07-payload-crm-architecture.md)
  - [08 Infrastructure, VPS & security](docs/research/08-infrastructure-vps-security.md)
  - [09 UX & design system brief](docs/research/09-ux-design-brief.md)
  - [10 "Beat D'LIFE" v1 product strategy](docs/research/10-product-strategy-v1.md)

## Repository layout

```
docs/        Master plan + research reports
src/         Next.js app + Payload CMS (coming soon)
```

## Getting started

Setup instructions will be added once scaffolding is in place.
