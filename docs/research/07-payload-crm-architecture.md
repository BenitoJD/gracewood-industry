# Agent 7 — Payload CMS 3 + Lead CRM Architecture (Gracewood v1)

> Research report received 2026-12-18.

## 1. Payload CMS 3: verified state
- **Versions/compat:** **3.97.0** stable (Dec 16, 2026; critical security fixes — pin ≥3.97.0); **4.0.0-beta.15** is prerelease — stay on 3.x. Next.js `15.2.9–15.2.x`, `15.3.9–15.3.x`, `15.4.11–15.4.x`, or `16.4.5–16.x`; Node `^22.23.5 || ^24.22.3 || >=26.13.1`; no `cacheComponents`.
- **Core:** `/admin` via `app/(payload)`; collections, globals, blocks (`blockReferences`); collection/global/field access (boolean/`Where`; Local API bypasses by default); auth (cookies/JWT, API keys, lockout/verify); drafts/versions/autosave + scheduled publish (Jobs Queue); field-level localization; uploads with `imageSizes`, crop/focal point; Live Preview. Folders/dashboard widgets/localized status are beta.
- **Postgres:** `@payloadcms/db-postgres` (Drizzle + `pg`); `push` dev-only; production needs migrations or `prodMigrations` on container start; never mix push/migrate.
- **Plugins:** Redirects, SEO (`meta` + preview), Search (indexed), Import/Export (CSV; jobs runner unless sync), S3. Skip Multi-Tenant (single brand), Form Builder (custom Leads wins); Nested Docs optional. R2 on VPS: `@payloadcms/storage-s3` (`region:'auto'`, `forcePathStyle:true`, public domain, `disablePayloadAccessControl:true`); `storage-r2` is Workers-only.
- **Docker/VPS:** `output:'standalone'` multi-stage build; keep `sharp` binary/traced output, `.next/static`, `public`; ≥4 GB RAM/swap build (`NODE_OPTIONS=--max-old-space-size=4096`); R2 media, not container disk; migrate once before start; presigned direct-to-R2 uploads under Cloudflare limits.

## 2. Gracewood schema
**Conventions:** `slug*` = unique auto-slug; **DR** = drafts/autosave; **LP** = Live Preview on Pages, Packages, ProductCategories, Products, Projects, BlogPosts, Locations, Jobs, Showrooms, SiteSettings; public content has SEO `meta`; display collections share `order`/`isFeatured`. Routes: Pages `/{slug}` (Home=`home`), `/products/{room}[/{slug}]`, `/{section}/{slug}` for packages/projects/gallery/blog/locations/showrooms/careers.

| Collection / Global | Key fields, relationships |
|---|---|
| **Users** (auth) | name, email, role `admin\|editor\|sales\|viewer`, phone, locations[]; no public signup. |
| **Media** (upload) | alt*, folder, sizes thumb/card/hero/og, focal point/crop; R2. **Resumes** (private upload): file, name. |
| **Pages** | title, slug*, blocks [hero, statsBar, richText, imageText, uspGrid, room/package/product/project/gallery/testimonial showcases, processSteps, team, faq, leadFormCta, contactInfo, showrooms, ctaBanner]. |
| **Packages** | title, slug*, roomCategory→ProductCategories, priceFrom/onRequest, cover/gallery, highlights[], inclusions[], rooms[]{name, items[]{name, qty, image, product→Products}}, faqs→FAQs, relatedPackages, offerWindow. |
| **ProductCategories** | name, slug*, hero, intro, landing blocks, faqs→FAQs. |
| **Products** | name, slug*, category→ProductCategories, brand, price/onRequest, variants (finish/size), gallery, specs[], relatedProducts. |
| **Projects** | title, slug*, location→Locations, propertyType, budgetRange, completedAt, beforeAfter gallery[], story, productsUsed→Products, packageUsed→Packages, testimonials→Testimonials. |
| **GalleryAlbums** | title, slug*, albumType, room→ProductCategories, cover, images[]{image→Media, caption}. |
| **Testimonials** | authorName, location→Locations, project→Projects, rating 1–5, quote, photo, isApproved. |
| **BlogPosts** | title, slug*, excerpt, heroImage, content (Lexical), author→Authors, category→BlogCategories, publishedAt. **BlogCategories**: name, slug*, description. **Authors**: name, slug*, role, bio. |
| **FAQs** | question, answer, related refs (Packages/Products/Locations), isActive. |
| **Locations** | city, slug*, hero, intro, whyChooseUs[], areasServed[], featured packages/projects/testimonials/FAQs, nearbyLocations→self, phone/WhatsApp override. |
| **Showrooms** | name, slug*, location→Locations, address, phone/WhatsApp, hours[], cover/gallery[], mapEmbed. |
| **Leads / LeadActivities** | CRM schema — see §3. |
| **Jobs** | title, slug*, department, location→Locations, employmentType, experience, salaryRange, requirements[], isActive. |
| **Applications** | job→Jobs, name, email, phone, city, portfolioUrl, resume→Resumes, status `new\|screening\|interview\|offered\|hired\|rejected`, assignedTo→Users, consent; private. |
| **Redirects** | from, to (doc/URL), type 301/302. |
| **SiteSettings** (global) | logos, favicon, phones[], WhatsApp number+message, email, socials[], stats[], header/footer nav (link: page/URL), SEO defaults, analytics IDs. |
| **LeadSettings** (global) | notificationEmails[], timezone `Asia/Kolkata`, business hours, response SLA, assignment rule, WhatsApp templates[], auto-reply copy, spam thresholds. |

