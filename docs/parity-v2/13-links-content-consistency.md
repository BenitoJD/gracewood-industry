# 13 · Links, Navigation, Routing & Content Consistency Audit (v2)

**Date:** 2026-12-19 (audit window 08:00–08:45 IST)
**Sites:** D'LIFE — https://dlifeinteriors.com/ (live HTML + CSS saved at `/tmp/audit2/dlife-home.html`) · Gracewood — http://localhost:3000 (Next 16.4.6 / Payload dev server, seeded DB).
**Scope:** All 122 sitemap.xml URLs + `/search`, `/thank-you`, query-string variants, header/footer/drawer/bottom-nav/rail links, in-page CTAs, breadcrumbs, metadata, JSON-LD, factual content (phone, WhatsApp, hours, address, prices, stats, warranty), placeholders/spelling/em-dash cleanup, and navigation inventory vs D'LIFE.
**Method (analysis only — no source files modified):** Playwright Chromium (1440×900 and 390×844) full-site crawl + DOM/link extraction; curl/Node HTTP verification of every internal target and legacy redirect; keyboard Tab-order, skip-link, dropdown-focus and mobile-drawer focus tests; live HTML/JSON-LD/robots/sitemap/llms/feed inspection. Raw data, scripts and screenshots are in `/tmp/audit2/` (`crawl.json`, `sitemap-urls.txt`, `internal-status.txt`, `all-internal-links.txt`, `external-targets.json`, `analysis1.txt`, `textmine.txt`, `focus-order-desktop.json`, `mobile-drawer-links.json`, `header-utility-open.png`, `search-desktop.png`, `style-quiz-desktop.png`, `videos-desktop.png`, `home-mobile-drawer.png`, `home-desktop-first-tab.png`, etc.; scripts `crawl.mjs`, `recrawl.mjs`, `analyze.mjs`, `textmine.mjs`, `jsonld.mjs`, `jsonld2.mjs`, `shots.mjs`, `kbtest.mjs`, `kbtest2.mjs`, `header-now.mjs`, `drawer-a11y.mjs`, `tabs.mjs`).

> **Concurrent-edit snapshot note (important):** the working tree was being edited by other sessions during this audit. `HeaderClient.tsx` changed at **08:08** (desktop hamburger now opens a white utility menu), `FixedRail.tsx` at **08:09**, and `Footer.tsx` / `FooterAccordion.tsx` / new `footer/SocialIcon.tsx` at **08:36–08:37** (footer useful links relabelled and "Service area" labels fixed). The full crawl was captured just before the 08:08 header edit; header/active-state/utility-link findings below were re-verified live at 08:25, and footer facts re-verified from live HTML at 08:38. Header/footer visual parity details live in `01-header-desktop.md` and `04-footer.md`; this report covers links/content/routing. Transient 500/404s seen only under parallel curl bursts on the dev server were compile artefacts and are excluded.

---

## 0. Executive summary

**Hard link integrity is clean:** all **122/122 sitemap URLs return 200**, all **140 distinct internal link targets** (including query/fragment URLs and every nav/footer/CTA target) return 200 after dev-server retries, **zero broken internal links, zero missing `#id` anchors, zero `href="#"`/empty links, zero images missing `alt`, zero unsafe `target=_blank`**, and all legacy Firebase URLs 301 to the right pages. Every crawled page has exactly one `<h1>` and no duplicate titles/descriptions across valid pages.

**The real problems are editorial/discoverability, not dead links:**

| # | Issue | Severity | Where |
|---|---|---|---|
| 1 | Desktop utility hamburger shows D'LIFE corporate pages that do not exist at Gracewood (Platinum Membership, Silver Envoy Programme, CSR, Annual Returns) — two of them both mapped to `/about`, two to `/referrals` | **P0** | `HeaderClient.tsx:51-57`, rendered `:453-477` (live since 08:08) |
| 2 | `/videos` primary CTA "View More Videos on Our YouTube Channel" opens **Instagram** because `site.youtube` is unset (`VideoGallery.tsx:144-148`, `videos/page.tsx:133`) | **P1** | live on `/videos` |
| 3 | `/careers/cnc-machine-operator` & `/careers/interior-design-consultant` are in sitemap.xml but have **0 inbound links** (careers page only opens an apply modal) | **P1** | `CareersList.tsx`, `sitemap.ts` |
| 4 | `/thank-you` is a **completely orphaned** 200 page (no form/redirect/code reaches it; canonical points to `/`; blocked in robots + noindex) | **P1** | `thank-you/page.tsx`, `robots.ts`, `LeadForm.tsx` |
| 5 | `/style-quiz` is linked from **only** the HTML sitemap page (plus sitemap.xml/llms); `/search` is linked only from the Blog sidebar search form and has no header/drawer/footer entry | **P1** | `sitemap/page.tsx:30`, `BlogSidebar.tsx:32`, `HeaderClient.tsx`, `Footer.tsx` |
| 6 | **13 of 24** product-type pages in sitemap.xml have zero models and show "Designs coming soon" | **P1** | `products/[room]/[type]/page.tsx:105-112` |
| 7 | **46 pages emit duplicate `BreadcrumbList` JSON-LD** (all products room/type/model pages, `/estimate`, `/style-quiz`, both career detail pages); 4 blog category pages emit none | **P1** | see §5 |
| 8 | 404 page inherits the **home** title/description/canonical/OG plus **conflicting robots metas** (`noindex` + `index, follow`) | **P1** | `src/app/(frontend)/not-found.tsx`, `layout.tsx:22-47` |
| 9 | Mobile drawer is not a functional modal for keyboard users: focus stays behind the overlay, Tab walks FixedRail/skip link/content before reaching Close, focus lost on Esc | **P1** | `HeaderClient.tsx:485-560` |
| 10 | Nav active state drift: double underlines on `/services`, `/factory`, `/design-and-build`, `/blog`, `/contact`; `aria-current` only on 5 of 9 top-level items; dropdown groups/drawer get none | **P2** | `HeaderClient.tsx:201-212, 340-450` |
| 11 | Price formats differ page to page (`₹11.4` vs `₹11.40` vs `₹11,40,000`; model price `₹1,85,000` vs search `₹1.85 Lac`) although underlying values are consistent | **P2** | `PriceTag.tsx:7-11`, `format.ts:9-25`, `search/page.tsx:128`, `seed-data.ts:929` |
| 12 | "500+ SATISFIED CUSTOMERS" (home testimonial heading) vs "500+ Projects delivered" (home stats/site settings) | **P2** | `lib/home.ts:245`, `seed-home-page.ts:81` |
| 13 | HTML `/sitemap` lists 68 links vs 122 in sitemap.xml — 54 URLs missing (all blog posts/categories, product models, city×service pages, showroom, testimonial details, careers details) | **P2** | `sitemap/page.tsx:22-74` |
| 14 | 14 titles repeat "Gracewood Industry" twice in `<title>`; 46 titles exceed 65 chars | **P2** | see §6 |
| 15 | Em-dash cleanup incomplete: 10 live pages / 10 source files still render `—` | **P2** | see §8.3 |
| 16 | Casing/spelling drift: "Whatsapp" (FixedRail, 127 pages) vs WhatsApp; customise/customisable vs customized/customization; FAQ's/FAQ’s/FAQs; "0.1mm" vs "0.1 mm"; "Design & Build" vs "Design ’N’ Build" | **P2** | see §8.2 |
| 17 | Repeated ambiguous link names: 24 "View More" type cards, "Explore →", "more...", "Location Map", "Call: …" ×3, "Frequently Asked Questions" ×3, 3× "Customise & See Live Estimate"/"Contact Us for More Details" | **P2** | `TypeShowcase.tsx`, `locations/*`, `testimonials/*`, `offers/page.tsx` |
| 18 | Header "Call Now" dropdown lists 4 city-prefixed `tel:` links that are all the same number; "Gracewood Factory & Experience Centre" cards link to `/locations/nagercoil` instead of `/showrooms/nagercoil`; `/showrooms/nagercoil` has no header/footer link | **P2** | `HeaderClient.tsx:225-250`, `ExperienceCentreCards.tsx`, `Footer.tsx` |

