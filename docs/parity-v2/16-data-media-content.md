# 16 · Data, Media & Content Quality Audit v2 — Gracewood Industry vs D'LIFE

**Date:** 2026-12-19
**Scope:** Gracewood `http://localhost:3000` (repo `/Users/benito/Desktop/Gracewoodindustry`, DB `gracewood_app`, uploads in `media/`) vs D'LIFE `https://dlifeinteriors.com` presentation standards. Read-only audit; no source files modified.
**Method / evidence**
- Playwright crawl at 1440×900 of **50 key routes** (plus 10 extra routes for coverage): every image checked (`complete` + `naturalWidth`), console warnings/errors, failed requests, alt text, duplicates, metadata/OG, `sizes` props. Raw results: `/tmp/audit2/results.json`; screenshots: `/tmp/audit2/shots/*.png` (50 desktop route shots + `mobile_*.png`).
- CLS/LCP/resource-timing pass on 12 routes × desktop + mobile: `/tmp/audit2/cls.json`.
- Read-only SQL against `gracewood_app` across all content tables + media table; filesystem inventory of `media/` (87 JPG + 7 MP4) with sharp metadata/hash checks.
- D'LIFE reference samples: `https://dlifeinteriors.com/` (398 KB HTML), `/gallery/` (277 `<img>`, ~275 unique photo URLs, title "Original Photographs by DLIFE"), `/testimonials/` (453 KB), `/faq/` (310 KB).

---

## 0. Verdict at a glance

**Public rendering is clean; data/media integrity is not.**
- ✅ **All 50 audited routes return 200; all 403 visible images load (403/403); 0 broken images, 0 empty `src`, 0 failed image requests, 0 page errors.** No `/_next/image` 404/500s.
- ✅ **CLS ≈ 0** (0–0.0031) across 24 sampled desktop/mobile loads; layout boxes constrain images.
- ✅ **Logo, white logo, favicon, apple-touch-icon, manifest icons all return 200 and render** (desktop white logo on purple block, mobile colour logo on white block; icon 64×64, apple 180×180). Phone / WhatsApp / email / street address are consistent across DB and every rendered page (`+91 63740 43346`, `wa.me/916374043346`, `info.gracewoodindustry@gmail.com`, `26J, Rajjakamangalam Road, Chettikulam, Nagercoil`).
- ❌ **The site presents seeded synthetic/AI artwork as real "ACTUAL PROJECT PHOTOGRAPHS", real client projects and real testimonials.** D'LIFE's gallery is built on "Original Photographs" (~275 unique images) and photo customer cards; Gracewood has 12 gallery media rows, 3 seeded projects, 6 photoless testimonials, all generated locally (`media/` is gitignored; `src/scripts/scene-art.ts` + `refresh-seed-media.ts` are the seed-art system; `media.id=80` alt even says "editorial illustration"; files show AI artifacts).
- ❌ **Catalog is mostly empty:** 30 product categories / 24 leaf types but only 12 products. **13 of 24 type pages are zero-product "Designs coming soon" pages** (ids 9, 10, 11, 14, 19, 20, 22, 23, 24, 25, 27, 29, 30) and are live + in `sitemap.xml`. All 24 child categories have NULL `description` and `hero_image_id`.
- ❌ **Media DB pointers are stale:** 79/79 media rows store `.png` in `url` and in every `sizes_*_url/filename` column, while disk files are `.jpg` and **zero size variants exist**. `/_next/image` pages work (Payload derives `.jpg` from `filename` at read time), but `/api/media/file/x.png`, `/api/media/file/x-400x400.png`, `x-1200x630.png` all return **500** → Payload admin thumbnails and public API `sizes` are broken.
- ❌ **Heavy image duplication/mismatch:** exact duplicate files reused as blog/location/service/package heroes; 5 blog posts use only 3 hero images (posts 2+4 share `blog-modular-kitchen-layouts-explained.jpg`, posts 3+5 share `blog-inside-gracewood-cnc-factory.jpg`); repeated fallback heroes across unrelated routes (6 routes share `gallery-interiors-recent-work-6.jpg`, 4 share `service-cnc-cutting.jpg`); home repeats 5 content images on one page because CMS image fields are NULL; all 3 projects reuse the same gallery captions and `hero_image_id = after_image_id`.
- ❌ **19 of 50 key routes have no `og:image`** (including `/`, `/contact`, `/faq`, `/testimonials`, `/careers`, `/videos`, `/referrals`, `/sitemap`, `/terms`, `/privacy-policy`) and `site_settings.seo_default_og_image_id` is NULL. All 83 records across 12 SEO-enabled collections have **0/83** populated SEO fields.
- ❌ **38 of 50 routes emit the Next Image warning** (`fill` + `sizes="100vw"` but image narrower than viewport) — mostly `PageHero.tsx` / `ProductBanner.tsx`.
- ❌ **6/6 testimonials have no photo** (rendered as initials; couple names render as **`S&`, `V&`, `P&`** due to `initials()` in `src/lib/format.ts:93`), and 3/6 are `verified=false`; the 2 "Google"/"Facebook" sourced reviews have `source_url = NULL`.
- ❌ **`/videos` content doesn't match its metadata:** title/description promise home tours, package walkthroughs and client stories, but all 7 videos are factory reels. `/testimonials` heading "REAL HOMES, REAL VOICES | Gracewood Customer Videos" shows **1 factory reel** ("(1 video · factory tours & delivered homes)"). The "View More Videos on Our YouTube Channel" button links to **Instagram** because `site_settings.socials_youtube` is NULL.
- ❌ **Thin pages:** 13 type pages (1.7–1.8k chars incl. chrome), `/videos` 1,456, `/faq` 1,820 (10 FAQs), `/gallery` 1,945 (12 album images), `/testimonials/[slug]` 2,358, `/careers` 1,274, `/products` 3,234 with 12 products, `/projects` 1,663 with 3 projects.

