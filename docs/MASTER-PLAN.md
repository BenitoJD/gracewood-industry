# Gracewood Industry — Master Plan (v1)

> Compiled 2026-12-18 from 10 research streams (see `docs/research/`). Single v1 release: **full feature parity with dlifeinteriors.com + 7 differentiators**, built for Gracewood Industry's own brand.

---

## 0. Snapshot

| Item | Decision |
|---|---|
| Brand | **Gracewood Industry** — precision wood fabrication & custom home interiors |
| HQ | 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, India |
| Contact | +91 63740 43346 · info.gracewoodindustry@gmail.com · WhatsApp `wa.me/916374043346` · [@gracewood_industry](https://www.instagram.com/gracewood_industry) |
| Old site | https://grace-wood-industry-d2899.web.app/ (Firebase static site + Firestore admin) |
| Benchmark | https://dlifeinteriors.com/ (WordPress, 873 sitemap URLs, 3 packages, 350 product models, 335 posts, 86 testimonials, 21 location pages) |
| Stack | **Next.js 16.5.3 (App Router) + Payload CMS 3.97.0 + PostgreSQL 18.7** + Tailwind CSS v4 + shadcn/ui + motion |
| Runtime | Node 26.15.1 LTS · Docker Compose · Caddy 2.11.9 · Cloudflare (Full strict, WAF, Turnstile) · R2 |
| VPS | User's box: **6 vCPU / 12 GB RAM / 150 GB NVMe / 8 TB / 1 dedicated IP** — exceeds requirement (min 2 vCPU / 8 GB / 100 GB). OS: Ubuntu 24.04 LTS. Region: India (Mumbai/Bangalore) else Singapore |
| Repo | https://github.com/BenitoJD/gracewood-industry |

**Reference monthly cost (minimum spec, Hostinger KVM 2 Mumbai):** ≈ ₹1,320 / $14 (VPS ₹943, domain ₹86, R2 ₹153, Zoho Mail ₹139, Cloudflare/monitoring free). See [08-infrastructure-vps-security.md](research/08-infrastructure-vps-security.md).

---

## 1. Positioning — how Gracewood differs from D'LIFE

D'LIFE is a national interior-design retailer with 30 showrooms. Gracewood is a **real factory** (CNC cutting, cold press, nesting, edge banding, side boring, assembly, QC) in Nagercoil. The new platform keeps Gracewood's manufacturing identity and wraps it in D'LIFE's full consumer journey:

> **"Precision-made interiors, direct from our factory."** Home interiors and custom furniture, CNC-engineered and factory-direct — with a live price estimate before you talk to anyone.

Reuse from old site (migrate into CMS): services (CNC Cutting, Panel Processing, Furniture Manufacturing, Kitchen & Wardrobes, Assembly, Quality Control), machinery (Cold Press, Nesting, Edge Banding, Side Boring), 6-step production timeline (Day 1 → Day 8+), portfolio, stats (5+ years, 500+ projects, 99.9% satisfaction — confirm current numbers), team (replace placeholders with real names/photos).

Do **not** copy D'LIFE's invented scale, pricing, or brand names. All claims must be real and consistent site-wide.

---

## 2. Information architecture

### 2.1 Public routes

| Area | Routes | Notes |
|---|---|---|
| Home | `/` | Composed from CMS blocks |
| Company | `/about`, `/design-and-build`, `/custom-made` | Company story, process, custom-made landing |
| Service/trust | `/factory`, `/quality`, `/csr`*, `/annual-return`* | *Only if content exists; else omit until provided |
| Offers | `/offers`, `/offers/[slug]` | List + package detail pages (anchors `#foyer`, `#living-room`, `#kitchen`, …) |
| Products | `/products`, `/products/[room]`, `/products/[room]/[type]`, `/products/[room]/[type]/[model]` | 6 rooms × subcategories × models (mirrors D'LIFE's 3-level catalog) |
| Services (B2B) | `/services`, `/services/[slug]` | CNC Cutting, Panel Processing, Furniture Manufacturing, Kitchen & Wardrobes, Assembly, Quality Control |
| Projects | `/projects`, `/projects/[slug]` | Filterable case-study hub + detail pages (D'LIFE has no detail pages) |
| Gallery | `/gallery`, `/gallery/[album]` | Filters: room · style · city · property type |
| Testimonials | `/testimonials`, `/testimonials/[slug]` | Verified, project-tagged reviews |
| Blog | `/blog`, `/blog/page/[n]`, `/blog/[slug]`, `/blog/category/[slug]`, `/blog/author/[slug]` | Paginated, authors, TOC, related |
| Locations | `/locations`, `/locations/[city]`, `/locations/[city]/[service]`, `/showrooms/[slug]` | City hubs + city×service pages + showroom/service-area pages |
| Tools (upgrades) | `/estimate`, `/style-quiz`, `/estimate/[shareId]` | Instant estimator + package builder; style quiz → lookbook |
| Careers | `/careers`, `/careers/[slug]` | Indexable job pages + apply form with CV upload |
| Contact | `/contact` | Multi-step form + WhatsApp/call/email + locator |
| Utility | `/faq`, `/sitemap`, `/privacy-policy`, `/terms`, `/thank-you` (noindex), `404` | |

**Redirects:** old Firebase pages (`/cnc_cutting.html` → `/services/cnc-cutting`, etc.) and any future slug changes handled by Payload Redirects plugin + Next middleware.

### 2.2 Location strategy (important)

Gracewood has **one facility in Nagercoil** today. Do not fabricate 30 showrooms like D'LIFE.
- Launch: **Nagercoil** showroom/experience-centre page (real NAP, hours, map, photos).
- Service-area city pages only where Gracewood genuinely delivers — candidates to confirm with owner: Kanyakumari, Padmanabhapuram, Thuckalay, Marthandam, Kuzhithurai, Colachel, Tirunelveli, Thiruvananthapuram.
- Every city×service page is gated by `seo.indexable` + unique local content (intro, price table, local projects, FAQs). No thin doorway pages.
- Schema: `LocalBusiness` only for the real Nagercoil facility; other cities use `Service.areaServed`.

---

## 3. Feature parity checklist (everything D'LIFE has)

### 3.1 Global chrome
- [ ] Utility top bar: city selector (persists, swaps phone/WhatsApp/showroom), phone, WhatsApp, email
- [ ] Sticky header with real mega menu (Rooms, Packages, Projects, Showrooms, Company) — D'LIFE hides its desktop nav in a drawer
- [ ] Mobile full-screen drawer (accordions, city chip, Call/WhatsApp pinned, focus trap)
- [ ] Sticky mobile CTA bar: **Call · WhatsApp · Free Estimate** (D'LIFE's mobile bar lacks all three)
- [ ] Floating WhatsApp button (desktop, dismissible)
- [ ] Footer: showroom/location directory, 3 link columns, social icons, legal links

### 3.2 Pages & modules
| Page | Must-have blocks (parity with D'LIFE) |
|---|---|
| **Home** | Hero + trust stats (years, warranty, handover days, projects) · 3 package cards (strike-through price, offer price, savings) · intro · room tiles (Kitchen, Bedroom, Living, Dining) · 5-step process · factory story · testimonials carousel · latest blogs · FAQ · city band + estimate CTA |
| **Offers list** | Intro, BHK tabs, 3 package cards, compare tray, FAQ, CTA |
| **Package detail** | Sticky price/CTA card, room anchors, room-by-room inclusion checklists, accessories, brands/warranty notes, customisation note, package video, FAQs, footnotes/terms, related packages |
| **Products** | Landing (6 room tiles, benefits) · Category (subcategory accordions, model grid, load more) · Subcategory (intro + model grid) · Model (breadcrumb, gallery, description, materials/finishes, specs, related models, enquiry CTA) |
| **Projects** | Filterable list + case-study detail: story, before/after slider, scope, materials, timeline, budget band, gallery by room, video, linked review, similar projects, CTA |
| **Gallery** | Faceted filters (room, style, city, type, URL-synced), albums, load more, accessible lightbox, video gallery |
| **Testimonials** | Rating summary, filters, cards (photo, name, city, home type, verified badge, date), detail pages, video reviews, "share your experience" submission |
| **Blog** | Featured post, categories, paginated list, post with TOC, author bio, read time, share, related posts, inline estimate CTA |
| **Locations / Showrooms** | City hub (hero, local proof, packages, projects, showrooms, testimonials, FAQs, nearby cities) · City×service pages · Showroom page (NAP, hours, map, photos, directions, call/WhatsApp, "book a visit") |
| **Company** | Story, values, factory, machinery, process, team, stats, certifications, CSR*, careers links |
| **Services** | 6 factory-service detail pages (reuse old site copy, upgraded layout) |
| **Careers** | Filterable vacancies, job detail pages, application form (CV upload, consent), statuses in CRM |
| **FAQ** | Categorised, searchable, deep-linkable accordions, FAQPage schema |
| **Contact** | Inline multi-step form, WhatsApp/call/email, showroom locator, map (click-to-load), hours |
| **Static/legal** | Privacy policy (DPDP Act 2023 consent copy), terms, HTML sitemap, 404, thank-you pages (noindex) |

### 3.3 Lead capture & conversion (parity + upgrades)
- [ ] Free Estimate form (multi-step: project/city → BHK/scope/budget/timeline → name/phone/consent)
- [ ] Callback request form (real form — D'LIFE's "Call Back" is just a phone list)
- [ ] Contact form
- [ ] Package-aware enquiry ("Get this package"), product enquiry, project enquiry ("Get this look")
- [ ] Contextual WhatsApp click-to-chat (prefilled city, package, estimate, page URL), tracked
- [ ] Click-to-call with canonical per-location numbers
- [ ] Thank-you pages with reference ID, response window, next steps, WhatsApp floor-plan CTA
- [ ] Trust + consent strip in every form (Turnstile, honeypot, "no spam", consent checkbox)
- [ ] Attribution: UTM / gclid / fbclid / referrer / landing page stored on every lead; GA4/Umami events (`estimate_start`, `estimate_complete`, `lead_submit`, `call_click`, `wa_click`)

### 3.4 Admin (replaces old `admin.html`)
- [ ] Payload admin at `/admin` with roles: **admin, editor, sales, viewer**
- [ ] Full content management for every collection/global in §6
- [ ] Lead CRM: pipeline, assignment, activities, follow-ups, duplicate merge, CSV export, notifications
- [ ] Careers applications inbox with private CV storage
- [ ] Media library (required alt text, image sizes, focal point, R2 storage)
- [ ] Migrate existing leads (`enquiries`, `callbacks`, `consultations`) and `siteContent/main` from Firestore before decommissioning the old Firebase project

---

## 4. The 7 differentiators (v1 upgrades)

| # | Upgrade | What ships in v1 | Why it beats D'LIFE |
|---|---|---|---|
| **U1** | **Instant Estimate + Build-My-Package + EMI** | 3-step wizard (city → BHK/rooms → tier) → itemised range, per-room subtotals, live add/remove items, tier comparison, "EMI from ₹X/mo", shareable estimate link, WhatsApp handoff with estimate summary. Rate cards in Payload; "subject to site measurement". | D'LIFE's offers dead-end at "Contact Us"; no calculator, configurator or EMI. |
| **U2** | **WhatsApp-first response engine** | Every WhatsApp CTA prefilled with context (page, city, package, estimate, quiz result); tracked redirect `/go/whatsapp`; auto-acknowledgement email/WhatsApp; "reply in ≤5 min, 9am–9pm" promise; round-robin routing by city; SLA timer + escalation in CRM. | D'LIFE has two generic numbers and no context, no SLA measurement. |
| **U3** | **Style quiz → shareable lookbook** | 6–8 image questions → style mix + curated matching projects/products; save without login; attach result to lead; WhatsApp-shareable link. | Nothing like it on D'LIFE. |
| **U4** | **Verified proof stack** | Reviews tied to delivered projects (city, BHK, package, photos/video, verified handover badge, date) + tokenised post-handover review invites + 360° factory/quality tour + a single TrustStats register (as-of date + basis). | D'LIFE's 85 unverifiable all-5★ cards with no dates or project links. |
| **U5** | **SEO engine** | City×service pages, cost guides with embedded estimator widget, full schema `@graph` per template, clean sitemaps, redirects, fresh ISR content. | D'LIFE lacks Product/Offer/LocalBusiness/FAQPage schema, has index bloat and broken links. |
| **U6** | **Showroom / service-area locator** | City or pincode → nearest centre, "what's on display", hours, directions, local call/WhatsApp, visit request; feeds city pages + LocalBusiness schema. | D'LIFE shows phone lists with no embedded maps or visit booking. |
| **U7** | **Performance & accessibility budget** | SSG/ISR + R2 + Cloudflare edge; AVIF/WebP `srcset`; ≤100 KB JS on lead pages; p75 mobile **LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1**, Lighthouse ≥90; WCAG 2.2 AA, 44px targets; CI-enforced. | D'LIFE home is 389 KB HTML with 54 scripts and a 617 KB hero. |

**Explicitly not in v1 (roadmap for v1.1+):** AI room visualizer, client project portal + payments, warranty registration/service tickets, live-slot consultation scheduler (v1 captures preferred slot + confirms on WhatsApp), material/finish explorer, Vastu tool, video hub, referral programme automation, regional languages (Tamil/Malayalam), e-commerce, native apps, AI chatbot.

---

## 5. Lead CRM flow

```
Form (client) → POST /api/leads → Zod validation → Turnstile verify → honeypot + timing
  → rate limit (IP + phone) → normalize phone (E.164) / email → dedupeKey
  → Payload Local API create Lead (source, page, UTM, consent, snapshot)
  → notify team (email + optional WhatsApp template) + auto-ack to customer
  → round-robin assign → SLA timer starts
```

- **Stages:** `new → contacted → qualified → consultation_scheduled → proposal_sent → won`; terminal `lost` (reason) / `junk` / `merged`.
- **Lead fields:** name, phone, email, city/location, project type, BHK, budget band, timeline, package/estimate snapshot, message, source, page URL, UTM/click IDs, referrer, consent (version + timestamp), hashed IP, spam status, priority/score, tags, assignedTo, nextFollowUpAt, lastActivityAt, duplicateOf.
- **LeadActivities:** append-only timeline (`note | call | email | whatsapp | stage_change | assignment | follow_up | system`).
- **Notifications:** team email (Resend/Brevo) on every new lead; customer auto-ack; daily overdue-follow-up digest; optional WhatsApp Cloud API templates (needs opt-in + provider).
- **Dashboard:** new leads, funnel by stage, source/city breakdown, median first response, overdue follow-ups, won value, lost reasons.
- **Privacy:** DPDP Act 2023 consent copy; retention policy; PII exports logged; CVs in private storage.

---

## 6. Payload CMS schema (summary)

**Versions:** Payload **3.97.x** (stay on 3.x; 4.0 is beta), Next.js 16.4.5–16.x, Node ≥26.13.1, `@payloadcms/db-postgres`.

### Collections
| Collection | Key fields |
|---|---|
| **Users** | name, email, role (`admin/editor/sales/viewer`), phone, locations[]; no public signup, 2FA via Cloudflare Access |
| **Media** | alt* (required), folder/tags, sizes (thumb/card/hero/og), focal point; R2 via `@payloadcms/storage-s3` |
| **PrivateFiles** | CVs/resumes — private storage, access-controlled |
| **Pages** | title, slug, SEO, layout blocks: hero, statsBar, richText, imageText, uspGrid, room/package/product/project/gallery/testimonial showcases, processSteps, team, faq, leadFormCta, contactInfo, showrooms, ctaBanner |
| **Packages** | title, slug, eyebrow, bhk, badge, originalPrice, offerPrice (₹ ints, saving %), heroImage, gallery, videoUrl, highlights[], rooms[] → items[] (name, qty, unit, product ref, inclusionType, allowRemove, removalCredit, addOnPrice), faqs, terms/footnotes, validUntil, isActive, sortOrder |
| **ProductCategories** | name, slug, parent (self-rel: room → type), description, heroImage, intro blocks, faqs, isActive, sortOrder |
| **Products** | name, slug, category, description, materials[], finishes[], specs[], gallery, startingPrice (null = on request), leadTimeDays, warranty, relatedProducts, isActive |
| **Projects** | title, slug, client display name (+consent), city/location, propertyType, BHK, sq ft, style, budgetBand, start/handover dates, scope[], challenge/approach/outcome, materials, hero, beforeAfter pairs, room gallery, video, linked testimonial, featured, SEO |
| **GalleryAlbums** | title, slug, albumType, cover, facets (room, style, city, property type), images[{media, caption, project ref}], order |
| **Testimonials** | authorName, city/location, project ref, rating, quote, photo/video, source + source URL, verified method/date, consent, isApproved, featured, slug (detail page) |
| **ReviewInvites** | token, lead/project ref, expiry, usedAt, channel (for tokenised post-handover invites) |
| **BlogPosts / BlogCategories / Authors** | title, slug, excerpt, hero, Lexical content, author, category, publishedAt, readTime, related, SEO |
| **FAQs** | question, answer, category (cost/timeline/process/warranty/locations), related refs, order, isActive |
| **Locations** | city, slug, hero, intro, whyChooseUs[], areasServed[], featured packages/projects/testimonials/FAQs, nearbyLocations, phone/WhatsApp override, seo.indexable, isServiceArea, lat/lng |
| **Showrooms** | name, slug, location, address, geo, phones, WhatsApp, hours[], cover, gallery[], mapEmbed, isActive |
| **Services** | name, slug, icon, summary, description, features[], process steps, gallery, faqs, SEO (6 factory services + interior services) |
| **RateCards / EstimatorConfig** | city multipliers, room rates, tier definitions, add-ons, removal credits, EMI assumptions (tenure/interest), disclaimers |
| **QuizQuestions / Styles** | questions with image options → style weights; styles (name, description, palette, hero, matching projects/products) |
| **Leads / LeadActivities** | §5 |
| **Jobs / Applications** | job: title, slug, department, location, type, experience, salaryRange, requirements, description, isActive, JobPosting SEO; application: job, name, phone, email, city, portfolioUrl, resume (private), note, consent, status, source |
| **Redirects** | from, to, type (Redirects plugin) |

### Globals
**SiteSettings** (logos, favicon, phones[], WhatsApp number + default message, email, socials, TrustStats[], header/footer nav, SEO defaults, analytics IDs, legal links) · **LeadSettings** (notification emails, timezone Asia/Kolkata, business hours, SLA minutes, assignment rule, WhatsApp templates, auto-reply copy) · **HomePage** (if not built as a Page).

### Roles & permissions
| Area | Admin | Editor | Sales | Viewer |
|---|---|---|---|---|
| Content / Media / Jobs / Redirects | Full | Create/update/publish | Read-only | Read-only |
| Applications / Resumes | Full | Read/update status | — | — |
| Leads | All + assign/merge/delete/export | — | Update assigned/unassigned stage/notes/follow-ups, claim, own export; no delete/merge | Read-only |
| Users / Settings | Full | Own profile | Own profile | Own profile |

### Plugins & admin UX
@payloadcms/plugin-seo (meta + preview) · redirects · search · import-export (CSV) · storage-s3 (R2) · Live Preview · Jobs Queue (scheduled publish, reminders, emails) · Query Presets (saved lead views) · custom leads Kanban/list view + dashboard widgets · revalidation hooks (`afterChange`/`afterDelete` → `revalidatePath`/`revalidateTag`).

---

## 7. SEO plan

- **Metadata:** title ≤60 chars, description 140–155, self-canonical, `lang="en-IN"`, OG + Twitter cards with 1200×630 images.
- **Schema (@graph, one block per page):** Organization + WebSite (global) · WebPage/AboutPage/ContactPage · LocalBusiness only for real showrooms + FAQPage · Service + Offer + areaServed + FAQPage (city×service) · CollectionPage + ItemList (product hubs) · Product + Offer (real prices only) · Product/Offer + FAQPage (offers) · Blog + ItemList · Article + Person + publisher + FAQPage · ImageGallery/ImageObject · JobPosting · BreadcrumbList everywhere. Review/AggregateRating only for genuine, visible, verified reviews.
- **Sitemaps:** dynamic `/sitemap.xml` index → type children, published/canonical/indexable rows only; exclude utility, thank-you, preview, filter URLs; truthful `lastmod`; submit to Google Search Console + Bing.
- **robots.txt:** allow CSS/JS; disallow `/admin`, `/api`, `/preview`, search; declare sitemap.
- **Content plan:** 4 pillars (city cost & planning · room/product guides · local home tours · process/trust). Launch with 12–15 cornerstone posts, then ~4/month; refresh cost pages quarterly; real author bios; 6–8 categories; no thin tags.
- **Internal linking:** hub ↔ city×service ↔ locality ↔ projects/blog; services ↔ products; footer top cities + `/locations`.
- **Local:** Google Business Profile for Nagercoil + consistent NAP everywhere; reviews linked to profiles.
- **Revalidation:** ISR fallback (1 h) + Payload publish hooks → instant `revalidatePath` + tag invalidation.

---

## 8. Design system — "The Warm Modernist"

Brief: premium, calm, Indian-rooted; plain, specific copy, no bravado.

- **Colours:** Evergreen primary `#1F3A32` · Brass accent `#B9813B` (text-safe `#85581E`, on dark `#E2B878`) · Ink `#1C1B18`, Body `#4B463E`, Muted `#6F685D`, Border `#E4DACB` · Canvas `#FAF7F2`, Sand `#F2EADF`, Card `#FFFFFF`, Dark `#17251F` · Success `#2E7D4F`, Warning `#B45309`, Error `#B42318`.
- **Type:** **Fraunces** (500/600) headings & prices with lining tabular numerals (`₹6,37,000` Indian grouping); **Plus Jakarta Sans** (400–600) body/UI; self-hosted woff2 via `next/font`; Noto Sans Tamil/Devanagari fallback.
- **Scale:** 4pt spacing, sections 56/112 px, container 1280 px / 20 px gutters; radius 8 controls · 16 cards · 24 feature panels; hairline borders.
- **Imagery:** real Indian homes, warm wood/stone/linen/brass; crops 4:5 mobile/gallery, 3:2 editorial, 1:1 product; tag 3D renders as "3D concept"; no Western stock.
- **Motion:** 180 ms micro, 320 ms menus/drawers, 500 ms reveals, `cubic-bezier(.22,1,.36,1)`; fade +10 px rise; counters once; no scroll-jacking; reduced-motion = instant.
- **Signature components:** city selector (persistent), mega menu, mobile CTA bar (Call/WhatsApp/Free Estimate, 56 px, safe-area), offer cards + compare tray, sticky package price card, before/after slider, faceted gallery + lightbox, showroom locator, multi-step lead modal, estimate wizard, style quiz, searchable FAQ, footer.
- **Tone:** specific numbers with basis, explained footnotes, no superlatives ("largest", "most trusted") without proof.
- Full brief: [09-ux-design-brief.md](research/09-ux-design-brief.md).

---

## 9. Infrastructure & deployment

**Verified versions (Dec 18, 2026):** Node 26.15.1 LTS · Next.js 16.5.3 · Payload 3.97.0 · PostgreSQL 18.7 (`postgres:18.7-alpine`) · Caddy 2.11.9 · Docker Engine 29.10.2 / Compose 5.8.1.

**Docker Compose services**
```
caddy       caddy:2.11.9-alpine — sole publisher (443); auto-HTTPS / Origin CA cert + Authenticated Origin Pulls
app         ghcr.io/benitojd/gracewood:${TAG} — Next.js standalone, non-root, :3000, env_file .env
postgres    postgres:18.7-alpine — no published ports, internal network only, pgdata volume
redis       optional (rate limiting, cache) — internal only
backup      host timer: pg_dump -Fc + media sync → Cloudflare R2
```
- **Networks:** `edge`, `internal: true`; volumes `pgdata`, `caddy_data`, `media`.
- **Secrets:** host `.env` (chmod 600); GitHub Actions secrets; never baked into images. Keys: DB URL/password, `PAYLOAD_SECRET`, R2 keys, Resend/SMTP, Sentry DSN, Turnstile keys.
- **Media:** local volume + sharp first → R2 (`region:'auto'`, `forcePathStyle:true`, public `media.<domain>` via Cloudflare).
- **Caching:** ISR + on-publish revalidation; CF cache 1-year for `/_next/static/*` and `/media*`; bypass `/admin*`, `/api/*`; HTML stays Next-cached initially.
- **Cloudflare:** proxied DNS, Full (strict), Origin CA cert, AOP, **Access on `/admin*`**, WAF managed rules, rate limits on `/api/*` and `/admin/login`, Turnstile on forms, ufw 443 only from Cloudflare IPs + 22 from admin IPs.
- **CI/CD:** GitHub Actions → PR checks → build image → GHCR (`sha-<short>`, `latest`) → deploy job SSH as `deploy`: pre-deploy dump → pull → `payload migrate` → `docker compose up -d --wait` → smoke `/api/health`. Rollback = redeploy prior `sha`.
- **Backups:** nightly `pg_dump -Fc` + media sync → R2; 7 daily / 4 weekly / 6 monthly; monthly restore test.
- **Monitoring:** Better Stack Free (external uptime) + Sentry Developer (errors) + optional Uptime Kuma; alerts to email/Telegram.
- **Hardening:** SSH keys only, no root password, ufw default deny, fail2ban, unattended-upgrades, non-root containers, 2FA everywhere, scoped tokens, HSTS/security headers.
- **Go-live checklist:** origin locked to Cloudflare, admin behind Access + 2FA, lead form E2E test (Turnstile → DB → email → WhatsApp), SPF/DKIM/DMARC, sitemap/robots/GSC/GA4, alerts + restore test, mobile CWV pass, publish→revalidation verified.
- Full detail: [08-infrastructure-vps-security.md](research/08-infrastructure-vps-security.md).

**Note on the shared VPS spec (6 vCPU / 12 GB / 150 GB NVMe / 8 TB / dedicated IP):** approved and over-provisioned for v1 — it can host production + staging + Postgres + Redis + Umami + Uptime Kuma comfortably. Confirm **region = India (Mumbai/Bangalore)** or Singapore, provider reputation/backups, and order **Ubuntu 24.04 LTS**.

---

## 10. Build roadmap (single v1 release, in milestones)

| Milestone | Scope | Done when |
|---|---|---|
| **M0 — Foundation** | Repo, Next.js 16 + Payload 3.97 scaffold, Tailwind v4 + design tokens, Docker dev env, Postgres, CI (lint/typecheck/test), layout shell (utility bar, header, mega menu, mobile drawer, CTA bar, footer) | App runs locally & in Docker; CI green |
| **M1 — CMS core + CRM** | All collections/globals, roles, media sizes, SEO/redirects plugins, revalidation hooks, lead API + spam stack + notifications, CRM admin views, Firestore data export/migration script | Editor can publish content; test lead flows end-to-end |
| **M2 — Core pages** | Home, Offers list/detail, Products 3 levels, Services, About/Company, Factory/Quality, FAQ, Contact, Careers, legal, thank-you | Full parity pages rendered from CMS, responsive |
| **M3 — Portfolio & content** | Projects hub + case-study detail (before/after), Gallery + albums + lightbox, Testimonials + review invites, Blog list/categories/authors/post, search | Content collections live; seed content loaded |
| **M4 — Locations & SEO engine** | Locations, showrooms, city×service pages, schema `@graph`, metadata, sitemaps, robots, redirects, Nagercoil GBP alignment | Rich Results tests pass; sitemap validates |
| **M5 — Differentiators** | U1 estimator + package builder + EMI + share link; U2 contextual WhatsApp + SLA; U3 style quiz + lookbook; U4 verified reviews + trust register; U6 locator | Each upgrade shipped with analytics events |
| **M6 — Production launch** | VPS provisioning (Docker, Caddy, ufw, swap, backups), Cloudflare, R2, CI/CD deploy, monitoring, load/perf pass, accessibility audit, content/SEO QA, go-live | Live on domain, Lighthouse mobile ≥90, backups + restore verified |

---

## 11. KPIs to beat D'LIFE

| KPI | v1 target | Measurement |
|---|---|---|
| **Lead conversion** | ≥3.0% qualified leads/session; ≥25% estimator starts complete | Lead CRM + GA4/Umami events with UTM/page/city |
| **Time-to-first-response** | Auto-ack <60 s; median human reply ≤5 min (9am–9pm); zero unowned leads >15 min | Lead timestamps vs first activity; SLA dashboard; monthly mystery-shop |
| **Mobile speed** | p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1; Lighthouse mobile ≥90 | Cloudflare RUM/CrUX + web-vitals + Lighthouse CI |

---

## 12. Open decisions (need owner input before M2 content)

1. **Domain name** (e.g. `gracewoodindustry.com` / `.in`) and whether the old Firebase site redirects to it.
2. **Service locations:** beyond Nagercoil, which cities/towns does Gracewood actually deliver to? Any second showroom planned?
3. **Packages:** names, prices and inclusions for Gracewood's 3 tiers (the estimator needs real rate cards). Do we keep 3 tiers like D'LIFE or adapt?
4. **Real stats & proof:** years in business, projects completed, team size, factory sq ft, warranty/handover commitments, certifications (GST/Udyam etc.).
5. **Brand assets:** high-res logo, factory/machinery photos, project photos before/after, team names + photos, testimonials (with consent).
6. **Lead routing:** which phone number and inbox receive leads; WhatsApp click-to-chat now + WhatsApp Business API later?
7. **Optional pages:** Careers, CSR, Annual Return, referral/partner programme — include at launch only if real content exists.
8. **Analytics & ads IDs:** GA4, GTM, Meta Pixel, Google Ads, Search Console access.

---

## Research index

| # | Report | File |
|---|---|---|
| 1 | D'LIFE site & page audit | [01-site-page-audit.md](research/01-site-page-audit.md) |
| 2 | Lead capture & conversion audit | [02-lead-capture-audit.md](research/02-lead-capture-audit.md) |
| 3 | Offers & product catalog analysis | [03-offers-catalog-analysis.md](research/03-offers-catalog-analysis.md) |
| 4 | SEO & content audit | [04-seo-content-audit.md](research/04-seo-content-audit.md) |
| 5 | Competitor benchmark (Livspace, HomeLane, DesignCafe, Bonito, Interior Company, Beautiful Homes) | [05-competitor-benchmark.md](research/05-competitor-benchmark.md) |
| 6 | Portfolio, social proof & trust audit | [06-portfolio-trust-audit.md](research/06-portfolio-trust-audit.md) |
| 7 | Payload CMS & lead CRM architecture | [07-payload-crm-architecture.md](research/07-payload-crm-architecture.md) |
| 8 | Infrastructure, VPS & security plan | [08-infrastructure-vps-security.md](research/08-infrastructure-vps-security.md) |
| 9 | UX & design system brief | [09-ux-design-brief.md](research/09-ux-design-brief.md) |
| 10 | "How Gracewood beats D'LIFE in v1" product strategy | [10-product-strategy-v1.md](research/10-product-strategy-v1.md) |
