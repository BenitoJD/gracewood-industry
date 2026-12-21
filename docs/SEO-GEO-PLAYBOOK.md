# SEO + GEO Playbook: Gracewood Industry

**SEO** = ranking in Google and Bing results. **GEO** here covers both **Generative Engine Optimization** (being cited by ChatGPT, Perplexity, Google AI Overviews / AI Mode, Gemini, Claude and Copilot) and **geographic / local optimization** for CNC job-work queries around Nagercoil and the coverage areas.

Gracewood Industry is a **trade-only CNC job-work and panel-processing factory** at Chettikulam, Nagercoil, Tamil Nadu. It has **one physical factory and pickup point**. Nagercoil and Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala) are **service coverage areas** for pickup and delivery/Porter at actuals, not branches or showrooms. Gracewood does not design, assemble, finish, install or sell finished furniture or interiors.

This playbook has two halves: what the code already does, and what the team must do every month.

---

## 1. What is already built into the website

### 1.1 Technical SEO

| Feature | Where |
|---|---|
| Server-rendered HTML for every page (crawlable without JS) | `src/app/(frontend)` pages (`force-dynamic` where content changes) |
| Unique title, meta description, self-canonical and OG/Twitter cards per page | `src/lib/seo.ts` `buildMetadata` and each page's `generateMetadata` |
| `metadataBase`, `en-IN` lang/locale and title template | `src/app/(frontend)/layout.tsx` |
| RSS alternate link on pages with metadata | `buildMetadata` adds `application/rss+xml` to alternates |
| Canonical pagination (`/blog/page/2` self-canonical) | blog listing routes |
| XML sitemap with `lastmod` where CMS dates exist, sensible priorities and de-duplication | `src/app/sitemap.ts` |
| `robots.txt`: allows search and AI crawlers, allows `/api/media/` for public images, blocks `/admin`, `/api/`, `/thank-you` and `/search`, declares `Host` and `Sitemap` | `src/app/robots.ts` |
| Legacy redirects plus retired URL redirects | `src/proxy.ts`, `/locations/[city]` and `/locations/[city]/services/[service]` routes, Admin Redirects |
| Visible breadcrumbs and `BreadcrumbList` JSON-LD | `Breadcrumbs` component and page templates |
| HTML sitemap for users and crawlers | `/sitemap` |
| Web manifest with correct 192 and 512 px icon sizes | `src/app/manifest.ts` |
| Image optimisation (WebP via custom `/img` loader, responsive sizes, art-directed `<picture>`, lazy-loading, priority hero, persistent derivative cache) | `SmartImage`, `src/app/img/route.ts`, `next.config.ts` |
| No render-blocking third-party scripts; analytics IDs load only when set | root layout `Analytics` |
| Helpful 404 page; `noindex` on `/thank-you` and `/search` | `not-found.tsx`, page metadata |
| Structured data escaping for `<`, U+2028 and U+2029 | `src/components/seo/JsonLd.tsx` |

### 1.2 Actual URL structure

- Core pages: `/`, `/offers`, `/estimate`, `/style-quiz`, `/design-and-build`, `/products`, `/services`, `/projects`, `/gallery`, `/videos`, `/blog`, `/factory`, `/locations`, `/about`, `/faq`, `/contact`, `/careers`, `/referrals`, `/testimonials`, `/sitemap`, `/privacy-policy`, `/terms`.
- Offer detail: `/offers/{slug}`.
- Service detail: `/services/{slug}`.
- Component catalog: `/products/{category}`, `/products/{category}/{type}`, `/products/{category}/{type}/{model}`.
- Case study, guide, category, testimonial and job detail: `/projects/{slug}`, `/blog/{slug}`, `/blog/category/{slug}`, `/testimonials/{slug}`, `/careers/{slug}`.
- Single factory and pickup point: `/showrooms/nagercoil`.
- Retired URLs: `/locations/{city}` redirects to `/showrooms/nagercoil` (Nagercoil) or `/locations#service-areas` (other coverage cities). `/locations/{city}/services/{slug}` redirects to `/services/{slug}`. Do not recreate city x service doorway pages.

### 1.3 Structured data (JSON-LD `@graph`, one block per page)