---

## 1. What is clean (verified)

| Check | Result | Evidence |
|---|---|---|
| Key routes status | 50/50 HTTP 200 (+10 extras) | `/tmp/audit2/results.json` |
| Images on key pages | 403/403 loaded, 0 broken, 0 empty src | Playwright `complete && naturalWidth>0` per `<img>` |
| Image requests | 0 failures / 0 404s on rendered pages | response listener, full crawl |
| Next Image `sizes` missing | 0 visible `fill` images without `sizes` | per-image DOM check |
| CLS | 0–0.0031 on 24 loads (12 desktop + 12 mobile) | `/tmp/audit2/cls.json` |
| Logo / icons | `/logo/gracewood-logo.png` (512, RGBA), `-white.png` (512, white-only on transparent), `-192.png`; `/icon-4usi79.png` 64×64; `/apple-icon-4usi79.png` 180×180; all 200 | header HTML + curl + sharp alpha check |
| Phone / WhatsApp / email | Single consistent set across `site_settings`, `showrooms`, `pages`, `faqs`, rendered header/footer/contact/legal pages | DB + rendered-text regex on 16 routes |
| Address / map link | `26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu` + `maps.app.goo.gl/WqeHAJjTARabCwjEA` consistent | `site_settings`, `showrooms.id=1` |
| FAQ JSON-LD | City pages emit FAQPage with 7 questions (1 DB + 6 generated) | `/locations/nagercoil` JSON-LD |
| Blog structure | 5 published posts, 4 categories each populated, valid dates 2026-12-04 → 2026-12-18, 4–6 min read, quick answers 243–331 chars | `blog_posts` |
| Home hero slides | 3 slides with title/badge/href/note all populated (autoplay true) | `home_page_blocks_hero_slides` |

---

## 2. Media inventory & asset facts

| Metric | Value |
|---|---|
| `media/` files | 87 JPG + 7 MP4 (94 files, ~35 MB; 7 reels = 22 MB) |
| `media` DB rows | 79 (all `mime_type=image/jpeg`, all files exist) |
| DB `url` / sizes columns | **79/79 end in `.png`** (wrong; files are `.jpg`); 79/79 have `sizes_*` filenames; **0 size variant files on disk** |
| Media rendered across 60 audited routes | 67 DB media; **12 DB media never rendered** = all `product-*-2.jpg` detail photos (IDs 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36; product page only renders `gallery[0]`, `[model]/page.tsx:83`) |
| Orphan files in `media/` | 8: `page-referrals.jpg` (unused; `pages.id=4 hero_image_id` NULL) + 7 `reel-*.jpg` posters (referenced as strings via `videos.poster_url`, not Media rows) |
| Media captions | 0/79 populated; all 12 gallery album image captions populated |
| Duplicate content checks | 3 exact duplicate file pairs (below); no duplicate media rows inside albums/projects |
| `media` ID gap | ID 79 missing (1–78, 80) — harmless |
| Active/visible content counts | products 12, categories 30 (6 rooms + 24 types), services 6, packages 3, projects 3, gallery albums 2 (12 images), blog posts 5, FAQs 10, testimonials 6, showrooms 1, locations 4, videos 7 (all factory), jobs 2, pages 4 |

### 2.1 Stale media URL / sizes bug (exact)
- `SELECT url FROM media WHERE id=1` → `/api/media/file/package-craft.png`; disk file is `package-craft.jpg`. Same for all 79 rows.
- `GET /api/media/file/package-craft.png` → **500**; `GET /api/media/file/package-craft-400x400.png` → **500**; `GET /api/media/file/package-craft-1200x630.png` → **500**.
- `GET /api/media?limit=1` returns `url: ...hero-home-2.jpg` (Payload computes from filename) but `sizes.thumbnail.url: .../hero-home-2-400x400.png` etc. — every `sizes` URL is dead. Payload Media admin uses `adminThumbnail: 'thumbnail'` (`src/collections/Media.ts:25`), so admin list thumbnails are broken; any API/export consumer using `url`/`sizes` gets dead links.
- Public site pages silently survive because Payload's local API returns computed `.jpg` URLs. Any raw SQL/export/import of `media.url` breaks images.

