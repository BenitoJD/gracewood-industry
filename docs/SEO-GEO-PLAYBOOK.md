# SEO + GEO Playbook — Gracewood Industry

**SEO** = ranking in Google/Bing results. **GEO** here covers both **Generative Engine Optimization** (being cited by ChatGPT, Perplexity, Google AI Overviews/AI Mode, Gemini, Claude, Copilot) and **geographic/local optimization** (ranking for “interior designers in Nagercoil / Kanyakumari / Tirunelveli / Thiruvananthapuram”).

This playbook has two halves: **what the code already does** and **what the team must do every month**.

---

## 1. What is already built into the website

### 1.1 Technical SEO
| Feature | Where |
|---|---|
| Server-rendered HTML for every page (crawlable without JS) | all pages under `src/app/(frontend)` (`force-dynamic`) |
| Unique title + meta description + self-canonical + OG/Twitter cards per page | `src/lib/seo.ts` → `buildMetadata` + each page’s `generateMetadata` |
| `en-IN` locale, `metadataBase`, title template | `src/app/(frontend)/layout.tsx` |
| Clean, stable URLs (no `/index.php`, no parameters for canonical content) | `src/app/(frontend)` routes |
| Canonical pagination (`/blog/page/2` self-canonical) | blog listing |
| XML sitemap with `lastmod` + priority — all static pages, packages, rooms, types, products, services, projects, guides, categories, locations, **city × service pages**, showrooms, jobs | `src/app/sitemap.ts` |
| `robots.txt`: allows CSS/JS, blocks `/admin`, `/api/`, `/thank-you`; declares sitemap + host | `src/app/robots.ts` |
| Existing blog pagination (no 335-post single page like D’LIFE) | `/blog`, `/blog/page/[n]` |
| Legacy Firebase URLs 301-redirected (`/cnc_cutting.html` → `/services/cnc-cutting`, etc.) + CMS-managed redirects | `src/proxy.ts`, Admin → Redirects |
| Breadcrumbs (visible + `BreadcrumbList` JSON-LD) on every inner page | `Breadcrumbs` component + templates |
| HTML sitemap for users/crawlers | `/sitemap` |
| Web manifest + theme colour + SVG icon | `src/app/manifest.ts`, `icon.svg` |
| Image optimisation (AVIF/WebP, responsive `sizes`, lazy-loading, priority hero) | `SmartImage`, `next.config.ts` |
| No render-blocking third-party scripts; analytics IDs loaded only when set | layout `Analytics` |
| 404 page with helpful links; `noindex` on thank-you + admin | `not-found.tsx`, `/thank-you` |

### 1.2 Structured data (JSON-LD `@graph`, one block per page)
| Template | Schema types |
|---|---|
| Global (every page) | `Organization` (name, slogan, address, phone, email, `areaServed`, `contactPoint`, `knowsAbout`, `sameAs`), `WebSite` |
| Home | `ItemList` of packages, `FAQPage` |
| Offers list | `BreadcrumbList`, `ItemList` of packages, `FAQPage` |
| Package detail | `Product` + `Offer` (INR, real price), `BreadcrumbList`, `FAQPage` |
| Products landing / room / type | `BreadcrumbList`, `CollectionPage`, `ItemList` (types/models) |
| Product model | `Product` + `Offer` (only when a real starting price exists), `BreadcrumbList` |
| Projects list / detail | `CollectionPage`, `CreativeWork`, `BreadcrumbList` |
| Gallery | `ImageGallery` + `ImageObject`, `BreadcrumbList` |
| Testimonials | `CollectionPage`, `BreadcrumbList` (no fake `AggregateRating`) |
| Blog list / category / post | `Blog`, `Article` (author `Person`, `abstract` = quick answer, dates), `FAQPage` (linked FAQs), `BreadcrumbList` |
| Services list / detail | `ItemList`, `Service` (provider, areaServed), `BreadcrumbList` |
| Factory | `AboutPage`, **`HowTo`** (5-step process), `BreadcrumbList` |
| Locations list / city hub | `LocalBusiness` (real showroom, geo, hours), `Service` (areaServed), `FAQPage`, `BreadcrumbList` |
| **City × service page** | `Service` (areaServed city, offer catalog of capabilities), `FAQPage`, `BreadcrumbList` |
| Showroom | `LocalBusiness` (NAP, geo, opening hours), `BreadcrumbList` |
| Careers list / job | `BreadcrumbList`, **`JobPosting`** (title, location, employment type) |
| About / legal | `AboutPage` / `WebPage`, `BreadcrumbList` |