| Template | Schema types and key properties |
|---|---|
| Global (every page) | `Organization` (`@id /#organization`: name, alternateName, slogan, description, url, logo resolving to `/logo/gracewood-logo.png` or CMS logo, image, email, telephone, `PostalAddress` from Site Settings, `areaServed` coverage cities, `contactPoint` with email, language list, contact URL and parsed `hoursAvailable`, `knowsAbout`, `sameAs`), `WebSite` (`@id /#website`, publisher, copyright holder, `inLanguage`) |
| Home | `ItemList` of published job-work packages (links to `/offers/{slug}`) |
| Offers list | `BreadcrumbList`, `ItemList` of packages, `FAQPage` when cost FAQs exist |
| Offer detail | `Product` with nested `Offer` (INR, real `offerPrice`, availability, seller organization reference, VAT extra), `BreadcrumbList`, `FAQPage` |
| Products hub | `BreadcrumbList`, `ItemList` of component categories |
| Component category / type | `BreadcrumbList`, `CollectionPage` (type pages include `mainEntity` `ItemList` of products) |
| Product model | `BreadcrumbList`, `Product` with description, brand, category, material, specs as `PropertyValue`, normalized image and `Offer` only when a real `startingPrice` exists |
| Services hub | `BreadcrumbList`, `ItemList` of services |
| Service detail | `BreadcrumbList`, `Service` with canonical `/services/{slug}` URL, provider organization reference and coverage `areaServed` |
| Projects list / detail | `BreadcrumbList`, `CollectionPage`; detail has `CreativeWork` with creator/publisher references, location, image, dates, scope keywords and materials |
| Gallery | `BreadcrumbList`, `ImageGallery` with `ImageObject` entries and publisher reference |
| Videos | `BreadcrumbList`, `VideoObject` per active clip (thumbnail, upload date, content or embed URL, duration, publisher) |
| Blog index / category / post | `BreadcrumbList`, `Blog`; post has `Article` with headline, abstract from `quickAnswer`, image, dates, author `Person` or organization, publisher, canonical URL in `mainEntityOfPage` and `url`, `articleSection`, linked `FAQPage` |
| FAQ, contact, estimate | `BreadcrumbList`, `FAQPage`; estimate also `WebApplication` |
| How job work works / factory | `BreadcrumbList`, `Service` or `AboutPage`, `HowTo` with ordered steps |
| Locations hub | `BreadcrumbList`, `FAQPage` |
| Factory and pickup point (`/showrooms/nagercoil`) | `BreadcrumbList`, `LocalBusiness` (NAP, cleaned `PostalAddress`, `geo` only when showroom lat/lng exist, `hasMap`, `priceRange`, coverage `areaServed`, `image` with local fallback, `parentOrganization`, `openingHoursSpecification` parsed from hours text, logo), `FAQPage`; no fake `AggregateRating` |
| Careers list / detail | `BreadcrumbList`; detail has `JobPosting` (title, description, datePosted, validThrough, employmentType, hiringOrganization, jobLocation, salary when present, qualifications, experience) |
| About / legal / sitemap / referrals | `AboutPage` or `WebPage`, `BreadcrumbList` where applicable |

Note: `serviceSchema` never builds `/locations/{city}/services/{slug}` URLs, even if a city is passed. Service detail pages always point at `/services/{slug}`. `locationSchema` returns a `Service` for coverage areas and a `LocalBusiness` only for the physical location.

### 1.4 GEO: Generative Engine Optimization (built)