### 2.2 Seeded synthetic art vs real-photo claims (critical)
- **All media is seeded synthetic artwork, not real project photography.** `media/` is gitignored and holds locally seeded files (Dec 18); the repo's seed-art pipeline is `src/scripts/scene-art.ts` ("Generates cohesive… interior scenes (SVG → PNG via sharp) used as seeded media art") with `src/scripts/refresh-seed-media.ts`; the shipped JPGs are photorealistic AI-style renders with visible artifacts (garbled appliance labels/faucet geometry in `gallery-interiors-recent-work-1.jpg`, `hero-home-2.jpg`, `gallery-inside-the-factory-1.jpg`).
- `media.id=80` (`hero-home-2.jpg`, a kitchen image) alt is `"Gracewood Industry living room interior: editorial illustration"` — wrong room and self-identifies as illustration.
- Public claims contradict this: `/gallery` H1 **"ACTUAL PROJECT PHOTOGRAPHS"**, copy "Browse real rooms we have designed and built", meta description "Browse photos…"; 3 projects with named clients (`The Arun family`, `Mr. & Mrs. Fernandez`, `Dr. Lakshmi S.`) and dates; 6 testimonials with "Every review comes from a delivered Gracewood home", `verified=true` on 3, `source=google/facebook` labels; trust stats "500+ Projects delivered", "500+ Satisfied Customers".
- **D'LIFE standard:** gallery title "Gallery of Home Interior Designs | Original Photographs by DLIFE" with ~275 unique photos; home customer carousel uses real customer photos + named client testimonial pages; "16000+ Satisfied Customers".
- **Action:** either replace with real project/factory/customer photos or clearly label as renders/illustrations and remove "actual/photos/real/verified" claims; do not display synthetic reviews as verified/Google/Facebook-sourced. This is the single biggest trust/legal risk.

---

## 3. Prioritized findings

### P0 — fix before launch (trust/compliance blockers)

**P0-1 · Synthetic imagery + invented social proof presented as real (see §2.2)**
- Files: `media/*` (all 79 media rows), `src/scripts/scene-art.ts`, `src/scripts/refresh-seed-media.ts`, `src/app/(frontend)/gallery/page.tsx`, `projects`, `testimonials` rows.
- Records: `projects` ids 1–3; `testimonials` ids 1–6; `site_settings.trust_stats` (500+ projects / 5+ years); `media.id=80` alt.
- Fix: swap in real photos or relabel as concept renders; remove "ACTUAL PROJECT PHOTOGRAPHS", "real rooms", "verified", "Google/Facebook" labels unless backed by real data (`source_url` is NULL for all 6 testimonials).

### P1 — prominent content/media failures

**P1-1 · Media DB URL/size mismatch + missing referral hero**
- 79/79 media rows `.png` URLs + size filenames while disk = `.jpg`; 0 resized files exist; `/api/media/file/*.png` & `*-400x400.png` / `*-1200x630.png` = **500**; admin thumbnails + REST `sizes` broken.
- Orphan `media/page-referrals.jpg`; `pages.id=4` (Referrals) `hero_image_id=NULL` → `/referrals` shows fallback `package-signature-luxe.jpg` (also used on `/testimonials` and `/offers/signature-luxe`).
- Fix: re-upload/normalise media so filename/url/sizes match actual `.jpg` files (and generate real size variants), link `page-referrals.jpg` or stop shipping it.

**P1-2 · Empty catalog: 13 of 24 type pages show "Designs coming soon"; all child categories lack descriptions/hero images**
- Zero-product categories (live pages + in `sitemap.xml`): ids/slugs — 9 `parallel-kitchen`, 10 `straight-kitchen`, 11 `island-kitchen`, 14 `dressing-unit`, 19 `centre-table`, 20 `sofa`, 22 `crockery-unit`, 23 `bar-counter`, 24 `dining-chair`, 25 `kids-wardrobe`, 27 `kids-bed`, 29 `wall-panelling`, 30 `bookshelf`.
- 24/24 child `product_categories` have `description` NULL/empty and `hero_image_id` NULL; only 12 active products total (2 in Wardrobe, 1 in each of 10 other types).
- Product copy is thin: `short_description` 68–86 chars; `description` 125–221 chars; 3–4 specs; 2 gallery images each (second never shown — see P1-4).
- Visible effect: type pages ~1.5k chars with placeholder copy ("Designs coming soon", `TypeShowcase.tsx:59`, `[type]/page.tsx:109`); room pages like `/products/kitchen` show 3 of 5 type rows with an empty right column on desktop.
- Fix: seed multiple products per type or unpublish + remove from sitemap/nav until ready; write unique category descriptions/hero images; expand product copy/specs.