## 3. Lead CRM
- **Capture/spam:** Forms POST to a Route Handler (`Leads.create:false`): validate → Turnstile `siteverify` → honeypot/min-fill time → IP+phone rate limit (Redis/Cloudflare) → normalize Indian phone to E.164 + lowercase email → `dedupeKey` → Local API create. Store source, page URL, UTM/click IDs/referrer, consent version/time, hashed IP, `spamStatus`.
- **Sources:** `free_estimate`, `callback`, `contact`, `whatsapp_click` (tracked `/go/whatsapp` → `wa.me`), `phone`, package/product/project enquiry, `showroom_walkin`, `referral`, `google_ads`, `meta_ads`.
- **Pipeline:** `new → contacted → qualified → consultation_scheduled → proposal_sent → won`; terminal `lost` (`lostReason`) or `junk`; plus `priority`, `score`, `tags[]`, `value`, `assignedTo→Users(sales)`, `nextFollowUpAt`, `duplicateOf`.
- **Assignment:** LeadSettings auto-assign (round-robin by location/team); Sales claim unassigned; Admin reassigns.
- **Activity/reminders:** `LeadActivities`: lead→Leads, kind `note|call|email|whatsapp|stage_change|assignment|follow_up|system`, body, meta, dueAt, completedAt, createdBy→Users; append-only, hooks auto-log. Follow-ups sync `nextFollowUpAt`/`lastActivityAt`; Jobs Queue (`waitUntil=dueAt`) reminds assignee. Leads indexes: `dedupeKey`, `stage+assignedTo`, `nextFollowUpAt`, `createdAt`.
- **Duplicates:** beforeChange matches `dedupeKey`/phone/email on recent leads → `possible_duplicate`, `duplicateOf`; Admin merge moves activities, keeps earliest consent, marks loser `merged`.
- **Export/notifications:** Admin CSV via Import/Export plugin (redact via `before` hooks); Sales scoped export uses same read constraint + audit log. Jobs Queue: team email, auto-reply, WhatsApp Cloud API template (opt-in), assignment alerts, overdue digest.
- **Metrics:** role-scoped dashboard: new leads, funnel by stage, source/city, median first response, overdue follow-ups, won value, lost reasons.

### Permissions matrix
| Area | Admin | Editor | Sales | Viewer |
|---|---|---|---|---|
| Content/Media/Jobs/Redirects | Full/publish/delete | Create/update/publish | Read-only catalog | Read-only |
| Applications/Resumes | Full | Read/update status | — | — |
| Leads | All + assign/merge/delete/export | — | Assigned/unassigned: update stage/notes/follow-ups, claim; own export; no delete/merge/reassign | Read-only; no export |
| LeadActivities | All | — | Create/read own leads | Read |
| Users/Settings | Full | Own profile | Own profile | Own profile |

## 4. Admin UX extras
- Branded admin (nav groups Content/Catalog/Locations/CRM/HR/Settings); role-aware custom dashboard (widgets experimental): KPIs, overdue follow-ups, unassigned queue.
- Leads: custom Kanban/list (`views.list`, drag-to-stage) + quick-action edit (call/WhatsApp/copy, stage, follow-up, timeline, duplicate banner).
- Bulk edit/delete/publish + custom Assign/Stage/Tag/Junk/Export; Query Presets saved views ("My hot leads", "Overdue", "Unassigned new", "Won this month").
- Global admin search: `listSearchableFields` on leads + command palette; public Search plugin; Media Folders (beta) + tags + required alt.

## Sources
Payload v3.97.0 release notes; Payload security update post; Payload 4 beta post; Payload docs: installation, postgres, migrations, access control, authentication, drafts, localization, uploads, storage adapters, blocks, live preview, jobs queue, deployment, plugins (redirects, seo, search, import-export), query presets, folders, custom components (dashboard, list view).