- **`/llms.txt`**: compact llmstxt.org-style map generated live from the CMS. Covers business facts, single factory address, NAP, hours, coverage areas and localities, package rates, core processes, trade-only boundary, main pages including `/design-and-build`, `/style-quiz`, `/locations`, `/showrooms/nagercoil`, `/contact`, `/videos`, `/careers` and others, category and type links, services, showroom, case studies, latest guides, short FAQs, citation guidance and links to `/llms-full.txt`, `/sitemap.xml`, `/sitemap` and `/feed.xml`.
- **`/llms-full.txt`**: complete plain-text corpus for retrieval and citation. Includes business profile from Site Settings, about content, key pages and tools, every package scope group and rate, full component catalog (categories, types, products, materials, finishes, indicative prices and lead times), services, factory and pickup details with coverage localities, case studies, complete guide text, video gallery, careers, all FAQs grouped by category and citation guidance.
- **AI crawler policy in `robots.txt`**: wildcard and explicit allow rules for `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `Perplexity-User`, `ClaudeBot`, `Claude-User`, `Claude-SearchBot`, `Google-Extended`, `GoogleOther`, `Applebot-Extended`, `meta-externalagent`, `cohere-ai`, `CCBot`, `DuckAssistBot`, `MistralAI-User` and `Amazonbot`. Remove training-only bots from `AI_CRAWLERS` if a policy opt-out is ever needed; search and answer bots remain allowed by the wildcard rule.
- **Public media access**: `Disallow: /api/` still protects private endpoints, while `Allow: /api/media/` keeps public CMS images and logos fetchable by search and AI crawlers. Production object storage served at `/media/` is already allowed.
- **Answer-first content blocks** in the CMS for articles: `quickAnswer` (rendered as “Quick answer” and used as `Article.abstract`), `keyTakeaways` (factual bullets) and linked `faqs` (rendered and emitted as `FAQPage`).
- **Citable facts**: package comparison scopes, indicative per-sheet, per-metre and per-panel rates in INR, GST extra wording, lead times, sheet counts, machine positioning accuracy and process steps as `HowTo`.
- **RSS feed** `/feed.xml`: RSS 2.0 for the latest 30 trade guides with absolute links, atom self link, categories, quick-answer descriptions and `lastBuildDate` from the latest post update. It is also advertised on pages through the alternate metadata link.
- **Freshness signals**: `publishedAt`, visible updated date, `dateModified` in `Article`, sitemap `lastmod` from CMS timestamps where available, and dynamic rendering so content is current at request time.
- **Semantic HTML**: single H1, ordered headings, lists, tables, `<time>`, `<address>` blocks, crawlable without JS.

### 1.5 Geographic / local SEO (built)

- **One physical location**: `/showrooms/nagercoil` and `/locations` describe the working factory and pickup counter at 26J, Rajjakamangalam Road, Chettikulam, Nagercoil. These pages do not claim a furniture showroom, interior design studio or multiple branches.
- **Coverage, not branches**: Nagercoil and Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala) are described as service coverage areas. Pickup is at Chettikulam; delivery or Porter is arranged at actuals. Coverage localities are stored on the Nagercoil location record in the CMS and surfaced in `/llms-full.txt`.
- **Retired doorway URLs**: city hub and city x service URLs are permanently redirected. Do not add new city pages unless there is real, unique local proof and a clear business need.
- **NAP consistency**: phone `+91 63740 43346`, WhatsApp `916374043346`, email and address come from Site Settings and Showroom records. Change once and header, footer, schema, contact page, showroom page, `llms.txt` and `llms-full.txt` update from the same source.
- **Local proof**: coverage route board, directions, factory visit steps, local case studies, locality list and trade-only FAQ on the factory and coverage pages.

---

## 2. Editorial rules so content gets cited by AI (GEO writing guide)

Apply these to every new page, guide, package, component and case study:

1. **Answer first.** Every article must have a `quickAnswer` of 35 to 60 words that directly answers the title question with concrete numbers or facts. Repeat the answer in one sentence in the first body paragraph.
2. **Question-shaped H2s.** Use trade questions such as “How much does CNC cutting cost per 8×4 sheet in Nagercoil?”, “What is the difference between cut size and finished size with edge banding?” or “How many sheets does a wardrobe carcass batch need?”. Answer each in 80 words or fewer before elaborating.
3. **Numbers with units, context and dates.** Write “From ₹450 per 8×4 sheet for CNC cutting and nesting on customer-supplied boards, GST extra, indicative rates for 2026” instead of “affordable rates”. Update rate guides quarterly and keep package prices in sync with the CMS.
4. **Tables beat paragraphs.** Use tables for process rates, package comparisons, edge-tape options, board grades and turnaround bands. Answer engines extract tables well.
5. **Show your working.** Explain what moves the quote: sheet count, cut-list clarity, 0.8 mm vs 2 mm tape, ABS or PUR, custom boring templates, second-face lamination, setup or minimum billing, trial cuts, rush slots and delivery or Porter at actuals.
6. **Define entities explicitly.** On first mention write “Gracewood Industry, a trade-only CNC job-work and panel-processing factory in Chettikulam, Nagercoil”. Keep name, address, phone, WhatsApp and hours identical everywhere.
7. **State the trade-only boundary.** Gracewood machines components from cut lists, DXF/DWG/PDF/Excel files and drawings. It does not design, prepare shop drawings, assemble, finish, polish, install or sell finished furniture or interiors, and it never contacts a trade partner's client.
8. **Treat coverage areas as coverage.** Never imply Gracewood has a showroom or branch in Kanyakumari, Tirunelveli or Thiruvananthapuram. Say pickup is at Chettikulam and delivery or Porter is arranged at actuals.
9. **Original data is the moat.** Real machine list, process rates, batch sizes in sheets, turnaround after cut-list approval, material notes, first-article checks and label and packing details cannot be copied by directory sites.
10. **FAQs from real conversations.** Every two weeks add two or three FAQs from sales calls and WhatsApp questions, then link them to relevant services, packages, products or guides.
11. **Cite and be citable.** Link to authoritative standards or supplier data when quoting material grades or hardware specs. Keep a visible updated date and a real author record.
12. **No AI-spun filler, no unproven superlatives, no fake reviews or ratings.** Avoid “best”, “largest” or “#1” without a dated source. No `AggregateRating` unless genuine, verifiable review data exists.

---

## 3. Monthly action plan (non-code work, equally important)

### Local and geographic

- [ ] **Google Business Profile (single Nagercoil / Chettikulam location)**: use the closest accurate primary category for CNC job work / woodworking, for example “CNC machining service” or “Woodworking shop”, and accurate secondary categories such as “Cabinet maker” only if they describe the machining work. Do not use “Interior designer”. Keep NAP, hours, services list and real factory photos current. Post weekly updates such as package rates, job-work batch examples and factory visit notes.
- [ ] **Bing Places and Apple Business Connect**: same single-location NAP and hours.
- [ ] **Review engine**: after every batch handover, send a WhatsApp Google review link to the trade customer. Reply to every review. Publish on-site testimonials only with consent (schema only for genuine ones, never fake `AggregateRating`).
- [ ] **Local citations**: Justdial, Sulekha, IndiaMART, TradeIndia if relevant, Yellow Pages India, local trade associations, plywood/laminate dealer partner pages and business directories. Use identical name, address and phone. Do not create fake branch listings in other cities.
- [ ] **Backlinks**: carpenters, modular kitchen and wardrobe studios, furniture makers, fit-out contractors, builders, architects, hardware and laminate suppliers, local business press. One or two genuine links a month beats mass directory spam.
- [ ] **Google Business Profile posts and Q&A**: seed the top questions from the site FAQ and answer them with links to the relevant pages.

### AI visibility (GEO)

- [ ] **Run a monthly prompt panel** with the same 15 prompts each month, logged in a sheet. Example CNC job-work prompts for this market: “CNC job work in Nagercoil”, “CNC panel cutting rates Nagercoil”, “CNC nesting job work near Kanyakumari”, “cold press lamination job work Nagercoil”, “edge banding job work Tirunelveli”, “side boring job work Thiruvananthapuram”, “CNC job work for kitchen studios Nagercoil”, “CNC job work for wardrobe makers Tirunelveli”, “trade-only panel processing factory Nagercoil”, “woodworking CNC job work Chettikulam”, “CNC cutting per sheet price India”, “cut list DXF CNC machining cost Nagercoil”, “panel processing job work near me”, “CNC job work rates 2026”, “CNC job work without design or installation”. Test across ChatGPT search, Perplexity, Gemini, Google AI Overviews / AI Mode, Copilot and Claude.
- [ ] **Track citations and URLs**: record whether Gracewood is cited, which page is cited and whether the facts are accurate. Fix any page that is cited with stale rates or branch/interior-design wording.
- [ ] **Check AI referrals in GA4**: traffic from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai` and Google organic / AI Overviews. Build a GA4 exploration called “AI assistants”.
- [ ] **Check server logs**: confirm `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot` and `GPTBot` are fetching pages and `/api/media/` images. If an assistant does not read `llms.txt`, the corpus still supports human-AI pipelines; keep it generated from CMS data.
- [ ] **Bing Webmaster Tools**: Bing feeds Copilot and is a major ChatGPT search source. Submit `/sitemap.xml`; enable IndexNow if available for automatic URL submission.
- [ ] **Keep Google Business Profile fresh**: local pack and AI answers rely heavily on current profile data, real photos and reviews.