**P1-3 · Testimonials without photos, wrong initials, unverifiable sources**
- `testimonials` ids 1–6: **photo_id NULL on 6/6, video_url NULL on 6/6**, all `is_featured=true`, all `is_approved=true`; ids 1–3 `verified=false`; ids 1 & 3 source `google`/`facebook` with `source_url=NULL`; city coverage thin (Nagercoil ×2, Kanyakumari ×1, Tirunelveli ×2, Thiruvananthapuram ×1).
- Couple-name initials bug: `src/lib/format.ts:93-101` splits on spaces and takes 2 tokens → **"S&", "V&", "P&"** rendered on `/testimonials` for Suresh & Meena K., Vignesh & Divya, Priya & Karthik S.; same wrong initials in home `TestimonialCarousel.tsx` circles. Fix initials() to skip `&`/`and` and use first letters of real names.
- **D'LIFE:** 6 home testimonial cards each with a customer photo and link to a named client page.
- Fix: add real photos/initials, verify sources with URLs, clean template-identical-looking reviews (all 5★).

**P1-4 · Image reuse, duplicate files and mismatched heroes**
- Exact duplicate files (same bytes, different filenames):
  - `blog-home-interior-cost-nagercoil-2026.jpg` **=** `location-nagercoil.jpg` (blog post 1 hero = Nagercoil location hero; media IDs 73 & 43)
  - `blog-modular-kitchen-layouts-explained.jpg` **=** `package-craft.jpg` (post 2 hero = Craft package card image; IDs 74 & 1)
  - `blog-inside-gracewood-cnc-factory.jpg` **=** `service-cnc-cutting.jpg` (post 3 hero = CNC service hero; IDs 75 & 37)
- Wrong blog heroes: post 4 `wardrobe-planning-guide` (image 74 kitchen layouts on a wardrobe guide), post 5 `home-interior-project-40-working-days` (image 75 CNC factory); posts 1–5 only use 3 unique images and all 3 are reused outside blog.
- Fallback hero collisions across unrelated pages (`PageHero` hashes seed into the 8-image interior album when no `image` is passed): `gallery-interiors-recent-work-6.jpg` on **6 routes** (`/gallery`, `/videos`, `/projects`, `/careers/interior-design-consultant`, `/projects/kanyakumari-coastal-retreat`, `/gallery?album=inside-the-factory`); `gallery-interiors-recent-work-7.jpg` on `/faq`, `/blog/category/cost-guides`, `/projects/palayamkottai-warm-minimal-flat`; `service-cnc-cutting.jpg` on `/services`, `/services/cnc-cutting`, `/factory`, `/locations/nagercoil/services/cnc-cutting`; `package-signature-luxe.jpg` on `/testimonials`, `/referrals`, `/offers/signature-luxe`; `gallery-interiors-recent-work-8.jpg` on `/blog/category/room-ideas`, `/estimate`; `room-kitchen.jpg` on `/products/kitchen`, `/products/kitchen/parallel-kitchen`. Project detail pages show a random gallery photo as PageHero banner (e.g. `/projects/chettikulam-courtyard-home` → `gallery-interiors-recent-work-5.jpg`) before the actual project image lower down.
- Home page repeats 5 content images within one page: `project-palayamkottai-warm-minimal-flat.jpg` ×2 (hero slide 1 + editorial row), `room-kitchen.jpg` ×2 (hero slide 3 + room mosaic), `gallery-inside-the-factory-1.jpg` ×2 (editorial row + factory grid), plus blog cards ×2 (see P1-5).
- `/projects` repeats each project's hero image 3× on the same page (`dupesOnPage`: palayamkottai ×3, chettikulam ×3, kanyakumari ×3); `/showrooms/nagercoil` duplicates `showroom-nagercoil.jpg` (cover + gallery[0], media 47 used as cover and again in `showrooms_rels`).
- Unused media: 12 `product-*-2.jpg` images in `products_rels` are never rendered (product page uses only `gallery[0]`); add a product gallery/carousel or drop duplicates.
- Fix: assign explicit relevant hero images to each page/post/project, add a curated blog hero per post, use project hero for project PageHero, show product gallery images, remove duplicated cover-in-gallery and repeated project cards.

**P1-5 · Home page CMS media fields are blank → fallbacks drive all duplicates**
- DB (`home_page` id 1):
  - `home_page_blocks_hero_slides` ids `…49`, `…4a`, `…4b`: `image_id = NULL` on 3/3 (titles/badges/hrefs set).
  - `home_page_blocks_editorial_rows` ids `…56`, `…57`: `image_id = NULL` on 2/2 (`image_caption` row 2 "Own Factory. Own Team.").
  - `home_page_blocks_factory_images`: **0 rows** (factory block has no images).
  - `home_page_blocks_video.video_id = NULL`, `description = NULL`; `home_page_blocks_testimonials.count_label = NULL`; `home_page_blocks_packages.intro = NULL`.