**Fixed mid-audit (verify regression):** footer "Kitchen/Bedroom/… in Nagercoil" links (which pointed to generic room pages) were relabelled "Kitchen Interiors" etc. at 08:37; footer showroom rows for non-showroom cities now show "Service area" from `location.isServiceArea` at 08:37; footer duplicate "Gallery / Projects / Design ’N’ Build / Custom Made" entries removed. These were valid findings in the earlier snapshot and are **no longer present** in live HTML at 08:38.

---

## 1. Crawl & link graph

### 1.1 Volumes
- **sitemap.xml:** 122 URLs, all 200. (`/tmp/audit2/status-sitemap.txt`, `/tmp/audit2/sitemap-urls.txt`)
- **Crawled pages:** 122 sitemap URLs + `/search` + `/thank-you` + `/offers/craft?x=1` + `/blog/page/2` (404) + `/does-not-exist-xyz` (404).
- **Internal link targets checked:** 140 distinct URLs (incl. query strings) — **140/140 return 200** (`/tmp/audit2/all-internal-links.txt`). No internal link passes through a redirect.
- **Legacy redirects (301) verified:** `/cnc_cutting.html`→`/services/cnc-cutting`, `/panel_processing.html`→`/services/panel-processing`, `/furniture_manufacturing.html`→`/services/furniture-manufacturing`, `/assembly.html`→`/services/assembly`, `/quality_control.html`→`/services/quality-control`, `/service-detail.html`→`/services`, `/index.html`→`/` (`src/proxy.ts:4-13`). Trailing-slash URLs return 308 to slash-less (Next default).
- **Sitemap entries valid:** `/offers/{craft,signature,signature-luxe}`, 6 services, 6 rooms, 24 product types, 12 models, 3 projects, 5 posts, 4 blog categories, 6 testimonials, 4 city hubs, 24 city×service pages, 1 showroom, 2 jobs, legal+HTML sitemap — all 200, no duplicates (dedupe in `sitemap.ts`).
- **404 handling:** unknown routes return HTTP 404 with the custom `not-found.tsx` UI and valid recovery links (see §6.3 for metadata defects). `/blog/page/2` is 404 because there is only 1 page of posts (not in sitemap, not linked).

### 1.2 Fragments and CTAs
- Every in-page fragment link resolves to an existing DOM id: `/#offers`, `/gallery#interior-gallery`, `/offers#craft`, `#signature`, `#signature-luxe`, `#compare`, `/referrals#referral-cta`, city pages `#city-enquiry`, offer pages `#enquiry`, and cross-page `/contact#enquiry`, `/contact?package=…#enquiry`. **Zero missing anchors.**
- Query-string CTAs are functional: `/estimate?pkg=craft|signature|signature-luxe` preselects the package (`Estimator.tsx:53-61`), `/contact?package=craft` sets package interest, default BHK and "Get the Craft package: exact quote" copy (`contact/page.tsx:33-115`), `/projects?city=Tirunelveli|…&style=…&bhk=…` filters correctly (verified 1 matching project for `city=Tirunelveli` and `style=Warm+Minimal`), `/search?q=…` returns grouped results with valid links.
- All modal-based CTAs (`EnquiryButton` on `/design-and-build`, `/factory`, `/services`; `CareersList` Apply Now; `ProductCtaButton`) are `<button>`s, not links — `/design-and-build` intentionally has 0 `<a>` in `<main>`, `/factory` and `/about` only 1 (map / locations).
- **No `href="#"`, empty `href`, or `javascript:` links anywhere.** No `target="_blank"` without `rel="noopener noreferrer"`; no external HTTP link missing `target="_blank"`.

### 1.3 External links & schemes (all crawled pages)

| Kind | Anchors | Distinct URLs | Notes |
|---|---|---|---|
| `tel:` | 1,170 | **1** (`tel:+916374043346`) | Always E.164; visible text always `+91 63740 43346`. 9–10 per page (header dropdown 4× same number + footer 4× same number + page CTAs). |
| `mailto:` | 129 | 1 (`info.gracewoodindustry@gmail.com`) | Footer + contact + showroom + legal / estimate fallback. |
| WhatsApp | 409 | 23 | All `https://wa.me/916374043346?text=…` except 5 blog share links using `https://wa.me/?text=…` (no number, share sheet — acceptable but different pattern) and one `https://api.whatsapp.com`-free set. Prefills are correct per context (default project chat, estimate with total, product model with name/type, referral template, showroom visit, existing-client feedback, job/application not WhatsApp). |
| Instagram | 129 | 1 (`instagram.com/gracewood_industry`) | Only configured social (`site.instagram`; facebook/youtube/linkedin null). Used for footer social + rail/home-band + videos "Follow on Instagram" + the **mislabeled YouTube CTA** (§3.4). |
| Google Maps | 21 | 3 | Official short link `maps.app.goo.gl/WqeHAJjTARabCwjEA` (factory/showroom/site settings) + `google.com/maps/search/?api=1&query=…` for city pages (Kanyakumari/Tirunelveli/Thiruvananthapuram). All open in a new tab with `noopener noreferrer`. |

External hygiene passes. The only label/destination mismatch is the YouTube-labelled link to Instagram (§3.4).

