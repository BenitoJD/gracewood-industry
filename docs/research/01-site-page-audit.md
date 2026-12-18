# Agent 1 — Site & Page Audit: dlifeinteriors.com

> Research report received 2026-12-18. Inspected via sitemaps and sampled pages: `/`, `/company/`, `/custom-made/`, `/design-and-build/`, `/offers/`, `/gallery/`, `/completed-projects/`, `/contacts/`, `/faq/`, `/careers/`, `/csr/`, `/blog/`, one blog post, `/platinum-membership/`, `/silver-envoy/`, kitchen/bedroom/living/dining pages, a subcategory, a model page (`.../l-shape-kitchen/sunray/`), `/location/bangalore/`, `/location/coimbatore/`, `/mumbai/`, `/interior-designers-in-whitefield/`, `/testimonials/`, a testimonial detail page, `/home-interior-videos/`, `/celebrity-gallery/`.

## 1. Page inventory

Sitemap counts: 43 pages, 335 posts, 86 testimonials, 350 products, 31 product categories, 21 locations, 7 material-category URLs.

| Template | URL pattern | Count / notes |
|---|---|---|
| Core/static pages | `/company/`, `/custom-made/`, `/design-and-build/`, `/offers/`, `/gallery/`, `/completed-projects/`, `/contacts/`, `/faq/`, `/careers/`, `/jobs/`, `/csr/`, `/procedures/`, `/annual-return/`, `/privacy-policy/`, `/sitemap/`, `/home-interior-videos/`, `/celebrity-gallery/` | 25 non-hyperlocal page URLs; plus `/platinum-membership/`, `/silver-envoy/`, `/gallery-images/`, `/email-varification/`, `/thank-you/`, `/thank-you-2/`, `/one-minute-estimate-thank-you/` |
| Products | `/custom-made/products/<category>/`; `/<category>/<subcategory>/`; `/<category>/<subcategory>/<model>/` | 6 categories (kitchen, bedroom, living, dining, kids, decorative units), 25 subcategories, 350 models |
| Locations | `/location/<city>/`; `/mumbai/`, `/mumbai/navi-mumbai/`, `/pune/`, `/kerala/`; `/interior-designers-in-<area>/` | 21 + 4 + 14 hyperlocal pages; at least two different templates |
| Blog | `/blog/`, `/blog/<slug>/`, `/blog/category/<slug>/` | 335 posts, 19 categories; all 335 loaded on `/blog/` |
| Testimonials | `/testimonials/`, `/testimonials/client/<slug>/` | 85 client pages |
| Materials | `/material-category/<slug>/` | 7 URLs; sampled two render homepage content |

## 2. Header, sticky/mobile elements, footer

- **Header** (`#Header`, absolute overlay, not sticky): logo; city ticker (13 locations); **CALL NOW** dropdown with 13 numbers; hamburger opening modal drawer. No horizontal nav or true mega menu. Drawer accordion: Home, Company, What We Do, Products (6), Offers, Gallery, Testimonials (mobile only), Locations (grouped by state), More (Platinum Membership, Silver Envoy, FAQ, Careers, CSR, Annual Returns), Blogs, Contact.
- **Fixed elements:** right rail — Call Back, WhatsApp, Send Mail, Free Estimate; mobile bottom bar — COMPANY, offers, centre logo, Gallery, Menu. Call Back opens a branch phone modal, not a callback form. Free Estimate opens Contact Form 7 popups.
- **Footer:** 6-col showroom directory (29 entries including UAE marketing office, grouped by city/state with phones), franchise disclaimer repeated, 3-col **Useful Links** (19 city pages), 3-col **Quick Links** (15 links; Products=`#`, Platinum=`/?page_id=42` → 404), bottom logo/copyright/social icons.

## 3. Section blocks by template