### Content cadence

- [ ] **4 articles / month** across pillars: (1) rates, cost and cut-list planning, (2) materials and machine processes such as plywood grades, edge tape, cold press lamination and boring, (3) job-work case studies and batch walkthroughs, (4) process, quality and trade-only trust topics.
- [ ] **Quarterly refresh** of rate guides, package pages, service pages and FAQ answers. Fresh `dateModified` and updated content help rankings and citations.
- [ ] **Every batch handover** gives a case study (cut list, sheets, processes, materials, turnaround, outcome), gallery entries with real alt text, a linked testimonial if consented and a Google review request.
- [ ] **Every new package, product or service** gets a `quickAnswer` style summary, specs, inclusions, indicative price where real, materials and lead time so Product, Offer and Service schemas stay complete.

### Measurement (monthly)

| KPI | Source | Target |
|---|---|---|
| Organic clicks, impressions and average position for CNC job-work and coverage-area queries | Google Search Console | impressions rising; top 5 for brand and core service queries |
| AI citations (prompt panel) | manual sheet | 5 or more of 15 prompts cite Gracewood within 90 days |
| AI referral sessions | GA4 referral groups | track trend monthly |
| GBP views, calls, direction requests and reviews | Google Business Profile | reviews rising, at least 4 per month when batches are steady |
| Leads by source, page and city | Admin CRM or Leads (`attribution`) | at least 3% lead conversion |
| Core Web Vitals (field) | CrUX / Search Console | LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less |