### 1.4 Cross-check: links leading to "wrong" pages
- Location × service pages, city hubs, service hubs, room/type/model hierarchy, offers and project/blog/testimonial detail links all resolve to the correct matching entity; no swapped service/city/room slugs found (24/24 city×service links and 6 service cards verified; other-city mentions on city×service pages come only from the legitimate "Also serving" footer/section links).
- Two label/destination mismatches: (a) `/locations` and `/contact` cards titled **"Gracewood Factory & Experience Centre"** link to `/locations/nagercoil` instead of `/showrooms/nagercoil` (the actual showroom detail page); (b) header utility menu maps Gracewood-non-existent corporate labels to `/about` and `/referrals` (§2.2).
- `/offers/craft|signature|signature-luxe` "Contact Us for More Details" uses same-page `#enquiry`, while `/offers` overview cards use `/contact?package=…#enquiry` — both resolve, but two different form journeys for the same CTA label (P2 UX inconsistency; offer detail page's `#enquiry` is an on-page lead form section).

---

## 2. Discoverability, orphans & D'LIFE navigation inventory

### 2.1 Inbound link counts (crawl of 125 pages; anchors only, excludes form actions)

| Route | Inbound pages | Header/drawer | Footer | Main content | Verdict |
|---|---|---|---|---|---|
| `/careers/cnc-machine-operator`, `/careers/interior-design-consultant` | **0** | 0 | 0 | 0 | **Orphan detail URLs** present in sitemap.xml; `/careers` job cards only open the Apply modal (`CareersList.tsx:36-55`). Either link job titles/details to these pages or remove them from `sitemap.ts`/static params. |
| `/thank-you` | **0** | 0 | 0 | 0 | **Dead route**: no `<Link>`, no `router.push`/`window.location` target, no form success redirect (`LeadForm.tsx:293-333`, `ApplyForm.tsx`, `ProductEnquiryForm.tsx`, `EnquiryModal.tsx`, `estimator` all render inline success). Not in sitemap; robots disallowed (`robots.ts:28`), noindex,nofollow; canonical `/` because page metadata omits `alternates`. Either route successful leads here (and set canonical `/thank-you`/robots) or delete page + `NO_HERO_RE` entry (`HeaderClient.tsx:62`) + robots entry. |
| `/search` | **0 anchors** (form GET only) | 0 | 0 | 0 | Reachable only by submitting the **Blog sidebar** search box (`BlogSidebar.tsx:32-46`), present on all blog templates. No header/drawer/footer/sitemap-page entry despite the page advertising cross-site search (packages/products/projects/guides/services/locations). noindex,nofollow (`noIndex: true`) and not in sitemap.xml — fine for internal utility, but add a header/drawer entry point if it is meant to be found. |
| `/style-quiz` | **1** (`/sitemap` only; plus XML sitemap p=0.7 + llms.txt) | 0 | 0 | 1 | Lead-gen tool invisible from home/nav/footer. Add to Company drawer/What We Do + footer + a home/blog CTA, or accept as sitemap-only. |
| `/showrooms/nagercoil` | 6 (locations, contact, location hubs, 404 links) | 0 | 0 | 6 | Fine but under-linked; footer "Nagercoil" goes to `/locations/nagercoil` and "Factory & Experience Centre" cards on `/locations` + `/contact` point to `/locations/nagercoil`, not the showroom page. |
| `/estimate` | 42 main + rail | 0 | 0 | 42 | Healthy (FixedRail "Free Estimate" on every page + CTAs). |
| `/referrals` | 1 main + header + footer | ✓ | ✓ | 1 | Reachable. |
| `/videos`, `/testimonials`, `/services`, `/factory`, `/about`, `/careers`, `/faq`, `/contact`, `/offers`, `/gallery`, `/blog`, `/products`, `/locations` | many | ✓ | mostly ✓ | many | Healthy. |
| `/privacy-policy`, `/terms`, `/sitemap` | 126 each | 0 | ✓ | 1–2 | Footer-only by design. |
| Blog category pages (4), product model pages (12), testimonials detail (6), projects detail (3), city×service (24), jobs (2) | 9 / 2 / 3–11 / 5 / 9 / 0 | 0 | 0 | links | Category pages reachable via blog sidebar + category chips; model/testimonial/project/city×service pages reachable via parents. Only the 2 jobs are orphaned. |

### 2.2 D'LIFE navigation inventory comparison

D'LIFE primary nav (from live `/tmp/audit2/dlife-home.html`): Home, Company, Design ‘N’ Build, Custom Made (Kitchen, Bedroom, Living Room, Dining Room, Kids Room, Decorative Units), Offers, Gallery, Locations (multi-state/city mega menu), Blog, Contact Us, plus a desktop hamburger utility menu with 6 links:
`Platinum Membership → /platinum-membership/`, `Silver Envoy Programme → /silver-envoy/`, `FAQ's → /faq/`, `Careers → /careers/`, `CSR → /csr/`, `Annual Returns → /annual-return/`.
D'LIFE footer Quick Links: Home, Company, Custom Made, Design ‘N’ Build, Products (`#` on D'LIFE — broken there), Offers, Projects, Gallery, Contact Us, FAQ’s, Careers, Platinum Membership, CSR, Annual Return, Sitemap. Footer Useful Links: location/city "Interior Designers in …" pages. D'LIFE sitemap index also has post/page/testimonial/product/location sitemaps.

Gracewood nav inventory: Home, Company (About Us, Design ’N’ Build, Our Factory, Services, Projects, Testimonials, Video Gallery, Blog, Refer a Friend, Careers, FAQ, Contact Us) + **desktop hamburger utility menu** = Platinum Membership, Silver Envoy Programme, FAQ's, Careers, CSR, Annual Returns; What We Do (Customized Interiors, Design & Build, Our Factory, Our Services); Products (6 rooms + All Products, purple); Offers; Gallery; Locations (mega menu grouped Tamil Nadu/Kerala + All locations & showroom); Blogs; Contact; mobile drawer (Home; Company group incl. Refer a Friend; What We Do; Products; Offers incl. 3 packages; Gallery; Locations; Blogs; Contact — 36 links, no search/style quiz/estimate/utility menu); fixed rail (WhatsApp, Send Mail, Free Estimate; mobile adds phone); bottom nav <468px (Company, Offers, Home logo, Gallery, Menu).

**Inventory findings:**
- **P0 — copied D'LIFE corporate labels with fabricated destinations.** Gracewood has no Platinum Membership, Silver Envoy Programme, CSR page or Annual Returns page. `HeaderClient.tsx:51-57` renders all six D'LIFE labels and maps Platinum Membership + Silver Envoy Programme both to `/referrals` (an ordinary referral form, not a membership programme) and CSR + Annual Returns both to `/about` (company story). Live confirmation: `header-utility-open.png` (screenshot 08:25) and `header-now.mjs` output.
- **Company vs What We Do duplication (P2):** `Design ’N’ Build`/`Design & Build`, `Our Factory`, `Services`/`Our Services` point to the same three URLs from two adjacent dropdowns; `Contact Us` under Company duplicates the top-level Contact; utility `FAQ's` / `Careers` duplicate Company items with different punctuation/casing. (Details also in `01-header-desktop.md`.)
- **D'LIFE-specific pages intentionally absent** (not gaps): CSR, Annual Returns, Platinum Membership, Silver Envoy, multi-city 17-branch directory, product filter taxonomy. Gracewood-only additions reachable from nav are fine (Services, Projects, Testimonials, Videos, Refer a Friend, Careers, FAQ, Estimate, Style Quiz (sitemap page only), Search (blog form only), Sitemap (footer)).
- **Footer quick links** after the 08:37 edit: 17 links, all valid, no duplicate destinations; "Company" → `/about` is ambiguous next to header "Company" dropdown (minor). Useful links: 4 cities, 4 rooms ("… Interiors"), 2 services. Footer now exposes `mailto:` and one showroom row; it still does not link `/showrooms/nagercoil`, `/locations` hub, `/estimate`, `/style-quiz`, or `/search`.

---

## 3. Header, footer, dropdown & CTA link findings

### 3.1 Header dropdowns and utility panel
- Utility panel links: **P0** as §2.2. (Also reported in `01-header-desktop.md` P1-6; this audit treats it as P0 content-integrity.)
- **"Call Now" top-strip dropdown** (`HeaderClient.tsx:225-250`): 4 rows "NAGERCOIL +91 63740 43346", "KANYAKUMARI +91 63740 43346", "TIRUNELVELI +91 63740 43346", "THIRUVANANTHAPURAM +91 63740 43346". All four `Location.phone` values are null in CMS so `telHref(l.phone, phoneE164)` falls back to the same site number — city prefixes imply branch-specific lines that don't exist. Either show one number, or add real branch numbers if intended; if fallback, don't prefix by city.
- Products dropdown: 6 rooms + All Products — valid. Locations dropdown: TN (Nagercoil, Kanyakumari, Tirunelveli) / Kerala (Thiruvananthapuram) + "All locations & showroom" → `/locations` — valid. Company panel 12 links + What We Do 4 — valid targets.
- Header ticker "NAGERCOIL - KANYAKUMARI" is intentional (commit b242ab9) though dropdown/tabs cover 4 cities; not a broken link.
- Trigger buttons have `aria-haspopup="true"` but **no `aria-expanded`** (Company, What We Do, Products, Locations, Call Now); desktop utility button has `aria-expanded` but static `aria-label="Open menu"` when open. Keyboard focus opens hover panels via `focus-within` after the 300ms visibility transition (`kbtest2.mjs` verified links reachable); no Escape-to-close for hover panels (header audit covers dismissal bugs).

