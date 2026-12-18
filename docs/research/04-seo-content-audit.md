# Agent 4 — D'LIFE SEO & Content Audit

> Research report received 2026-12-18.

## Head metadata
All audited URLs: self-canonical; robots `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`; no hreflang; `lang=en-US`. Static pages use `og:type=article`; Twitter tags lack `twitter:image`; `og:image` missing on `/` and `/custom-made/products/kitchen/`. All pages output WebSite, Organization and BreadcrumbList.

| URL | Title/Desc chars | Page JSON-LD |
|---|---|---|
| `/` | 51/151 | WebPage |
| `/offers/` | 51/109 | WebPage |
| `/custom-made/products/kitchen/` | 52/121 | CollectionPage |
| `/location/bangalore/` | 50/148 | WebPage |
| `/gallery/` | 64/141 | WebPage |
| `/company/` | 51/105 | WebPage |
| `/blog/interior-design-costs-for-homes-in-india/` | 58/156 | Article + BlogPosting (duplicate), FAQPage, Person, WebPage |

## Crawl & sitemaps
`/robots.txt` allows all; disallows feeds, `/cgi-bin/`, `/d-life-landing-page/`; declares `/sitemap_index.xml`. Seven children, **873 URLs**: posts 335; pages 43; testimonials 86; products 350; categories 31; locations 21; `material-category` 7. Bloat: `/material-category/login-creds/` is 200, index/follow, canonical→homepage; `/thank-you/` and `/email-varification/` are indexable/sitemapped.

## Structured data
Organization: "Dlifeinteriors", logo, 5 `sameAs`; no address/phone/founder/areaServed. No LocalBusiness on location pages (28 showrooms) or FAQPage despite visible FAQs (`/location/bangalore/`, `/faq/`). Product pages (12 sampled) lack Product/Offer; `/offers/` lacks Offer/Product/FAQPage; kitchen CollectionPage lacks ItemList; testimonial pages lack Review/AggregateRating. Blog duplicates Article + BlogPosting with conflicting authors/dates; breadcrumb Home > headline; some guides lack FAQPage.

## Architecture & linking
- **Products**: `/custom-made/products/{room}/{type}/{model}/` — 350 models, 31 category URLs/7 rooms; strong down-linking; breadcrumbs skip levels.
- **Locations**: 39 pages, 3 patterns: `/location/{city}/` (21); `/mumbai/`, `/mumbai/navi-mumbai/`, `/pune/`, `/kerala/`; `/interior-designers-in-{city|locality}/` (14). `/location/mumbai/` and `/location/kochi/` 404. Locality pages (Whitefield, Andheri, Banjara Hills, Kharadi) are absent from nav/footer; hubs mention them unlinked. Homepage "Chennai" links to `/location/coimbatore/`.
- Flat `/blog/{slug}/`; categories `noindex,follow`, no canonical/description; `/blog/page/2/` 404. Single `/offers/` page (3 packages), no package URLs. Header/footer carry most links; offers link only FAQ/contact/YouTube; location pages never link localities/posts. Redirects are clean 301s.

## Content strategy
335 posts (2015–2026): 30 in 2026 to Dec 8 (~2–3/month; 10 in Sep–Dec), 35 in 2025. Themes: city costs (Mumbai, Pune, India), kitchens/wardrobes, room ideas, project/celebrity tours, trust/process. 18 categories incl. Uncategorized; no tags/author archives; byline `admin_dlife`. 2026 cost/city guides: ~1,650–2,000 body words, 2 tables, 6–7 schema FAQs, local pricing, 2–4 links to offers/contact. Editorial posts thinner (L-shaped kitchen 662 words, H3-only, no tables/FAQ). `/blog/` loads all 335 posts in one 1.23 MB page (duplicate H1, JS "Load More", no pagination); many images empty alt.