---

## 4. Do not do

- No fake reviews, fake `AggregateRating`, invented statistics, certifications or client claims.
- No interior design, assembly, finishing, installation or finished-furniture service claims.
- No multi-branch, multi-showroom or fake city office claims. Coverage areas are not branches.
- No new city x service doorway pages or duplicate city pages with only the city name swapped.
- No blocking search or AI answer crawlers, and do not accidentally block public CMS media needed for schema, OG and product images.
- No buying links, PBNs or spun AI content at scale.
- No changing the canonical site URL after launch without redirects; canonicals and OG URLs are built from it.
- No renaming slugs without adding a redirect in Admin Redirects or `src/proxy.ts`.
- No em dash characters in code, docs, comments or copy.

---

## 5. 30-day launch checklist

1. Set `NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in` at build (and `SITE_URL` if used by your host setup). Verify canonicals, OG images, metadataBase and sitemap all use the production domain with no localhost URLs.
2. Verify Search Console and Bing Webmaster Tools by DNS, submit `/sitemap.xml` and check `robots.txt` shows the production `Host` and `Sitemap`. Load `/llms.txt`, `/llms-full.txt`, `/feed.xml`, `/sitemap` and `/manifest.webmanifest`.
3. Validate JSON-LD with Rich Results Test and Schema Markup Validator on: home, offers hub, a package detail, products hub, component category, type and product model, service detail, projects list and detail, gallery, videos, blog post, factory, how job work works, locations, `/showrooms/nagercoil`, careers list and job detail, contact, FAQ, estimate and sitemap. Confirm there are no relative URLs, no retired city x service URLs and no fake rating claims.
4. Read `/llms.txt` and `/llms-full.txt` against the CMS: address, hours, phone, WhatsApp, rates, package slugs, services, component catalog, showroom and coverage localities must match. Add showroom latitude/longitude in the CMS if verified so `LocalBusiness` emits `geo`; confirm the showroom cover image exists.
5. Replace seeded demo projects, testimonials, guides and photos with approved real content. Add descriptive alt text, client consent where named and real batch numbers.
6. Create or complete the single Google Business Profile for the Chettikulam, Nagercoil factory with accurate primary category (CNC job work / woodworking), NAP, hours, services and real machine and batch photos. Mirror the same single location on Bing Places and Apple Business Connect.
7. Add GA4 in Admin Site Settings Analytics and configure conversions: `lead_submit`, `estimate_complete`, `call_click` and `wa_click`. Build the AI assistants referral exploration.
8. Ask the first 10 delivered trade customers for Google reviews and publish verified on-site testimonials as they arrive.
9. Confirm redirects work for legacy Firebase URLs and all retired `/locations/{city}` and `/locations/{city}/services/{service}` URLs.
10. Schedule the next 8 weeks of content briefs, set calendar reminders for the monthly AI prompt panel and run the first baseline panel.