### 3.2 Footer
- Current footer (verified 08:38 from live `/` HTML): 36 unique links + socials; Useful links `Kitchen Interiors` etc. no longer claim "in Nagercoil"; showroom rows show "Service area" for Kanyakumari/Tirunelveli/Thiruvananthapuram and "Rajjakamangalam Road, Chettikulam" for Nagercoil; duplicate links removed. All resolve 200.
- Remaining footer nitpicks: "Company" → `/about` ambiguous; no `/showrooms/nagercoil` link; quick-link labels capitalize inconsistently ("Blogs" vs page "Journal", "FAQ’s" vs "FAQ"); see `04-footer.md` for layout/content-count parity.

### 3.3 Repeated/ambiguous link names (WCAG 2.4.4)
No empty accessible names were found, but the same visible name maps to different destinations on the same page:
- `View More` on all 6 room pages (21 type cards) → different type pages; also `View More` on location hubs points to both `/testimonials` and `/videos` (same label, two destinations on one page).
- `Explore →` ×3 on `/locations` and `/contact` → three city hubs.
- `more...` ×6 on `/testimonials`, ×3 on each city hub → six/three different testimonial pages.
- `Location Map` ×3 on `/locations` and `/contact` → three map URLs; `Call: +91 63740 43346` ×3; `Kanyakumari`/`Tirunelveli` repeated in tab + branch cards (some hidden desktop/mobile duplicates in DOM).
- `/offers`: `Frequently Asked Questions` ×3 (all `/faq`), `Customise & See Live Estimate` ×3 → three different `?pkg=` URLs, `Contact Us for More Details` ×3 → three different `/contact?package=…` URLs.
- Fix: add `aria-label`/visually-hidden context (`View More about L-Shape Kitchen`, `Explore Nagercoil`, `Read Suresh & Meena's review`, `Customise Craft in the estimator`). Good examples already exist for image links and social icons.

### 3.4 `/videos` mislabelled CTA (P1)
- Live `/videos` shows button **"View More Videos on Our YouTube Channel"** with a red YouTube glyph; actual `href` is `https://www.instagram.com/gracewood_industry` because `site.youtube` is null and the component falls back to `instagramUrl` (`VideoGallery.tsx:144-149`; `videos/page.tsx:79,133`). Fix: set `socials.youtube` (and pass it) or change label/glyph to Instagram; optionally hide until configured.
- Also in `/videos/page.tsx:140-161` (only visible when `videos.length === 0`, currently 13 seeded videos): "Our video gallery is being filmed" plus a public admin instruction — *"Team member? Add YouTube or MP4/Instagram reel links in the admin under Content → Videos."* Remove the admin hint from public UI (P2 latent placeholder).

### 3.5 Other CTAs
- `/offers` cards: `Customise & See Live Estimate` → `/estimate?pkg=…` ✓; `Contact Us for More Details` → `/contact?package=…#enquiry` ✓; `/offers/[slug]` "Contact Us for More Details" → same-page `#enquiry` (different journey; acceptable but inconsistent label semantics).
- `/careers` "Apply Now" buttons open `JobApplyModal` (no link to the existent job detail pages → orphan finding §2.1).
- `/about` only in-content link is "Explore Our Factory & Locations" → `/locations` (uses modals otherwise); `/factory` only `<a>` in main is Google Maps link + modal CTAs — not broken, just low internal linking to `/showrooms/nagercoil`, `/services`, `/products` (optional SEO P2).
- `/gallery` "Interior Gallery…" → `#interior-gallery` ✓, "Project-wise Gallery…" → `/projects`, "Video Gallery…" → `/videos` ✓.

---

## 4. Keyboard focus order, skip link, drawer, active nav states

### 4.1 Verified passes
- **Skip link works:** first Tab focuses visible "Skip to content" (`href="#main"`), Enter jumps to `<main id="main">` and the next Tab lands on the first in-main link ("Starting at ₹5.65 Lac*") — header nav is skipped (`focus-order-desktop.json`, `home-desktop-first-tab.png`, `kbtest.mjs`).
- **Desktop Tab order matches visual order:** Skip → header logo → Call Now → Home → Company → What We Do → Products → Offers → Gallery → Locations → Blogs → Contact → hamburger utility → hero offer link → slider buttons → offer cards → rooms → CTAs → testimonials → video → blog → footer. The first 45 focus stops were recorded (`focus-order-desktop.json`) and follow the visual order; hidden mobile drawer/menus are not in the tab sequence (`visibility:hidden`).
- Keyboard-opening Company dropdown works: focus on Company sets panel `visibility:visible; opacity:1` after transition; next Tabs walk `About Us → Design ’N’ Build → Our Factory → Services → Projects → Testimonials…` (`kbtest2.mjs`).
- One `<h1>` per page (all 123 valid crawled pages), all content images have `alt` attr (decorative ones `alt=""`), external links safe.

### 4.2 Mobile drawer focus failure (P1, `HeaderClient.tsx:485-560`)
At 390×844 via bottom-nav "Menu":
- After open, `document.activeElement` remains the trigger **behind the overlay**; dialog is visible `role="dialog" aria-modal="true"` but focus is not moved to Close/Home.
- Tab #1–#5 go to **outside** elements: FixedRail "Free Estimate", "Call +91…", WhatsApp, then body/skip link, logo; only Tab #8 reaches `Close menu` inside the drawer. Background is not `inert`/trapped despite `aria-modal="true"` (body scroll is locked only).
- Escape closes drawer but focus falls to `<body>` (not restored to trigger).
- Fix: on open focus the Close button (or first link), trap Tab within the panel, set `inert`/`aria-hidden` on background landmarks, restore focus to trigger on close; add `aria-controls`/`aria-expanded` (trigger already `aria-expanded` via HeaderHamburger? drawer Menu button is not the same trigger; add on both).

### 4.3 Active nav states (live 08:25, `header-now.mjs`)

| Route | Underlined trigger(s) | `aria-current="page"` | Problem |
|---|---|---|---|
| `/` | Home | Home | OK |
| `/about` | Company | — | dropdown item has no current state for SR |
| `/services` | **Company + What We Do** | — | double underline; no `aria-current` |
| `/factory`, `/design-and-build` | **Company + What We Do** | — | double underline |
| `/products`, `/products/kitchen`, models | Products | — | no `aria-current` |
| `/offers`, `/offers/craft` | Offers | Offers | OK |
| `/gallery` | Gallery | Gallery | OK |
| `/locations/*`, `/showrooms/nagercoil` | Locations | — | no `aria-current` |
| `/blog`, `/blog/...` | **Company + Blogs** | Blogs | double underline (Company logic includes `/blog`) |
| `/contact` | **Company + Contact** | Contact | double underline |
| `/videos`, `/projects`, `/testimonials`, `/careers`, `/faq`, `/referrals`, `/style-quiz`, `/search` | Company (where listed) or none | — | no specific current link; `/style-quiz` and `/search` highlight nothing |
| Mobile drawer (all routes) | none | none | no active/current state at all |