- Consequence: `src/app/(frontend)/page.tsx:139-168` falls back to `[projects[0].hero, site.heroImage, kitchen.hero]` for slides and `factoryImages[0]`/`projects[0].hero` for editorial rows → duplicate images on home and across pages. Also `testimonials` heading renders hardcoded/fallback "500+ Satisfied Customers" while DB `count_label` is blank.
- Fix: populate every CMS media field with unique, relevant images; set count_label/intro/video_id.

**P1-6 · Project/testimonial/package relation mismatches & identical project metadata**
- Client name vs testimonial author mismatch on linked records:
  - Project 1 `The Arun family` ↔ testimonial 1 `Priya & Karthik S.`
  - Project 2 `Mr. & Mrs. Fernandez` ↔ testimonial 2 `Abdul Rahman`
  - Only project 3 `Dr. Lakshmi S.` matches testimonial 3 `Dr. Lakshmi S.`
- All 3 projects have `package_used_id = 2` (Signature, offer price ₹11,40,000) despite `budget_band`: project 3 = `5-10l` (should align with Craft ₹5.65L) and project 2 = `15-25l` (aligns with Signature Luxe ₹16.5L); project 1 = `10-15l` (Signature ok).
- All 3 projects: `hero_image_id = after_image_id` (49=49, 53=53, 57=57) → hero duplicated as "after" in Before/After; `projects_gallery` 6 rows (2 per project) all share the **same captions** (`Modular kitchen with tall units`, `Bedroom wardrobe and headboard`) and same room labels; project `video_url` NULL on all; `projects_rels` empty.
- Fix: align client names, pick matching package per project, unique before/after media (or split gallery captions/rooms per project), re-caption project gallery per actual project.

**P1-7 · Blog data hygiene**
- Only 5 posts; `authors` 1 row (`Gracewood Design Team`) with `avatar_id = NULL`; `blog_posts.seo_*` all NULL; `hero_image_id` as above (74 reused on posts 2 & 4, 75 reused on posts 3 & 5); posts 4/5 `published_at` timestamps look seeded (`06:34:24.456` on consecutive days) and posts 1–3 all `11:35:53.xxx`; `blog_posts.category_id` valid, no `relatedPosts` relations (blog_posts_rels only faqs).
- `/blog` shows only 3 unique images across 5 cards + "Most Popular/Recent" sidebar repeating same posts/images (3 images rendered repeatedly); blog category pages `/blog/category/cost-guides` and `/room-ideas` have no `og:image` and 74-char meta descriptions.
- Fix: unique per-post hero images, author avatar, SEO fields, clean publish timestamps.