- **Home:** hero H1 + six trust badges (Since 2004, 10-year warranty, 40 working days, 300 projects/month, etc.) → 3 package cards → "Home Interior Designers in India" intro → 4 room tiles → 5-step process → two intro blocks with location links → 7 testimonial cards → factory copy → 5 latest blogs.
- **Offers:** hero/intro → 3 anchored packages with strike-through pricing and room-by-room inclusions (Essential ₹8.85L→₹6.37L; Eleganza ₹15.84L→₹11.41L; Eleganza Plus ₹24.03L→₹16.82L) → FAQ/video/contact links per package → "Buy Direct – 30% Discount" copy + 4 badges. No T&Cs explain the asterisk.
- **Products:** Category = banner, intro, accordion per type with description, model-name grid, Load More, CTA. Subcategory = intro + model grid + Load More + CTA. Model = breadcrumb, one short paragraph, sibling-model grid, CTA. No price, specs, finishes or dimensions.
- **Location/city:** Bengaluru/Coimbatore style: hero + discount band + 3 packages + room tiles + showroom cards + 5-step process + video/Google-review cards + local SEO copy + 9–10 FAQs + planning CTA. Mumbai/Pune/Navi Mumbai style: hero, offers, showroom/locality list, 4-step process, after-sales copy, 3D visualisation, testimonial, more SEO copy, 11–12 FAQs. Hyperlocal pages: hero, discount band, team, process, gallery, CTA.
- **Blog:** list = banner, three featured cards, full post grid, desktop/mobile Load More, sidebar search, 19 categories, popular/recent posts, offer card. Post = title/date, long-form body, inline links, sidebar, closing CTA modal. Article schema present.
- **Company:** hero + #BringHappinessInside, company history, 5-tab "one company" process, factory section, discount CTA, branch CTA, support/warranty.
- **Gallery:** hero, three tiles (Video, Interior → 266-image gallery/lightbox, Project-wise), gallery grid. Video page = YouTube lightbox grid; Celebrity gallery = 8 celebrity homes.
- **Projects:** hero, 36 project carousels (client name/location + image sets, 912 `<img>`), no detail pages/filters.
- **Contact:** hero, state tabs + 29 branch cards (address, phone, map deep-link), Head Office/CIN, closing collage CTA. No embedded map or inline form.
- **FAQ:** 14 numbered accordions + CTA. **Careers:** 40 vacancies (role, location, qualification, experience, specialisation) → shared Apply modal with name, phone, email, position, biodata upload; no filters/detail pages.
- **Others:** Custom-Made = hero, tile collage, 9-benefit checklist, personalisation CTA. Design 'N' Build = 5-step strip, Design/Production/Execution/Handover blocks. CSR = banner, 4 priority cards, tagline, YouTube, About, 10-image slider. Testimonials = 85 Google/Facebook-sourced cards + video CTA; detail = single quote. Platinum = 4-step referral, up to ₹25,000, FAQs, no form; Silver Envoy = 3% partner benefit, ₹7L minimum, T&Cs, FAQs, CF7 lead modal.

## 4. Third-party widgets/integrations

WordPress 6.9.12, `d-life` theme, Yoast SEO, Contact Form 7 6.1.7 + Conditional Fields + reCAPTCHA + Akismet, NitroPack + Cloudflare. Analytics: GTM-K9FB6G2, Google Ads AW-830229729, Meta Pixel `215010909028561`. Chat: **both** Zoho SalesIQ and Tidio. Cloudflare email obfuscation; WhatsApp links (+91 73063 35132 floating, +91 7558991111 footer); YouTube lightbox embeds; Google Maps links only. Reviews are manually curated, not live-synced.

## 5. Gaps and opportunities for Gracewood

1. **Broken/inconsistent links:** footer Platinum → 404; Products → `#`; Platinum "Refer Now" self-anchor; homepage "Chennai" links to Coimbatore; legacy `/gallery-images/`, typo `/email-varification/`.
2. **Contradictory facts:** 25 vs 29 vs 30 showrooms; 14,000+ vs 16,000+ customers/projects; Call Back modal lists Bengaluru `999 551 77 77` vs `97447 56666`; footer/contact branch names and phones differ.
3. **Weak navigation/conversion:** desktop menu hidden in a drawer; three separate contact mechanisms; Call Back has no form; multiple duplicate modals collect only name/phone/email/location—no city dropdown, project type, budget, timeline or privacy consent; two WhatsApp numbers.
4. **Thin product/commerce content:** no pricing bands, BOQ/specs, materials, lead times, Product/Offer schema, or context-aware enquiry from product pages; package CTAs send users to `/contacts/`; asterisked prices lack disclaimers.
5. **Performance/DOM bloat:** duplicated desktop/mobile markup, base64 placeholders; HTML sizes: home 389 KB, gallery 495 KB, completed projects 813 KB, blog 1.2 MB, contacts 484 KB. All 335 posts render in DOM; 36 projects/912 images load together; duplicate chat scripts.
6. **SEO/technical hygiene:** no FAQPage, LocalBusiness, Product or Offer JSON-LD; sitemap omits Platinum/Silver Envoy yet includes utility pages and 7 `/material-category/` URLs returning homepage content; no visible breadcrumb UI on blog posts.
7. **Missing capabilities:** project detail pages, gallery filters (room/city/style), blog pagination, career filters, real review integration, estimate/cost calculator (despite a `one-minute-estimate-thank-you` page), and DPDP-appropriate consent tracking.