Cause: `companyActive` (`HeaderClient.tsx:203-206`) includes `/factory`, `/services`, `/design-and-build`, `/blog`, `/contact`, overlapping top-level links and `whatWeDoActive` (`:202`). Only Home/Offers/Gallery/Blogs/Contact links receive `aria-current` (`:340, 393, 398, 443, 448`). Fix: make each route map to a single active section, set `aria-current="page"` on the actual destination link (and `aria-current="true"` on the trigger group when a child is current), style active dropdown item in panel and drawer.

---

## 5. Breadcrumbs & structured data

- **Accuracy:** sampled breadcrumbs all reflect the URL hierarchy and link to the right items: products (Home > Products > Kitchen > L-Shape Kitchen > Ivory Arch L-Shape Kitchen), offers (Home > Package offers > Craft), services (Home > Services > CNC Cutting), blog post (Home > Blog > Cost Guides > …), careers (Home > Careers > CNC Machine Operator), location (Home > Locations > Nagercoil), city×service (Home > Locations > Nagercoil > CNC Cutting → `/locations/nagercoil/services/cnc-cutting`), showroom (Home > Locations > Nagercoil > Gracewood Factory & Experience Centre), testimonial (Home > Testimonials > Suresh & Meena K.). No wrong URLs/labels found.
- **Duplicate `BreadcrumbList` JSON-LD on 46 templates (P1):** each page renders two identical BreadcrumbLists because both the shared component and page-level `<JsonLd>` emit one:
  - `products/[room]/page.tsx:55-58` (6) + `BreadcrumbBar` (`Breadcrumbs.tsx`)
  - `products/[room]/[type]/page.tsx:70-73` (24) + `BreadcrumbBar`
  - `products/[room]/[type]/[model]/page.tsx:68-71` (12) + `BreadcrumbBar` (and `PageHero`? verified 2 blocks)
  - `estimate/page.tsx:73-76` (1) + `PageHero`
  - `style-quiz/page.tsx:29-31` (1) + `PageHero`
  - `careers/[slug]/page.tsx:46-49` (2) + `PageHero`
  Fix: let `Breadcrumbs`/`BreadcrumbBar` own the BreadcrumbList (or pass `emitSchema={false}`) and drop page-level duplicates. Verified counts: crawl found 45 duplicates + 1 page skipped due to transient dev-500 = 46; live spot checks confirm.
- **Missing BreadcrumbList on blog category pages (P2):** `/blog/category/{cost-guides,kitchen-ideas,process-quality,room-ideas}` have neither visible breadcrumbs nor BreadcrumbList schema (only active Blogs nav). Add `BreadcrumbBar`/JSON-LD Home > Blog > Category.
- `Home`, `/thank-you`, `/sitemap`, 404 have no breadcrumbs (fine except `/sitemap` could link Home in-page? minor).
- Other JSON-LD types present & parseable on tested pages: Organization/WebSite (layout), Product/Offer (offer details), Service/HowTo/LocalBusiness/JobPosting/FAQPage/CollectionPage/ItemList (as appropriate); no other duplicate-type collisions found besides BreadcrumbList. `organizationSchema` areaServed lists 4 cities; address/phone/email match CMS.

---

## 6. Titles, meta, H1, canonical, 404

### 6.1 Clean
- **Single `<h1>` on every page** (123/123 valid crawled pages); `/sitemap`, `/locations`, `/gallery`, `/design-and-build`, `/projects` use `titleTag="div"` hero headline + exactly one real `<h1>` in body.
- **No duplicate `<title>` or meta description among distinct valid URLs** (only duplicates are query-param aliases, which canonicalise correctly: `/offers/craft?x=1` → canonical `/offers/craft`).
- Canonicals are self-referencing and correct on all 122 sitemap URLs + `/search`; query params (`?pkg=`, `?package=`, `?city=`, `?x=1`) are stripped from canonical.
- `robots` meta `noindex, nofollow` only on `/search` and `/thank-you` (both intentionally excluded from sitemap.xml).

### 6.2 Title duplication / length (P2)
- **14 titles contain "Gracewood Industry" twice** because the page title already has the brand and the layout template (`%s | Gracewood Industry`) appends it again:
  `/about`, `/factory`, `/contact`, `/careers`, `/services/{cnc-cutting,panel-processing,furniture-manufacturing,kitchen-wardrobes,assembly,quality-control}` ("CNC Cutting: Gracewood Industry | Gracewood Industry"), `/showrooms/nagercoil` (also repeats "Factory & Experience Centre" twice: "Gracewood Factory & Experience Centre: Visit Our Factory & Experience Centre | Gracewood Industry"), `/careers/cnc-machine-operator`, `/careers/interior-design-consultant`; plus `/blog/inside-gracewood-cnc-factory` reads "Inside Gracewood’s CNC Factory… | Gracewood Industry" (not literal duplicate but keyword-stuffed).
- **46 titles exceed 65 characters**; longest 101 chars (`/blog/modular-kitchen-layouts-explained`), `/locations` 98, `/showrooms/nagercoil` 97, project details 93–96, `/estimate` 87, `/services` 86. Trim before the template appends.

### 6.3 404 page metadata defect (P1)
`curl /does-not-exist-xyz` (HTTP 404) returns:
- `<title>Gracewood Industry | Factory-Direct Home Interiors in Nagercoil</title>` (home title) and home meta description + home OG/Twitter tags — inherited from `layout.tsx` `generateMetadata`.
- `<link rel="canonical" href="http://localhost:3000">` — 404 canonicalises to the homepage.
- **Two robots metas**: Next's injected `<meta name="robots" content="noindex">` **and** layout's `<meta name="robots" content="index, follow">`.
- Custom 404 UI renders correctly with one `<h1>` and valid links (`not-found.tsx`), but has legacy `bg-canvas/text-evergreen` tokens.
Fix: give not-found its own metadata/noindex (or strip index,follow + canonical from the 404 response, e.g. handle in `[...slug]/page.tsx`/layout branch or proxy), so 404s are unambiguous. `/thank-you` similarly inherits canonical `/` because its `metadata` export omits `alternates` (fix if kept).

---

## 7. Content consistency

### 7.1 Packages & prices — values consistent, formatting not (P2)
CMS/API values: **Craft 2BHK** offer ₹5,65,000 / MRP ₹7,85,000; **Signature 3BHK** offer ₹11,40,000 / MRP ₹15,80,000; **Signature Luxe 3BHK** offer ₹16,50,000 / MRP ₹23,80,000. Estimator EMI example on Craft: ₹15,013/month; blog ranges ₹5.65–8 Lac / ₹11.4–14 Lac / ₹16.5–22 Lac; contact FAQ starting ₹5.65/₹11.40; `llms-full.txt` matches. No wrong package price found.

