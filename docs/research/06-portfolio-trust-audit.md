# Agent 6 — Portfolio, Social Proof & Trust Content Audit

> Research report received 2026-12-18. Sources: dlifeinteriors.com gallery, projects, testimonials, company, FAQ, careers, CSR pages.

## Findings

**Portfolio** ([gallery](https://dlifeinteriors.com/gallery/), [videos](https://dlifeinteriors.com/home-interior-videos/), [projects](https://dlifeinteriors.com/completed-projects/)). Gallery has 266 uncaptioned images (alt text only) in one flat grid, all opening in a single Fancybox group; no albums, filters, search or project links. Load More adds 4 desktop/3 mobile. Video Gallery holds 9 YouTube embeds. Projects shows 36 cards: cover, client plus city or role, and a 4–13-image Splide carousel. No filters, detail pages, lightbox, BHK, scope, story, timeline, budget, video or testimonial link. Clients skew to Kerala/Bengaluru film celebrities.

**Testimonials** ([listing](https://dlifeinteriors.com/testimonials/), [Honey Rose](https://dlifeinteriors.com/testimonials/client/honey-rose/), [Prannoy HS](https://dlifeinteriors.com/testimonials/client/prannoy-hs/), [Surendra N M](https://dlifeinteriors.com/testimonials/client/mr-surendra-n-m-family/)). 85 cards carry photo, name, stars, quote, source and a "more" link. Only 8 desktop/4 mobile show initially; Load More reveals 2 at a time; no filters or search. 83/85 show 5 stars, two show 0; sources: 43 Facebook, 33 Google, 8 blank, 1 mislabelled "Thrissur". Only 11 names include a city; dates and project links are absent. Single pages repeat the same five fields. Three video reviews sit atop the listing.

**Trust and company** ([home](https://dlifeinteriors.com/), [company](https://dlifeinteriors.com/company/)). Trust bar: Since 2004, Premium Materials, 10-Year Warranty, 40 Working Days, 300 Projects/Month, Lifelong Support. Claims: 1,800+ staff; two factories; 350,000 sq ft on 5 acres with German machinery; 10-year woodwork warranty; UAE office. Story: founded 2004 in Kochi; formerly JM Lifestyle; in-house design–production–execution–after-sales. Inconsistencies: 14,000+ projects/customers vs 16,000+ customers; 30 showrooms vs 29 experience centres vs footer's 28 Indian numbers; "largest/most reliable" uncited; no certifications. Homepage adds a 6-card testimonial slider, three packages (₹6.37L–₹16.82L) and two factory photos.

**FAQ, careers, CSR** ([FAQ](https://dlifeinteriors.com/faq/), [careers](https://dlifeinteriors.com/careers/), [CSR](https://dlifeinteriors.com/csr/)). 14 uncategorised accordion FAQs cover scope, process, 35–40-day handover, cost from ₹6.37L, residential-only work, factories, 29 locations, warranty and immediate start; no search. Careers lists 40 vacancies with only title, qualification and experience; no filters, descriptions or job pages. Every Apply button opens one modal: name, phone, email, 40-option role dropdown (not prefilled), PDF-only CV. CSR has four generic priorities, a committee, two 2025 PDFs and uncaptioned photos: no outcomes or metrics, plus legacy entity names.

**Schema** ([home](https://dlifeinteriors.com/), [testimonials](https://dlifeinteriors.com/testimonials/)). Only WebPage, BreadcrumbList, WebSite and Organization JSON-LD; no Review, AggregateRating, FAQPage, LocalBusiness, VideoObject or JobPosting.

## Payload CMS 3 content model

- **Projects:** title/slug/status; client display name + consent; city/locality, property type, BHK, sq ft, style, budget band; start/handover; scope[], challenge/approach/outcome, materials; hero, before/after pairs, captioned gallery by room, walkthrough video; linked testimonial; featured; SEO.
- **Gallery:** albums (title, slug, cover, facets, order) + media (file, alt, caption, credit/consent, project ref, room, style, city, property type).
- **Testimonials + review submissions:** name, city, role, project ref, rating, quote, source + source URL, photo/video, verified (method, date, evidence), consent, featured. Submissions private: token, expiry, rate limit.
- **FAQs:** question, answer, category, service/city refs, order, featured.
- **Jobs + Applications:** job (title, slug, department, locations[], type, experience, qualifications, description, status, postedAt, SEO); application (job, name, phone, email, private CV, portfolio URL, note, consent, status, source).
- **Globals/blocks:** TrustStats (label, value, unit, asOf, basis); Showrooms (city, locality, address, geo, phones, WhatsApp, hours, photos, bookVisitUrl); CSR programmes/reports; Video (provider/id, title, type, project ref); block-builder Pages.

## Top 8 recommendations

1. **Project case-study hub (P0).** Filterable /projects (city, property type, BHK, style, budget band); template with before/after slider, scope, materials, timeline, budget band, walkthrough video, linked verified review and CTA. Replaces 36 image-only carousels.
2. **Verified review engine (P0).** Post-handover tokenised invite via WhatsApp/email; publish with consent, verified badge, date, city, project type and photo/video; filter by city/rating/type. Replaces the unverifiable all-5★ wall.
3. **Trust bar + proof register (P0).** One TrustStats global with as-of dates and basis drives hero/CTA bars; reconcile 14k/16k and 29/30; add CIN/GST, certifications, warranty PDF, factory virtual tour and team; drop uncited superlatives.
4. **Faceted gallery (P1).** Filter by city/room/style/property type; curated albums with shareable URLs; captions, alt text, AVIF/WebP and keyboard lightbox linking to projects/services. Replaces the 266-image dump.
5. **Showroom locator (P1).** City/pincode search, map, hours, call/WhatsApp, photos and book-a-visit; CMS-generated local pages with LocalBusiness schema.
6. **Careers + lightweight ATS (P1).** Indexable job pages with filters and full descriptions; job-specific apply with CV (PDF/DOCX) and portfolio upload to private storage; acknowledgements, pipeline, retention/consent and JobPosting schema.
7. **Searchable FAQ hub (P1).** Categories (Cost, Timeline, Process, Warranty, Locations), instant search, related FAQs per service/city, answer feedback and FAQPage schema on eligible Q&As.
8. **Schema + video proof layer (P1, ship alongside 1–7).** JSON-LD for Organization, LocalBusiness/Showroom, BreadcrumbList, ImageObject/ItemList, VideoObject, JobPosting, FAQPage and eligible Review/AggregateRating; mark up only verified, consented reviews; embed walkthrough and testimonial videos.