**P1-8 · FAQs are thin and city pages share templated FAQs**
- `faqs` total 10, categories: cost 3, process 2, warranty 2, products 1, locations 1, general 1.
- City pages render **7 FAQs each** = 1 shared DB FAQ (`faqs.id=9`, category `locations`: "Do you work in Kanyakumari, Tirunelveli and Thiruvananthapuram?") + **6 code-generated FAQs** from `src/components/locations/content.ts:cityFaqs()` with only city name swapped. No city-specific FAQ records exist; all 4 city pages share the identical FAQ set and same JSON-LD FAQPage (7 questions) with no local pricing/timeline/areas nuance.
- `/faq` page is 10 questions / 1,820 text chars, and shows `FAQ’s` heading (`src/app/(frontend)/faq/page.tsx:46`).
- Fix: add real city/service/cost FAQs in DB and wire them per location; expand `/faq` (D'LIFE FAQ page is ~310 KB with many Q&As).

**P1-9 · Videos section misrepresents content**
- `videos` 7/7 are `source=mp4`, `category=factory`, `orientation=portrait` on 6, `project_id=NULL`, `package_ref_id=NULL`, `youtube_url=NULL`, `seo_*` NULL; all have `instagram_url` pointing to same profile reels.
- `/videos` meta title/description: "Video Gallery: Home Tours, Package Walkthroughs & Factory Clips" / "home interior walkthroughs, package previews, factory & CNC clips and client stories" — none exist; main text is just 7 factory reels. `VideoGallery.tsx:148` CTA "View More Videos on Our YouTube Channel" → href `youtubeUrl || instagramUrl` → **opens Instagram** (site `socials_youtube` is NULL). `videos/page.tsx:94` sets every VideoObject `uploadDate` to `new Date()` (today) instead of real date.
- `/testimonials` renders "REAL HOMES, REAL VOICES | Gracewood Customer Videos (1 video · factory tours & delivered homes)" using the same factory reel (`VideoTestimonials` filters landscape → only video 1). `/testimonials` hero also reuses `package-signature-luxe.jpg` and shows no testimonial photos.
- Fix: rename metadata to factory reels or add real walkthrough/project/testimonial videos; separate "Customer Videos" from factory reels; fix YouTube CTA or hide it; use real upload dates.

**P1-10 · Missing Open Graph images / SEO fields**
- `og:image` absent on **19/50 key routes**: `/`, `/contact`, `/faq`, `/testimonials`, `/testimonials/priya-karthik`, `/careers`, `/careers/interior-design-consultant`, `/videos`, `/referrals`, `/design-and-build`, `/factory`, `/sitemap`, `/terms`, `/privacy-policy`, `/blog/category/cost-guides`, `/blog/category/room-ideas`, `/products/kitchen/l-shape-kitchen`, `/products/kitchen/parallel-kitchen`, `/products/kitchen/u-shape-kitchen`.
- `site_settings.seo_default_og_image_id = NULL` and `brand_logo_id = NULL`.
- All 83 records across SEO-enabled collections have NULL `seo_title`, `seo_description`, `seo_image_id` (products 12, product_categories 30, services 6, packages 3, projects 3, blog_posts 5, locations 4, showrooms 1, pages 4, videos 7, jobs 2, testimonials 6).
- Present OG images use raw originals with mixed aspect ratios (no 1200×630 assets exist on disk; `sizes_og` filenames are `.png` but missing). Example: `/offers` og:image = `hero-home-2.jpg` 1400×1600 portrait; `/products/kitchen` = `room-kitchen.jpg` 1000×1250.
- Fix: set default OG (generate real 1200×630 JPG/PNG), add per-route OG/SEO fields, fill collection `seo_*`.

**P1-11 · Thin / empty-state pages (content depth vs D'LIFE)**
- Measured `main`/body text lengths (incl. chrome): `/careers` 1,274; `/videos` 1,456; `/products/kitchen/l-shape-kitchen/ivory-arch` 1,486; `/projects` 1,663; `/products/kitchen/u-shape-kitchen` 1,670; `/products/kitchen/l-shape-kitchen` 1,678; `/faq` 1,820; `/products/kitchen/parallel-kitchen` 1,823; `/gallery` 1,945; `/blog/category/room-ideas` 2,149; `/blog/category/cost-guides` 2,179; `/sitemap` 2,313; `/testimonials/priya-karthik` 2,358; `/careers/interior-design-consultant` 2,380; `/terms` 2,463.
- Empty-state strings shipped in code: "Designs coming soon" (`[type]/page.tsx:109`, `TypeShowcase.tsx:59`), "Photos coming soon" (`gallery/page.tsx:169`), "Reviews coming soon" (`TestimonialsListing.tsx:40`) — last two not triggered with current data but ready to appear.
- `/gallery` 12 album media + 3 project sets vs D'LIFE gallery ~275 unique images; `/projects` 3 projects vs D'LIFE project-wise gallery; `/testimonials` 6 text-only reviews vs D'LIFE 6 photo cards + named client pages; `/blogs` 5 posts using 3 images.

### P2 — polish / consistency / performance

**P2-1 · Next Image console warnings on 38/50 routes (76%)**
- Exact warning: `Image with src "/api/media/file/<x>.jpg" has "fill" prop and "sizes" prop of "100vw", but image is not rendered at full viewport width. Please adjust "sizes" to improve page performance.`
- Affected: all PageHero-driven inner pages (`/services`, `/services/cnc-cutting`, `/gallery`, `/projects`, `/projects/*`, `/locations`, all 4 `/locations/[city]`, city-service, `/blog/category/*`, `/faq`, `/testimonials`, `/about`, `/contact`, `/showrooms/nagercoil`, `/careers*`, `/videos`, `/estimate`, `/design-and-build`, `/factory`, `/sitemap`, `/terms`, `/privacy-policy`) and ProductBanner pages (`/products`, `/products/kitchen`, `/products/kitchen/l-shape-kitchen`, `/products/kitchen/parallel-kitchen`, `/products/kitchen/u-shape-kitchen`, `/products/[room]`).
- Sources: `src/components/layout/PageHero.tsx:83,95` (`sizes="100vw"` + `fill`, alt="" at :80,:92), `src/components/products/ProductBanner.tsx:39,42,59,63`, `src/components/home/HeroSlider.tsx:68-70` (alt="" / 100vw), via `SmartImage.tsx:79-87` (`fill` default).
- Fix: give each banner an accurate `sizes` (e.g. container max-width) or switch banners to explicit-ratio `<Image width height>`; this removes console noise and improves srcset selection.

**P2-2 · Alt text and captions quality**
- 60/403 visible images (15%) have empty `alt` across 39 routes: PageHero banners (1 per inner page), home hero slides (3) + video poster, `/products` 9 (hero + 6 mosaic tiles + 2 editorial images), `/videos` 6 of 7 portrait posters (buttons have `aria-label` "Play reel: title", partially mitigated), `/locations/[city]` video blurred poster (2 incl. hero), `/testimonials` hero. Some are decorative (mosaics with visible titles, hero text overlay), but content hero banners should describe the scene/page.
- DB alt text quality: many alts are page/article titles, not image descriptions — media 73 "Home Interior Cost in Nagercoil (2026)…", 74 "Modular Kitchen Layouts Explained…", 75 "Inside Gracewood's CNC Factory…", 76 "About Gracewood Industry", 77 "Privacy Policy", 78 "Terms of Service"; media 80 says "living room interior: editorial illustration" for a kitchen image. 0/79 media captions populated.
- Fix: write descriptive alts per image use; set captions for gallery/project images; give PageHero content alt derived from page context (or mark purely decorative consistently and document).

**P2-3 · Logo / icons / favicon (renders OK, minor asset notes)**
- Header logo renders correctly: desktop white mark on `#814882` block (`public/logo/gracewood-logo-white.png`, 37% pure white / 63% transparent), mobile colour mark on white block (`gracewood-logo.png` v=2), mobile bottom-nav circle uses same. Footer/mobile socials only Instagram + WhatsApp (other socials NULL).
- Favicon `src/app/(frontend)/icon.png` is 64×64 RGB no alpha; `apple-icon.png` 180×180 RGB no alpha (white background) — renders fine (`/icon-4usi79.png`, `/apple-icon-4usi79.png` 200), but square white edges may look inconsistent in dark browser tabs; use transparent RGBA icons. `manifest.ts` icons 200.
- `site_settings.brand_logo_id = NULL` (header hardcodes `/logo/gracewood-logo.png` in `Logo.tsx`); organization schema logo falls back to `/logo/gracewood-logo.png` (OK).

**P2-4 · Titles, meta descriptions, spelling/copy**
- Duplicate brand in `<title>` on 6 routes: `/services/cnc-cutting` ("CNC Cutting: Gracewood Industry | Gracewood Industry"), `/about`, `/contact`, `/careers`, `/careers/interior-design-consultant`, `/factory` (data title already contains "Gracewood Industry" and layout appends template).
- Meta descriptions <80 chars on 8 routes: 3 kitchen type pages (39–51 chars, using short taglines as descriptions), 2 blog categories (74), `/sitemap` (44), `/terms` (74), `/privacy-policy` (77).
- `FAQ’s` (curly apostrophe plural) in `/faq` heading and Footer (`Footer.tsx:102`), `FAQ's` in HeaderClient :54; `(*We Don't Have any Franchise in INDIA)` all-caps oddity in `Footer.tsx:135`.
- Desktop utility submenu maps D'LIFE leftovers to unrelated routes: `Platinum Membership` & `Silver Envoy Programme` → `/referrals`; `CSR` & `Annual Returns` → `/about` (`HeaderClient.tsx:52-57`).
- Privacy Policy / Terms pages have no "Last updated / effective date" anywhere.
- `about`/location/service copy uses colon-as-comma fragments repeatedly (seed style); minor editorial polish.
- `HeaderClient` receives `hours` and `email` props but never renders them in the utility strip (only city ticker + Call Now); `site_settings.header_ticker_cities` lists only 2 of 4 serviced cities (`Nagercoil`, `Kanyakumari`), so the top bar reads "NAGERCOIL - KANYAKUMARI" while 4 locations are active.

**P2-5 · Hours / socials consistency**
- Phone/WhatsApp/email/address: consistent everywhere (positive).
- Hours: `site_settings.contact_hours` = `Mon–Sat · 9:00 AM – 7:00 PM`; showroom `hours` = `Mon–Sat: 9:00 AM – 7:00 PM\nSunday: By appointment`; About copy says "Monday to Saturday, 9 AM to 7 PM"; thank-you/lead auto-reply say "9 AM – 7 PM". Sunday "By appointment" appears only on showroom/contact/city cards, not on site hours/About/footer hours line. Align one canonical hours string (including Sunday policy).
- `site_settings.socials_facebook/youtube/linkedin` are all empty; `/videos` still advertises YouTube channel CTA (links to Instagram). Either set YouTube or remove CTA.

**P2-6 · Performance / image delivery basics**
- `/videos`: 7 raw `<img>` posters (`VideoGallery.tsx:124,196`) served un-resized 540–720px JPGs with no `width`/`height`; page transfers **637 KB images / 686 KB total** (`cls.json`) despite `loading="lazy"`; no `/_next/image` optimization. Contrast other pages 24–455 KB image weight. Switch to `next/image`/SmartImage with sizes (and alt text) or pre-generated small thumbs.
- `/locations/[city]`: video element uses `preload="metadata"` and `/media/[...path]` Range works (verified 206 partial responses; browser transfers a few hundred bytes for metadata, not the 6 MB file — no eager full-video download). Reel files are 5.7 MB (landscape) + 4.6/3.4/2.8/2.6/2.4/0.77 MB portrait (22 MB total); consider compressing for production.
- Home/offers hero images use `next/image` sizes `100vw`; home image transfer 455 KB desktop (largest single: `hero-home-2.jpg` w=1920 → 58 KB, `reel-inside-gracewood.jpg` 53 KB) — acceptable; no 3840w requests at 1440 viewport.
- No width/height-less images except `/videos` 7 raw posters + `/locations/[city]` 1 blurred `<video>` poster `<img>` + `/testimonials` 1; CLS still measured 0–0.003 but fix dimensions to avoid risk.

**P2-7 · Misc data hygiene**
- All 4 locations have `phone`, `whatsapp`, `seo_*` NULL (fallback to site phone/seed works, but data incomplete); `locations_rels` nearbyLocations asymmetric (Nagercoil → 3 others; Kanyakumari/Tirunelveli/Thiruvananthapuram each → only 2, missing one peer).
- `showrooms` has only 1 row (Nagercoil) with `seo_*` NULL; `showrooms_rels` duplicates cover image 47 inside gallery.
- `jobs` 2 rows with `seo_*` NULL; `pages` 4 rows all `seo_*` NULL and no Referrals hero; `gallery_albums` have no SEO fields.
- `packages` 3 rows all `seo_*` NULL; hero `package-signature-luxe.jpg` reused on `/testimonials`, `/referrals`, `/offers/signature-luxe`; package detail `hero`/gallery okay (Craft 5 rooms / 14 items; Signature 7 rooms / 26; Signature Luxe 7 rooms / 46; 5 non-removable included hardware/chimney items have no removal credit as intended).
- `sitemap.xml` includes all 13 zero-product type pages (43 product URLs = 1 hub + 6 rooms + 24 types + 12 models); fix after P1-2.
- `feed.xml` has 5 items; all blog posts have no hero images in RSS (only text) — optional.

---

## 4. D'LIFE baseline vs Gracewood (data/media/content)

| Dimension | D'LIFE (standard) | Gracewood today |
|---|---|---|
| Gallery | `/gallery/` "Original Photographs by DLIFE", ~275 unique images | 2 albums, 12 media (8 interiors + 4 factory), synthetic art, H1 "ACTUAL PROJECT PHOTOGRAPHS" |
| Testimonials | 6 home cards with customer photos + linked named client pages; "16000+ Satisfied Customers" | 6 reviews, 0 photos, initials "S&/V&/P&", 3 unverified, 2 claimed Google/Facebook without URLs |
| Catalog | Deep room/type/model catalogue | 30 categories but 12 products; 13/24 type pages "Designs coming soon" |
| FAQs | Dedicated deep FAQ page (~310 KB HTML) | 10 DB FAQs; city pages 7 = 1 shared + 6 templated identical questions |
| Videos | Home tours/package/testimonial video content | 7 factory reels; meta promises home tours/package walkthroughs/client stories |
| Visual assets | Brand-original photography, curated page banners | Seeded art, 8 interior photos hashed across many page heroes; 3 exact duplicate files across blog/location/service/package; project/hero duplicates |
| SEO/OG | (D'LIFE home also lacks og:image — not a differentiator) | Home + 18 other routes lack og:image; 0/83 SEO fields populated; 38/50 routes Next Image warning |

---

## 5. Suggested fix order

1. **P0:** Replace synthetic media with real photos or relabel everything honestly; remove "ACTUAL PROJECT PHOTOGRAPHS"/"real"/"verified"/"Google/Facebook" claims until backed by real assets/reviews.
2. **P1 media pipeline:** Fix 79 media rows' `url`/`sizes` (`.png` → `.jpg` + generate real resized files), link `page-referrals.jpg`, use unused `product-*-2.jpg` or delete, dedupe files, assign explicit unique heroes to blog posts/pages/projects/locations, fill home hero/editorial/factory/video CMS fields.
3. **P1 catalog/content:** Seed ≥2–3 products per type (or unpublish 13 zero-product type pages + remove from sitemap), write category/product descriptions/heroes, add real testimonial photos + fix initials + verify sources, fix project↔testimonial client names and package/budget alignment, add real city FAQs and unique FAQ entries, align `/videos` metadata with factory reels (or add real walkthroughs), fix `/testimonials` "Customer Videos" block, fill OG/SEO fields + default OG image 1200×630.
4. **P2 polish:** Fix Next Image `sizes` warnings (PageHero/ProductBanner), align hours/Sunday policy + header ticker cities/unused email/hours props, clean titles/meta/`FAQ’s`/nav placeholder labels, add legal last-updated dates, replace raw video posters with optimized images + dimensions/alts, write descriptive alt/captions, fix `videos` JSON-LD uploadDate and YouTube CTA.