Formatting drift caused by two formatters plus hard-coded copy:
| Surface | Display | Source |
|---|---|---|
| Home offer cards | `₹7.85` / `₹5.65` / `₹15.8` / `₹11.4` / `₹23.8` / `₹16.5` + "Lac" | `formatLakh` strips trailing zeros (`format.ts:20-25`) |
| `/offers` + detail cards | `₹7.85` / `₹5.65` / `₹15.80` / `₹11.40` / `₹23.80` / `₹16.50` | `PriceTag.tsx:7-11` always `toFixed(2)` |
| `/offers` compare/inclusions | `₹5,65,000`, `₹11,40,000`, `₹16,50,000`, `₹7,85,000`… | `formatINR` (`format.ts:9-15`) |
| `/estimate` | `₹11.4 Lac`, `₹15.8 Lac`, `₹5,65,000` | `formatLakh` + `formatINR` mixed on same page |
| Offer meta titles / FAQ / llms | `₹11.4 Lac` (meta) vs `₹11.40 Lac` (FAQ/llms) | `offers/[slug]/page.tsx:30`, `seed-data.ts:929,966` |
| Product model detail vs search | "From ₹1,85,000" (`products/[model]/page.tsx:113`) vs "From ₹1.85 Lac" (`search/page.tsx:128`) | `formatINR` vs `formatLakh` |
| Home hero | "Starting at ₹5.65 Lac*" / "*T&C Apply" vs offers disclaimers "exclude GST, electrical points, civil work" | `lib/home.ts:180`, `seed-home-page.ts:19` |

Recommendation: one formatter (e.g. always two decimals in "Lac" copy or always full Indian grouping) and define `*` footnote once.

### 7.2 Phone, WhatsApp, email, hours, address — consistent
- **Phone:** single number `+91 63740 43346`, single `tel:+916374043346` across 1,170 anchors / 125 pages; no alternate formats detected (regex scan found only `+91 63740 43346`). Used in header, footer, rail, contact cards, offers, locations, showroom, legal pages, schema (`telephone: "+916374043346"`), llms.txt.
- **WhatsApp:** `wa.me/916374043346` with correct URL-encoded prefills; 5 blog share links use `wa.me/?text=<title + url>` (no number; expected for share). Share URLs currently embed `http://localhost:3000` because `NEXT_PUBLIC_SITE_URL` in `.env` is localhost.
- **Email:** `info.gracewoodindustry@gmail.com` everywhere (no variants).
- **Hours:** CMS `Mon–Sat · 9:00 AM – 7:00 PM`; showroom & contact add `Sunday: By appointment`; `/thank-you` formats `9:00 AM – 7:00 PM IST (Mon–Sat)`; service-area pages say "site visits by appointment"; no conflicting hours found. (Note tagline/header top strip no longer shows hours despite commit message; not a consistency defect.)
- **Address:** `26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, India` matches across footer/contact/factory/estimate/showroom/legal/schema/llms. No pincode is published (not necessarily missing).
- **SLA claim "within 5 minutes":** consistent across contact, estimate, offers, locations, forms and llms; `/thank-you` omits "during business hours" in its body line though it lists hours underneath (tie to P1 orphan fix).
- **Showroom vs service area:** after 08:37 footer correctly marks Kanyakumari/Tirunelveli/Thiruvananthapuram as "Service area" and only Nagercoil as the Factory & Experience Centre; header/drawer/location pages use "Interiors in X" for all four — consistent. Header "Call Now" city-prefixed identical numbers remain a misleading micro-format (§3.1).

### 7.3 Stats & claims
| Claim | Where | Status |
|---|---|---|
| 5+ years of experience | home stats (CMS trustStats + fallback `data.ts:76-84`) | only on home; consistent |
| 500+ projects delivered | home stats, CMS trustStats | consistent |
| **500+ SATISFIED CUSTOMERS** | home testimonial section heading (`lib/home.ts:245`, `seed-home-page.ts:81`) | **drift** vs "500+ Projects delivered" — pick one factual metric |
| 0.1 mm CNC precision | home stats, factory, about, services, city×service ("0.1mm" without space on location CNC pages) | value consistent; formatting spacing differs |
| 100% factory-direct | home stats, about | consistent |
| 40 working days completion | home stat "40 Days / Project completion", home process "PROJECT COMPLETION IN 40 WORKING DAYS*", blog title/copy "about 40 working days", llms | consistent, but home `*` has no matching footnote on page (only "*T&C Apply" near hero price) |
| 40–45 working days full 3BHK; 2BHK 7–10 days factory + 3–5 install | contact FAQ / FAQ seed | slightly broader than "40 working days"; coherent as typical vs range |
| 41 working days handover | project `/projects/chettikulam-courtyard-home` | consistent case study |
| Product lead times 10–14 / 12–16 / 14–18 / 15–19 / 20–24 / 25–29 working days | product model pages | coherent per complexity |
| 10-year warranty on woodwork | about, products, model pages, design-and-build, terms, locations, offers FAQ, pdf docs copy | consistent (appears on 31 pages) |
| 15-year manufacturer warranty Hettich hardware & accessories | `/offers`, `/offers/*` | consistent as third-party warranty |
| Lifetime service support | home ("Lifelong"), about, services, design-and-build, offers | wording "Lifelong" vs "Lifetime" only |
| "Free 3D layouts / free site measurement / free consultation" | home, offers, faq, services | consistent |
| Materials: 710-grade Gurjan plywood, BWP-grade marine ply in wet areas, Hettich hardware | about, factory, faq, offers, design-and-build, blog | consistent |

### 7.4 D'LIFE-style labels vs Gracewood facts
- **P0** header utility labels (§2.2) are copied D'LIFE corporate pages (Platinum Membership, Silver Envoy Programme, CSR, Annual Returns) and point to unrelated Gracewood pages. Remove or replace with real Gracewood destinations (Refer a Friend, Careers, FAQ's, Contact).
- D'LIFE's "Design ‘N’ Build" is Gracewood's "Design ’N’ Build" (fine, apostrophe style differs: curly `’` in labels; drawer says "Design & Build").
- D'LIFE marketing labels like "Platinum Membership" appear nowhere else in Gracewood content (grep clean except header constants).
- "Company Direct Showrooms" heading still lists service areas under it but each row is now labelled "Service area" — acceptable; optional rename "Company Direct Showroom & Service Areas" to avoid implying 4 showrooms.

---

## 8. Placeholders, spelling, em-dash cleanup, taxonomy

### 8.1 Placeholder / "coming soon" states
- **13 of 24 product-type pages show "Designs coming soon"** (`products/[room]/[type]/page.tsx:105-112`; `TypeShowcase.tsx:59` also has em-dash version) and have zero models, yet are indexable and linked from room pages + sitemap:
  `/products/kitchen/{parallel-kitchen,straight-kitchen,island-kitchen}`, `/products/bedroom/dressing-unit`, `/products/living-room/{centre-table,sofa}`, `/products/dining-room/{crockery-unit,bar-counter,dining-chair}`, `/products/kids-room/{kids-wardrobe,kids-bed}`, `/products/decorative-units/{wall-panelling,bookshelf}`.
  (The 11 filled types have 12 models; each empty page still has unique intro copy + CTA, so it is not an empty shell — but "Custom-Made Designs" metadata on a page that says "Designs coming soon" is contradictory. Seed at least one model per type or noindex/de-prioritise these URLs until populated.)
- Latent placeholders (not visible with current seed): `/videos` zero-state admin instruction (`videos/page.tsx:140-161`); `/gallery` zero-state "Photos coming soon" (`gallery/page.tsx:169`).
- Referral WhatsApp prefill contains `___` fill-in blanks ("My name is ___ and my referral’s name and phone number are ___") — intentional template, but awkward in WhatsApp; optional P2 to guide with clearer wording.
- No "lorem", "TBD", "TODO", "D'LIFE", "firebase/web.app", or sample-name placeholders found in live page text (`textmine.txt`).