## Performance
WordPress 6.9.12 + NitroPack + Cloudflare + Yoast. TTFB ~0.08s; HTML `cache-control: no-cache`, `x-nitro-cache: HIT`, `cf-cache-status: DYNAMIC`; HTML 327–507 KB raw (62–77 KB inline critical CSS, 46–51 mostly inline/deferred scripts); `/blog/` 1.23 MB raw/165 KB gzip. Google Roboto + Source Sans Pro (71 `gstatic` refs). Images mostly JPEG/PNG, little WebP, no AVIF; no native `loading=lazy`/srcset on homepage; 26/34 homepage images lack alt; hero `mobile-banner-ai.jpg` 617 KB. GTM/GA, Pixel, reCAPTCHA, Maps iframes.

## Five gaps
1. Money pages lack schema; blog schema conflicts. 2. Location sprawl, orphaned localities, 404 slugs, mislabelled link. 3. Index bloat from `material-category` and thank-you/verification URLs. 4. Monolithic, inconsistent blog with no pagination/authors. 5. `og:type=article` on static pages, missing `og:image`, 617 KB hero, no AVIF/srcset, empty alts, 71 font refs.

## Gracewood SEO plan
**Templates**: `/services/{service}/`, `/products/{room}/{type}/{model}/`, `/offers/{package}/`, `/projects/{project}/`, `/gallery/`, `/about/`, `/contact/`, `/locations/`; city hub `/interior-designers-in-{city}/` with `/{service}/` and `/{locality}/` children; paginated `/blog/page/{n}/`, `/blog/{slug}/`, curated category/author archives.

**City×service**: Payload `cities`, `services`, `city_services`, `projects`, `posts`, `authors`; Next.js SSG/ISR. Launch 3–4 cities × 4–5 services (12–20 pages), gated by `seo.indexable`: unique local intro, 2BHK/3BHK price table, local photos, showroom NAP, 4–6 FAQs. No branch = `Service.areaServed`, never fake `LocalBusiness`.

**Schema** (one `@graph`, stable `@id`s, visible parity): Global `Organization` (NAP, logo, sameAs, founder, areaServed) + `WebSite`/`SearchAction`. Home/About/Contact `WebPage`/`AboutPage`/`ContactPage`. City hub `LocalBusiness` per showroom (NAP, geo, hours, `branchOf`) + `FAQPage`*. City×service `Service` + `Offer` (INR if shown) + `areaServed` + `FAQPage`*. Product hub `CollectionPage` + `ItemList`; model `Product` + `Offer` (real price). Offers `Product`/`Service` + `Offer` + `FAQPage`*. Blog listing `Blog` + `ItemList`; post one `Article` + `Person` author + publisher + `FAQPage`*. Gallery/projects `ImageGallery` + `ImageObject`. All templates add `BreadcrumbList` (post: Home > Blog > Category > Post). *Visible FAQs only. `Review`/`AggregateRating` only on products with genuine, visible, verified reviews—never self-serving Organization/LocalBusiness ratings.

**Sitemaps/robots**: Dynamic `/sitemap.xml` index → type children for published, canonical, indexable rows only; exclude utility, preview, draft and filter URLs; truthful `lastmod`; Search Console/Bing + IndexNow. `robots.txt`: allow CSS/JS; disallow `/admin`, `/api`, `/preview`, search; declare sitemap. Metadata: title ≤60, description 140–155, self-canonical, `en-IN`, OG + Twitter cards, 1200×630 image; paginated pages self-canonical.

**Content pillars**: city cost/planning; room/product guides; local home tours; process/trust. Launch 12–15 cornerstone posts, then 4/month; refresh cost pages quarterly; real author bios, 6–8 categories, no Uncategorized/thin tags.

**Quick wins**: validate schema per template (Rich Results Test); visible breadcrumbs. `next/image` AVIF/WebP + LCP priority + `srcset` + required CMS alt; `next/font` subset/self-host; lazy-load GTM/Pixel/Maps via `next/script`; CDN `s-maxage` + SWR HTML. Interlink hub ↔ city×service ↔ locality ↔ projects/blog; services ↔ products; 6–10 blog links; footer top cities + `/locations/`. One Google Business Profile per showroom, consistent NAP + `LocalBusiness.sameAs`.