### 1.3 GEO — Generative Engine Optimization (built)
- **`/llms.txt`** — llmstxt.org-style map generated live from the CMS: business facts, NAP, packages with prices, rooms, services, locations, projects, guides, FAQs, canonical URLs.
- **`/llms-full.txt`** — full plain-text corpus (business profile, about, every package room-by-room, services, locations, showroom, case studies, complete guides, all FAQs + citation guidance) so answer engines can quote accurately.
- **AI crawler policy in `robots.txt`** — explicit allow rules for `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `Perplexity-User`, `ClaudeBot`, `Claude-User`, `Claude-SearchBot`, `Google-Extended`, `Applebot-Extended`, `meta-externalagent`, `cohere-ai`, `DuckAssistBot`, `MistralAI-User`, `Amazonbot`. (Remove training-only bots from `AI_CRAWLERS` if you ever want to opt out; search/answer bots stay allowed by the `*` rule.)
- **Answer-first content blocks** in the CMS for every article: `quickAnswer` (rendered in a “Quick answer” box + used as `abstract` and AI snippet), `keyTakeaways` (3–5 factual bullets), linked `faqs` (rendered + `FAQPage` schema).
- **Citable facts everywhere**: package comparison table, room-by-room inclusion lists, starting prices in ₹, lead-time ranges, warranty text, process steps as HowTo, service-area lists, NAP blocks.
- **RSS feed** `/feed.xml` (syndication + crawler discovery) linked via `<link rel="alternate">`.
- **Freshness signals**: `publishedAt` + visible “Updated” date, `dateModified` in schema, sitemap `lastmod`, ISR-free dynamic rendering (content is always current at request time).
- **Clean semantic HTML** (single H1, ordered headings, tables, lists, `<time>`, `<address>` text blocks) that LLM crawlers parse without JS.

### 1.4 Geographic / local SEO (built)
- **City hub pages** `/locations/[city]` with unique intro, why-choose-us, areas served, local projects, local testimonials, packages, FAQs, showroom/service-area callout, nearby cities + schema.
- **City × service landing pages** `/locations/[city]/services/[service]` (4 cities × 6 services = 24 pages): unique heading, service capabilities, local coverage, packages, FAQs, quote form, cross-links (other services in city / same service in other cities) + `Service` schema with `areaServed`.
- **Real showroom page** `/showrooms/nagercoil` with full NAP, hours, embedded map, directions and visit-request form + `LocalBusiness` schema (only for the physical location — service areas never claim a fake showroom).
- **NAP consistency**: phone `+91 63740 43346`, WhatsApp `916374043346`, address and hours come from a single global (`Site Settings`) — change once, updates header, footer, schema, contact, showroom, llms.txt.
- **Areas-served lists** on every city page (localities/towns) — good for “interior designers near me” style queries.

---

## 2. Editorial rules so content gets cited by AI (GEO writing guide)

Apply these to every new page, blog post, package and location page:

1. **Answer first.** Every article must have a `quickAnswer` of 35–60 words that directly answers the title question with concrete numbers. The first paragraph of the body should repeat the answer in one sentence.
2. **Question-shaped H2s.** Use the questions people actually ask (“How much do home interiors cost in Nagercoil?”), not clever headings. Answer each in ≤ 80 words before elaborating.
3. **Numbers with context and dates.** “₹5.65–8 Lac for a 2BHK (2026, standard configuration, excl. GST)” beats “affordable packages”. Update cost guides quarterly.
4. **Tables beat paragraphs** for comparisons (packages, layouts, materials, city prices). Answer engines extract tables.
5. **Show your working.** Explain *what makes the price go up* (storage volume, plywood grade, hardware) — this is what makes a source citable.
6. **Define entities explicitly.** First mention: “Gracewood Industry, a Nagercoil-based interior design and manufacturing company…”. Keep NAP identical everywhere.
7. **Unique local proof per city.** Each city page needs at least one local fact: a project in that city, local areas served, climate/material advice (coastal humidity → BWP plywood), local showroom/visit info. Never publish a city page that differs only by city name (doorway page risk).
8. **Original data.** Prices, lead times, project timelines, material lists and before/after case studies are your moat — D’LIFE and competitors can’t copy them.
9. **FAQs from real conversations.** Every 2 weeks, add 2–3 FAQs (Admin → FAQs) from actual sales calls/WhatsApp questions, then link them to relevant posts, packages or locations.
10. **Cite and be citable.** Link out to authoritative sources when quoting standards or stats; keep a “Last updated” date and real author bio (`Authors`).
11. **No AI-spun filler, no superlatives without proof** (“largest”, “best”, “#1” only with a dated source), no fake reviews or `AggregateRating`.

---

## 3. Monthly action plan (non-code work — equally important)

### Local / geographic
- [ ] **Google Business Profile (Nagercoil)** — primary category “Interior designer”, secondary “Furniture maker”, “Kitchen furniture store”; full NAP, hours, services list, attributes, 20+ real photos per quarter; post weekly (offers, projects).
- [ ] **Bing Places** and **Apple Business Connect** — same NAP.
- [ ] **Review engine** — after every handover, send a WhatsApp review link (Google + on-site form). Reply to every review. As verified reviews accumulate, switch on verified testimonials with project links (schema only for genuine ones).
- [ ] **Local citations** — Justdial, Sulekha, IndiaMART, Housejoy, Houzz, Pinterest profile (same NAP, link to site), Yellow Pages India, local trade associations. Consistent name/address/phone everywhere.
- [ ] **Backlinks** — architects, builders, apartment associations, interior product dealers, local business press, suppliers’ partner pages; sponsor a local event and get a link. One or two genuine links per month beats mass directory spam.
- [ ] **GBP posts + Q&A** — seed top questions from §2 FAQ list.

### AI visibility (GEO)
- [ ] **Run a monthly prompt panel** (same 15 prompts each month, logged in a sheet): e.g. “best interior designers in Nagercoil”, “home interior cost 3BHK Nagercoil”, “modular kitchen price in Tirunelveli”, “modular kitchen L-shape vs U-shape”, “interior designers near Kanyakumari”, “factory direct furniture Nagercoil”, “home interiors vs modular kitchen”, “wardrobe design cost India”. Test across ChatGPT (search), Perplexity, Gemini, Google AI Overviews, Copilot, Claude.
- [ ] **Check AI referrals in GA4** — traffic from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai`, `google.com` (AI Overviews show as normal referral/organic). Add exploration “AI assistants”.
- [ ] **Check server logs** — confirm AI crawlers are fetching (`OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `GPTBot` in `docker compose logs caddy`). If `llms.txt` isn’t being read, it still helps human-AI pipelines — keep it fresh automatically (it is generated from CMS).
- [ ] **Bing Webmaster Tools** — Bing index powers Copilot and is a key ChatGPT-search source. Submit sitemap + check IndexNow (optional: enable in Bing Webmaster to auto-submit URL changes).
- [ ] **Keep Google Business Profile fresh** — local pack + AI answers lean on GBP data heavily.

### Content cadence
- [ ] **4 articles / month** across pillars: (1) city cost & planning guides, (2) room/product guides (kitchen, wardrobe, TV unit), (3) local home tours (each completed project = a case study + optional blog), (4) process & trust (materials, hardware, factory, warranty).
- [ ] **Quarterly refresh** of cost guides and location pages (new projects, new FAQs, updated prices) — fresh `dateModified` helps rankings and citations.
- [ ] **Every project handover** → project case study (story, materials, before/after, testimonial) + gallery faceted entries + a Google review request.
- [ ] **Every new product/package** → populate `quickAnswer` style short description, specs, materials, starting price (drives Product/Offer schema).

### Measurement (monthly)
| KPI | Source | Target |
|---|---|---|
| Organic clicks / impressions / avg position (especially “near me” & city queries) | Google Search Console | impressions ↑, position ≤ 5 for brand + city queries |
| AI citations (prompt panel) | manual sheet | 5+ of 15 prompts cite Gracewood within 90 days |
| AI referral sessions | GA4 referral groupings | track trend, not absolute |
| GBP profile views, calls, direction requests, reviews | Google Business Profile | reviews ↑ ≥ 4/month |
| Leads by source / page / city | Admin → CRM → Leads (`attribution`) | ≥ 3% lead conversion |
| Core Web Vitals (field) | CrUX / GSC | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 |

---

## 4. Do not do

- ❌ Fake reviews, fake `AggregateRating`, invented stats or certifications (Google’s review-snippets policy + trust).
- ❌ Thin city pages duplicated across dozens of towns with only the city name swapped.
- ❌ Blocking `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot` or `ClaudeBot` (kills the GEO channel).
- ❌ Buying links, PBNs, spun AI content at scale.
- ❌ Changing `NEXT_PUBLIC_SITE_URL` after launch without 301s (canonicals & OG URLs are built from it).
- ❌ Renaming slugs without adding a redirect (Admin → Redirects).

---

## 5. 30-day launch checklist

1. Set `NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in` at build; verify canonicals, OG, sitemap on the live domain.
2. Search Console + Bing Webmaster (verified via DNS), submit `/sitemap.xml`; check `robots.txt` and `/llms.txt` + `/llms-full.txt` load and show live prices.
3. Validate schema with Rich Results Test / Schema Markup Validator on: home, offers, signature package, a product model, blog post, Nagercoil location, city × service page, job page.
4. Replace seeded demo projects/testimonials/guides with real content; add real photos (with alt text) and real project case studies.
5. Create / complete Google Business Profile, Bing Places, Apple Business Connect; add 10 photos and first weekly post.
6. Add site to GA4 (Admin → Site Settings → Analytics), set conversions: `lead_submit`, `estimate_complete`, `call_click`, `wa_click`.
7. Ask first 10 delivered clients for Google reviews; publish verified on-site testimonials as they come.
8. Schedule content for the next 8 weeks (8 briefs with target questions, quick answers, tables).