### 8.2 Spelling / casing / term drift
| Term | Variants found (occurrences / pages) | Recommendation |
|---|---|---|
| WhatsApp | `WhatsApp` (46 / 36p) vs **`Whatsapp`** rail label (127p, `FixedRail.tsx:57`); footer aria-label uses `WhatsApp` | Use `WhatsApp` everywhere |
| customise/customize | British `customise/customisable/customisation` (8 hits: /estimate, /offers, /offers/craft, /products/kitchen/l-shape-kitchen, meta/FAQ) vs American `customized/customization` (16 hits: home, design-and-build, locations, offers headings "Get 100% Customized Interiors", "CUSTOMIZED") | Pick one (Indian English typically "customise" or product naming "Customized") |
| FAQ | `FAQ` / `FAQs` / footer `FAQ’s` (`Footer.tsx:103`) / header utility `FAQ's` (straight apostrophe) | Use `FAQs` or `FAQ’s` consistently |
| Precision spacing | `0.1 mm` (25 hits) vs `0.1mm` (location×service CNC FAQ: "0.1mm precision tolerance on every cut") | Use `0.1 mm` |
| Design ’N’ Build | Header/footer/sitemap/pages "Design ’N’ Build" vs drawer What-We-Do link "Design & Build" (`HeaderClient.tsx:45`) | Align label |
| Brand | `Gracewood Industry` everywhere (156 hits, no "Gracewood Industries", "Grace Wood", etc.) | ✓ |
| Geography | Nagercoil, Kanyakumari (no Kanniyakumari), Tirunelveli, Thiruvananthapuram, Kerala/Tamil Nadu consistent | ✓ |
| Currencies | `Lac` everywhere, no `Lakh/Lakhs` | ✓ |

### 8.3 Em-dash cleanup incomplete (P2)
Commit 4d4dd1f removed most em dashes, but live body text still renders `—` on **10 pages** (`/locations`, `/contact`, `/products/kitchen`, `/products/bedroom`, `/products/kitchen/straight-kitchen`, `/products/kitchen/island-kitchen`, `/products/bedroom/wardrobe`, `/locations/{tirunelveli,kanyakumari,thiruvananthapuram}`), from 10 source files (17 non-comment lines):
- `src/components/locations/BranchDirectory.tsx:77` — "Service area — site visits by appointment."
- `src/components/locations/ExperienceCentreCards.tsx:132` — "{city} is a service area — our team visits…"
- `src/components/products/copy.ts:64, 97, 99, 101` — 4 long room/type intros (kitchen, straight kitchen, island kitchen, wardrobe)
- `src/components/products/TypeShowcase.tsx:59` — "Designs coming soon — share your requirement…"
- `src/app/(frontend)/products/[room]/[type]/page.tsx:119` — interestLabel "`${type.name} — ${room.name}`" (stored in lead payload)
- `src/app/(frontend)/products/page.tsx:143` — interestLabel "Custom-made home interiors — designer consultation"
- `src/app/(frontend)/factory/page.tsx:282` — modal subtitle "…warranty — we're happy to walk you through it."
- `src/components/products/ProductBanner.tsx:32` and `src/components/services/MosaicTiles.tsx:25` — `aria-label`/alt text separator
- Plus admin-only labels in `src/globals/HomePage.ts:52,54,98,119,166` ("legacy — not shown on the homepage").
Use colon/comma/period per the earlier cleanup style. En dashes in ranges (`9:00 AM – 7:00 PM`, `10–14`) and `Mon–Sat` are fine.

---

## 9. Sitemap page, XML, llms, feed, env caveat

