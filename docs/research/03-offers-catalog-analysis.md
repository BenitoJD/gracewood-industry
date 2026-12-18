# Agent 3 — D'LIFE Offers & Catalog Analysis

> Research report received 2026-12-18. Sources: dlifeinteriors.com/offers/, /custom-made/, category, subcategory and model pages.

## 1. Package offers
[offers](https://dlifeinteriors.com/offers/) — "Premium Package Offers for Interior Design in India"; anchors `#essential` `#eleganza` `#eleganza-plus`; cards: "Offer" pill, prices (`*`), "View details", FAQ/video/contact.

| Package | Original → Offer (saving) | Video |
|---|---|---|
| ESSENTIAL ("Everything"), 2BHK essential woodwork | ₹8.85 → ₹6.37 Lac* (−28%) | youtu.be/OBY3wXjc97E |
| ELEGANZA, 3BHK detailed woodwork | ₹15.84 → ₹11.41 Lac* (−28%) | youtu.be/qbGDyBQ2_Pw |
| ELEGANZA Plus, 3BHK woodwork & beautifications | ₹24.03 → ₹16.82 Lac* (−30%) | youtu.be/e-tbqufn6-M |

**Rooms & items.** Key: TV = premium TV display unit (aluminium profile, glass shutter); Medley set = Medley black-finish 6-seater table, Briano chairs ×3, 3-seater bench; HK = Hettich accessories ×6*; Faber hood + hob; QBed = queen bed (headboard, no bottom drawer).

| Room | Essential | Eleganza | Eleganza Plus |
|---|---|---|---|
| Foyer | shoe rack unit (cabinets, shutters) | same | shoe rack + ledges; round mirror ×1; cement wall texture |
| Living Room | TV | TV; prayer unit (open storage) | TV; prayer unit (open storage); lined curtains (Jasmine drape); super-premium Costae panelling; Roman clock ×1; Fiori sofa set + Lounge 3-seater (artificial leather); cushions ×4; Panache designer carpet; Mark centre table (large) |
| Dining Room | Medley set | Medley set + custom living-dining partition | Medley set + custom living-dining partition; common wash (projected frameless mirror); cement wall texture |
| Master Bedroom | soft-close 3-door hinged wardrobe (grey wooden handles); QBed; open bedside table ×2 | soft-close 3-door hinged wardrobe (grey hardwood handles); dressing unit (cabinet, drawer); custom study table; QBed; bedside table ×2 | soft-close hinged wardrobe (hardwood handles); dressing unit (cabinet, drawer); custom study unit; king bed (headboard, bottom drawer); double-drawer bedside table ×2; premium Roman blinds; yellow single chair ×1; wallpaper ×3 rolls; Peps 6" mattress; Cream Orbis bed setting |
| Kids Room | — | ceiling-height soft-close hinged wardrobe (grey hardwood handle); custom study table; QBed; bedside table ×1 | QBed; bedside table ×2; Cream Orbis bed setting; Peps 6" mattress; soft-close hinged wardrobe (hardwood handles); custom study unit; wallpaper ×3 rolls |
| Guest Bedroom | same | same wardrobe; QBed; bedside table ×1 | QBed; bedside table ×2; premium Roman blinds; wallpaper ×3 rolls; Peps 6" mattress; Cream Orbis bed setting; soft-close hinged wardrobe (hardwood handles); 1 coat primer + 2 coats Asian premium emulsion* |
| Kitchen | bottom/over-head cabinets; Hettich accessories ×6* (German, 15-year warranty*); Faber hood + hob | top/bottom cabinets; HK. Accessories: cutlery tray, plain basket, plate rack, bottle pull-out, pull-out waste bin, detergent holder | top/bottom cabinets; HK. Accessories: same six |

**Footnotes/terms:** `*` (prices, Hettich warranty, accessories ×6, emulsion) is never explained; no GST/tax/validity/T&C, no on-page FAQ (button → global /faq/: packages from ₹6.37 Lac, 35–40 working days, 10-year woodwork warranty). "Buy Direct" terms: package customizable; remove unwanted items, pick "one that is more suitable"; additions "as per measurement by paying extra charges."

## 2. Custom-made catalog
[custom-made](https://dlifeinteriors.com/custom-made/): H1 "Custom-Made Home Interiors"; six tiles; nine "Why Customized Home Interiors?" bullets; CTAs are `href="#"`.

| Category page | Subcategories — models shown |
|---|---|
| Kitchen | Island 13, L-Shape 23, Parallel 11, Straight 8, U-Shape 14 |
| Bedroom | Bed 50, Dressing Unit 6, Wardrobe 30 |
| Living Room | Bookshelves 1, Center Table 9, Chairs 7, LCD Display Unit 36, Living-Dining Partition 17, Prayer Unit 15, Shoe Rack 12, Sofas 9 |
| Dining Room | Bar Counter 14, Crockery Shelf 7, Dining Chair 6, Dining Table 11, Wash 15 |

Layout: banner, breadcrumb, intro; subcategory = heading, blurb, "View More", "Models" grid (image + name), "Load More"; CTA "Talk to our Interior designing expert".

Product pages: breadcrumb, H1, one hero image, one materials/finishes paragraph (Ivory: cabinet colours, Corian top, laminate, water-resistant Gurjan plywood; Medley: grooved-top metal-tube table, hardwood fibreboard, 6/8-seater), sibling "View More" grid, CTA "Talk to an Interior Design Consultant". No prices, specs, dimensions or FAQ; SEO city-keyword alt text.

## 3. Patterns
- Prices: `₹`+amount+`Lac`; old then offer price+`*`; "Offer" pill. Claims: "Buy Direct from Company & Save 30%" / "30% Discount On Offer Packages" (actual 28/28/30%); 100% Customized, Premium Quality, On-Time Delivery, Life-Time Services; "Direct Showrooms (*no franchise in India)".
- Leads: Name, Contact Number 1 (required), Contact Number 2, Email (required), Project Location — no package/BHK field; WhatsApp/call/"Free Estimate". No Product/Offer JSON-LD anywhere (WebPage only).

## 4. Payload CMS 3 model
- **packages**: title, slug, eyebrow, bhk, badge, originalPrice, offerPrice (₹ ints; saving % hook), heroImage, videoUrl, faqs[{q,a}], footnotes/terms, validUntil, isActive, sortOrder; rooms → package-rooms (hasMany).
- **package-rooms**: package (rel), name, sortOrder, note; items → package-items (hasMany).
- **package-items**: room (rel), name, qty, unitLabel, product (rel→products, optional), inclusionType (included/optional/upgrade), allowRemove, removalCredit, addOnPrice, upgradeOptions[] (rel→products), brand, warrantyNote, footnoteFlag, sortOrder.
- **product-categories**: name, slug, parent (self-rel: Kitchen→Island/L-Shape/…), description, heroImage, sortOrder, isActive.
- **products**: name, slug, category (rel), description, materials[], finishes[], specs[{label,value}], images[], startingPrice (null=on request), leadTimeDays, warranty, relatedProducts[] (self-rel), isActive, sortOrder.
- **leads**: name, phone, email, location, package (rel), selectedItems[], estimateSnapshot (JSON+total), sourceUrl, status.

## 5. Six v1 improvements for Gracewood
1. **Instant BHK/room estimator** — pick BHK, rooms, tier → live price, room subtotals, save/share estimate.
2. **Comparison + transparent inclusions** — side-by-side tiers, room diffs, quantities, brands; clickable `*` footnotes; GST/installation/exclusions stated.
3. **Customize package** — remove items for credit, add/swap catalog products live; show rate ranges for measurement-based extras + free measurement visit.
4. **Richer product pages** — gallery, specs, "from ₹X"/"price on request", working "Add to my package / Get exact price" CTA.
5. **Package-aware lead capture** — prefilled form (package, BHK, selections, estimate, source) → Payload lead, WhatsApp quote.
6. **EMI + honest urgency** — "EMI from ₹X/month" hint, savings badge, offer expiry, 40-day/10-year-warranty reassurance.