- **sitemap.xml** (`src/app/sitemap.ts`): 122 URLs, all 200, deduped, sensible priorities/changefreq; includes `/style-quiz`, `/referrals`, `/sitemap`, orphans `/careers/*`; excludes `/search` and `/thank-you` correctly. Minor: static entries get `lastModified: new Date()` each request (`sitemap.ts:43-49`) rather than a stable build date.
- **HTML `/sitemap`** (`sitemap/page.tsx:22-74`): 68 unique internal links; **54 XML URLs absent** — all 12 product-model pages, all 5 blog posts, 4 blog categories, 6 testimonial details, 24 city×service pages, `/showrooms/nagercoil`, and both job detail pages. Its meta description says "All pages on the Gracewood Industry website." Either generate from the same inventory as `sitemap.ts` or relabel as main sections. Sort is alphabetical and flat (D'LIFE-style) — fine.
- **llms.txt / llms-full.txt**: factual content matches CMS/site (3 package names/MRPs/offer prices, phone, WhatsApp, hours, address, 4 service areas, 6 services, 10-year warranty, 40 working days, FAQ answers, 5 guides, 3 projects). 48 unique URLs in llms.txt, all 48 return 200. Does not include `/search`, `/sitemap`, `/careers/*`, `/showrooms/nagercoil`, `/testimonials/*`, `/products/*` model pages — acceptable summary scope.
- **RSS `/feed.xml`**: 200, valid RSS, 5 items with matching titles/dates.
- **robots.txt**: 200; disallows `/admin`, `/api/`, `/thank-you`; per-bot allow rules; `Host` + `Sitemap` lines.
- **Env caveat:** `.env` has `NEXT_PUBLIC_SITE_URL=http://localhost:3000`; consequently canonical/OG URLs, sitemap.xml, robots Host/Sitemap, feed.xml, llms.txt/llms-full.txt and blog WhatsApp share text all use `http://localhost:3000` in this environment. Expected for local dev; make sure production sets `SITE_URL`/`NEXT_PUBLIC_SITE_URL` to `https://dlifeinteriors.com`-equivalent (i.e., the real Gracewood domain) before launch, otherwise all 122 sitemap/canonical URLs will point at localhost.

---

## 10. Prioritized fix list

### P0 — fix before anything else
1. **Remove/replace fake D'LIFE corporate links in desktop utility menu** — `src/components/layout/HeaderClient.tsx:50-58` (render `:453-477`): `Platinum Membership → /referrals`, `Silver Envoy Programme → /referrals`, `CSR → /about`, `Annual Returns → /about` are unrelated pages / non-existent programmes. Replace with real Gracewood links (e.g. `Refer a Friend → /referrals`, `Careers → /careers`, `FAQ's → /faq`) or drop the panel links; keep only links whose destination matches the label. (Also in `01-header-desktop.md` P1-6.)

### P1 — broken journeys, misleading primary CTA, SEO/schema defects
2. **YouTube CTA opens Instagram** — `/videos`: `src/components/videos/VideoGallery.tsx:144-149` + `src/app/(frontend)/videos/page.tsx:79,133`; either populate `socials.youtube` in Site Settings/seed or change label+icon to Instagram (or hide the CTA until YouTube is set).
3. **Link or remove orphan job detail pages** — `src/components/careers/CareersList.tsx` job titles should link to `/careers/{slug}` (keeping Apply Now modal on detail page's `ApplyForm`), or remove `/careers/[slug]` from `src/app/sitemap.ts` and `generateStaticParams` if modal-only is intended.
4. **Resolve `/thank-you`** — wire post-submit redirect from `LeadForm`, `ApplyForm`, `JobApplyModal`, `ProductEnquiryForm`, `EnquiryModal`, `Estimator` (or remove page and references in `src/app/robots.ts:28`, `HeaderClient.tsx:62`, `sitemap`). If kept: set `alternates.canonical` to `/thank-you` in `thank-you/page.tsx:8-13`; align "within 5 minutes during business hours" copy.
5. **Surface `/style-quiz` and `/search`** — add Style Quiz to header drawer/What-We-Do + footer/ home CTA (`HeaderClient.tsx` COMPANY_LINKS/WHAT_WE_DO_LINKS, `Footer.tsx` quickLinks); add a visible search entry (header icon/link or drawer link) or explicitly document search as blog-only; add both to HTML `/sitemap` (`sitemap/page.tsx`).
6. **Populate or de-index 13 empty product-type pages** — seed one model per type or set `noIndex` + remove from `sitemap.ts` until models exist; align metadata with on-page "Designs coming soon" state (`products/[room]/[type]/page.tsx:105-112`, `TypeShowcase.tsx:59`). List in §8.1.
7. **De-duplicate `BreadcrumbList` JSON-LD on 46 pages** — remove page-level `breadcrumbSchema` from `estimate/page.tsx:73-76`, `style-quiz/page.tsx:29-31`, `products/[room]/page.tsx:55-58`, `products/[room]/[type]/page.tsx:70-73`, `products/[room]/[type]/[model]/page.tsx:68-71`, `careers/[slug]/page.tsx:46-49` and let `Breadcrumbs`/`BreadcrumbBar` emit the single block.
8. **Fix 404 response metadata** — `src/app/(frontend)/not-found.tsx` + `layout.tsx:22-47`: do not inherit home title/description/canonical/OG; remove conflicting `index, follow` robots (`noindex` only), canonical omitted or self; add missing `BreadcrumbList` to 4 blog category pages while touching metadata.
9. **Mobile drawer modal focus handling** — `HeaderClient.tsx:485-560`: focus Close/first link on open, trap Tab inside `role="dialog"`, mark background `inert`, restore focus to trigger on close/Esc; add `aria-controls`/`aria-expanded` on the bottom-nav Menu trigger.

### P2 — consistency, polish, discoverability
10. **Unify price formatting** — pick one style for Lac values and use across `PriceTag.tsx:7-11` (currently `toFixed(2)`) vs `format.ts:20-25` (strips trailing zero) vs hard-coded FAQ/seed strings (`seed-data.ts:929`, offer meta titles), `search/page.tsx:128` (`formatLakh` for model `startingPrice` vs `products/[model]/page.tsx:113` `formatINR`), `estimate/page.tsx`; add GST/exclusions footnote on home where `*T&C Apply` appears; explain `*` on "PROJECT COMPLETION IN 40 WORKING DAYS*".
11. **Reconcile 500+ claim** — change home testimonial heading "500+ SATISFIED CUSTOMERS" (`lib/home.ts:245`, `seed-home-page.ts:81`) to "500+ projects delivered" wording or reuse trustStats label so home has one fact.
12. **Fix nav active-state logic** — `HeaderClient.tsx:201-212` (`companyActive` overlaps What We Do and top-level Blogs/Contact/Gallery semantics): exactly one active group/item per route; add `aria-current="page"` to the active link inside dropdowns (`COMPANY_LINKS`, `WHAT_WE_DO_LINKS`, product room links, location links) and to group triggers (`aria-current="true"` when child matches); add active styling/aria-current in mobile drawer; add `aria-expanded`/`aria-controls` + dynamic `aria-label` to dropdown triggers and utility hamburger; add `aria-expanded`/Escape to Call Now.
13. **Footer/header link polish** — Call Now panel: single number or distinct branch numbers, not 4 city-prefixed identical `tel:` links (`HeaderClient.tsx:225-250`); point "Gracewood Factory & Experience Centre" cards on `/locations` + `/contact` to `/showrooms/nagercoil` (or rename label to "Nagercoil interiors & factory"); add `/showrooms/nagercoil`, `/locations` hub, `/estimate` to footer; rename footer "Company" → "About Us" (remove ambiguity with header Company menu).
14. **Title cleanup** — remove duplicated brand from 14 titles (`contact/page.tsx:19`, `about/page.tsx:21`, `factory/page.tsx:21`, `careers/page.tsx:15`, `services/[slug]/page.tsx` title fallback "…: Gracewood Industry", `showrooms/[slug]/page.tsx:38`, `careers/[slug]/page.tsx:26`, blog factory post) and shorten the 46 titles >65 chars (especially blog/ project/ locations/ showroom/ estimate/ services via `buildMetadata`/CMS `seo.title`).
15. **Complete em-dash cleanup** — 10 files listed in §8.3 (`copy.ts:64,97,99,101`, `BranchDirectory.tsx:77`, `ExperienceCentreCards.tsx:132`, `TypeShowcase.tsx:59`, `products/[room]/[type]/page.tsx:119`, `products/page.tsx:143`, `factory/page.tsx:282`, `ProductBanner.tsx:32`, `MosaicTiles.tsx:25`; plus admin labels `HomePage.ts:52,54,98,119,166`).
16. **Terminology & spelling consistency** — `FixedRail.tsx:57` "Whatsapp"→"WhatsApp"; standardise customise/customise vs customized; `Footer.tsx` "FAQ’s" vs utility `"FAQ's"` vs "FAQs"; `0.1mm`→`0.1 mm` on location CNC service copy; drawer "Design & Build"→"Design ’N’ Build".
17. **Complete HTML sitemap** — add missing 54 groups (product models nested under types, blog posts & categories, testimonial details, city×service pages, showroom, job details) or change page description; consider generating from same data as `sitemap.ts`.
18. **Ambiguous repeated link names** — add contextual `aria-label`s to "View More" (type cards + location hubs), "Explore →", "more...", "Location Map", "Call: …", offer-card CTAs ("Customise Craft…", "Contact about Craft") (§3.3).
19. **Remove public admin hint from `/videos` zero-state** (`videos/page.tsx:161`) and relabel `/gallery` zero-state; optionally revisit `___` blanks in referral WhatsApp prefill (`ReferralLanding.tsx`).
20. **Stabilise sitemap `lastModified`** for static entries (`sitemap.ts:43-49`) and set production `SITE_URL`/`NEXT_PUBLIC_SITE_URL` so canonical/OG/sitemap/robots/feed/llms/share URLs don't emit `http://localhost:3000`.
21. **Blog category breadcrumbs** — add `BreadcrumbBar`/`BreadcrumbList` to `blog/category/[slug]/page.tsx` (Home > Blog > Category).
22. **Footer/header visual parity items** (cross-ref `01-header-desktop.md`, `04-footer.md`) — dismissible dropdown panels, hover underline on triggers, utility panel geometry/row height, footer responsive layout; not repeated here.

---

## 11. Latest check results (08:38–08:40 IST)

- `HeaderClient.tsx` still contains `DESKTOP_UTILITY_LINKS` with Platinum Membership / Silver Envoy Programme / FAQ's / Careers / CSR / Annual Returns (mtime 08:08:52, unchanged since).
- Live `/videos` still uses Instagram for the YouTube CTA (`site.youtube` null in `/api/globals/site-settings`).
- `Footer.tsx` (08:37:15) live output: 4 city links, 4 "… Interiors", 2 services, mailto, 17 quick links, no "in Nagercoil" room links, "Service area" rows correct; all 200.
- 140/140 internal targets 200 (retry script, `/tmp/audit2/all-internal-links.txt`); 122/122 sitemap.xml URLs 200.
- `not-found.tsx` unchanged since 19:53 previous day; 404 metadata defect still live.
- `/sitemap` HTML still 68 links; `/careers/[slug]` still 0 inbound anchors; `/thank-you` still no code references outside `robots.ts`, `HeaderClient.tsx` regex, and `thank-you/page.tsx`.
