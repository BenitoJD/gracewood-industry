# Testing Guide: Gracewood Industry

Deep testing is part of the build, not an afterthought. This repo has a three-layer test pyramid plus quality gates, all runnable locally and in CI.

| Layer | Tool | Command | Scope |
|---|---|---|---|
| Static gates | TypeScript · ESLint · Next build | `npx tsc --noEmit` · `npm run lint` · `npm run build` | types, lint, production build (DB-less) |
| Unit | Vitest | `npx vitest run tests/unit` | pure logic + block renderers + agent modules: 76 tests |
| Integration | Vitest (real Postgres + route handlers) | `npx vitest run tests/int` | APIs, access control, content blocks, daily agent persistence/API auth/LLM credential settings, data layer, SEO/GEO endpoints: 56 tests |
| End-to-end | Playwright (Chromium) | `npm run test:e2e` | 63 browser tests across 10 specs |

Vitest (unit + integration) and Playwright E2E cover forms, tools, navigation, SEO/GEO, admin, content blocks, daily agent drafts and responsive layouts, plus lint/type/build gates.

---

## 1. Running the tests

### Prerequisites
- Node 26 (`^26.13.1`)
- Local PostgreSQL with the dev database configured in `.env` (`DATABASE_URL`), seeded once:
  ```bash
  npm run seed          # admin user + sample content
  ```
- Playwright browser installed once: `npx playwright install chromium`

### Commands
```bash
npm run test:unit     # Vitest: unit specs only (fast, no DB)
npm run test:int      # Vitest: unit + integration (needs local DB, ~10 s)
npm run test:e2e      # Playwright: full browser suite (needs DB; starts/uses dev server on :3000)
npm run test          # test:int + test:e2e
npm run lint && npx tsc --noEmit && npm run build   # gates (build works without a DB)
```

Playwright reuses a running `http://localhost:3000` server (`reuseExistingServer`), or starts `npm run dev` automatically if none is running. Override the target with `PLAYWRIGHT_BASE_URL=https://staging…` after seeding a test DB there carefully (E2E writes and cleans QA records).

### Data hygiene
- Integration/E2E records are prefixed **`TST-QA`** and removed in `afterAll` hooks (`cleanupTestLeads`, `cleanupTestApplications`): leads, lead activities, applications and their private CV files.
- E2E browsers send a per-spec `x-forwarded-for` header so parallel specs don't share the lead rate-limit bucket.
- The 1.2 s anti-bot timing window is respected in E2E (`waitForTimeout(1300)` where forms mount right before a rapid automated submit).

---

## 2. What is covered

### Unit tests (`tests/unit/`)
| File | Verifies |
|---|---|
| `format.test.ts` | Indian currency grouping (`₹6,37,000`), lakh formatting, discount %, reducing-balance EMI formula, `tel:`/`wa.me` links, slugify, media URL normalisation (own-origin stripping for next/image), dates, initials, `cn()` |
| `video.test.ts` | YouTube ID extraction for watch / youtu.be / shorts / embed / live / extra params; null for invalid/non-YouTube URLs; embed & thumbnail URLs |
| `lexical-text.test.ts` | Lexical → plain-text conversion (headings, paragraphs, bullet/number lists, quotes, links with URL, line breaks, empty input); read-time estimate |
| `quiz.test.ts` | 6 questions × ≥4 unique options; **every one of the 6 styles is reachable** when choosing its options; deterministic scoring; incomplete answers handled |
| `seo.test.ts` | Metadata builder (canonical, OG/Twitter, `en_IN`, noindex), Organization NAP/areaServed/contactPoint/sameAs, breadcrumbs, FAQ, HowTo, ItemList, Product/Offer (price omitted when unknown), Service, Article (abstract = quick answer), CreativeWork, ImageGallery, LocalBusiness, location Service vs LocalBusiness |
| `blocks.test.ts` | Lexical content block renderers: Callout (tones, paragraphs, empty fallback), Key takeaways (items, default heading), Image with caption (alt override/fallback, unpopulated upload skip), Pull quote (attribution, empty fallback), CTA banner (internal/external links, missing button), mixed text + unknown block resilience |
| `agent.test.ts` | Daily agent utilities: SSRF URL guard, HTML→text, RSS/Google Trends parsing, RSS research service, JSON extraction + Zod validation of plans/articles/blocks, Lexical builder for every block type (incl. inline image insertion), OpenAI-compatible LLM client (auth header, `response_format` retry), Openverse image sourcing (license filter, credit/source metadata, non-image rejection), timezone day boundary, latest due 06:00/18:00 IST slot + delayed explicit-slot occurrences |
| `agent-scheduler.test.ts` | Self-healing scheduler tick: explicit due-slot runs, cross-midnight catch-up key, already-created skip, failure exponential backoff + recovery, lock-busy skip, Postgres advisory slot lock acquire/busy/release |
| `agent-pipeline.test.ts` | Agent orchestration with fake services/store: draft fields + blocks + 2 images + sources, inline caption credit, persisted slot-key dedupe, slot-lock busy skip, `force` bypass + slug collision suffixing, image failure warnings, failed-run logging + rethrow, hermetic mock mode |
| `agent-settings.test.ts` | Admin LLM settings: AES-256-GCM encryption/decryption + wrong secret rejection, OpenCode Go & Command Code presets, admin-key-vs-env fallback precedence, API-key requirement for all endpoints, per-provider auth/session headers + custom User-Agent |

### Integration tests (`tests/int/`): real Postgres, real route handlers
| File | Verifies |
|---|---|
| `leads-api.int.spec.ts` | `POST /api/leads`: rejects missing consent / bad phone / bad email / short name / bot-fast submits / malformed JSON; honeypot returns fake success and stores nothing; full creation normalises `98…` → `+91…`, stores attribution (UTM, gclid, page URL), consent version/time, IP hash, priority/tags hot-routing; package link defaults `interestLabel`; duplicate phone flags `duplicateOf`; system activity row created; **rate limiting: 15 allowed, 16th → 429**; minimal callback payload accepted |
| `applications-api.int.spec.ts` | Multipart `POST /api/applications`: valid application + structurally-valid PDF → stored, CV saved privately, status `new`; rejects missing consent / bad phone / missing resume / wrong MIME / unknown job / missing job; corrupted PDF rejected by Payload's PDF validator |
| `access-control.int.spec.ts` | Real role matrix against Payload Local API with `overrideAccess: false`: anonymous cannot read/create leads, read applications/private files/users or update settings; editor manages content + settings + HR but not leads; sales reads & advances leads (stage/priority) but cannot create/delete or touch HR; viewer read-only (no settings update); admin full control incl. delete; `users.read` = self-only for editor |
| `data.int.spec.ts` | Data layer against seeded DB: globals (site, estimator, lead settings), packages ordering + rooms→items, rooms→types→models slug chain, content collections, blog drafts/published, quick answers + linked FAQs, pages (about/terms/privacy/referrals), redirects, **searchSite** (results for kitchen/wardrobe/city, enum-safe project search, nonsense/short queries → 0), **sitemap** (≥70 unique absolute URLs, product models, single Nagercoil factory & pickup point, no retired city×service pages, no admin/api/thank-you leakage), **robots** (AI crawlers, disallows), **llms.txt** (slug-correct URLs), **llms-full.txt** (packages, quick answers, FAQs, citation guidance), **RSS** |
| `api.int.spec.ts` | Base Payload smoke test |
| `blocks-content.int.spec.ts` | Admin auth: valid staff login returns a token/session, wrong password rejected, empty headers unauthenticated. Content blocks with `overrideAccess: false`: anonymous/viewer cannot create posts with blocks; editor persists all 5 block types and reads them back intact; published posts are publicly readable; viewer/anonymous cannot update, editor can |
| `agent-daily.int.spec.ts` | Real Payload + Postgres: agent creates unpublished `aiGenerated` draft with blocks/provenance/hero+inline media saved to Media with credit/license/sourceUrl, persisted `agentSlotKey` and an Agent Run log with `slotKey`; public reads hide the draft and never return staff-only `aiSources`; admin publish (`_status: published`) makes it publicly readable; same-day second run is skipped before LLM/search/images run |
| `agent-api.int.spec.ts` | `POST /api/agent/daily`: 503 when `AGENT_CRON_SECRET` missing; 401 for missing/wrong bearer secrets (incl. length mismatch); valid secret with missing LLM key returns config 503 and logs a failed Agent Run |
| `agent-settings.int.spec.ts` | `agent-settings` global: API key encrypted at rest (no plaintext in DB), saving other fields preserves the encrypted key, remove-key checkbox clears it, agent store resolves decrypted provider config, model trimming, anonymous read/update rejected |

### End-to-end tests (`tests/e2e/`): Chromium via Playwright
| File | Verifies |
|---|---|
| `frontend.e2e.spec.ts` | 49 public routes return 200; homepage sections; offers + prices + compare table; package detail inclusions & enquiry form; product model price/specs/form; estimator renders; GEO endpoints; city×service page & blog quick answer; parity pages; **branded 404** + recovery links; **301 legacy redirects** (6 Firebase URLs) |
| `forms.e2e.spec.ts` | Contact 3-step form: per-step validation (city, name, phone, email, consent) → success + reference → **lead persisted with UTM attribution & consent**; callback form (home); product enquiry carries product name; `/contact?package=signature` prefill + `package_enquiry` + linked package; careers apply: consent gate, PDF upload → success → application + private CV stored |
| `navigation.e2e.spec.ts` | Mega-menu dropdowns (Components/Job Work) + Visit link navigate; primary nav links + `aria-current`; inner-page active trigger; footer contact/legal/videos/factory links; keyboard **skip-link**; mobile drawer: scroll lock, pinned tel/WhatsApp links, close restores scroll, search/Offers accordion/Company links navigate & auto-close |
| `tools.e2e.spec.ts` | Estimator: deep link restores state, live removal/addition recalculates (₹15,39,000 → ₹15,17,400 → ₹15,29,550), **copy share link** encodes `removed/added`, WhatsApp message total, shared link restores exact state, quote form → lead with snapshot; fresh flow applies city factor (₹5,93,250); back-step preserves state; style quiz → Coastal result → lead with snapshot → retake; gallery filters + URL sync + reset + lightbox keyboard nav; projects filter combination + empty state + clear; header search → results → destination; no-results + suggestion recovery; blog category → post quick answer/takeaways/FAQ accordion |
| `seo-geo.e2e.spec.ts` | Over HTTP: robots.txt AI crawler policy; sitemap.xml (≥70 URLs, single Nagercoil factory & pickup point, retired city pages redirect, no private URLs); llms.txt / llms-full.txt / feed.xml / manifest content types & contents; **JSON-LD template matrix** (16 templates with expected schema types, all blocks parse); canonical/OG/`en-IN`/single-H1/noindex matrix; private APIs deny anonymous reads & user creation; admin requires login; **security headers** (nosniff, referrer-policy, X-Frame-Options, Permissions-Policy) |
| `responsive.e2e.spec.ts` | **10 device shapes** (280×653 fold cover, 320×568, 390×844, 430×932, 844×390 landscape phone, 768×1024, 1024×768, 1366×768, 1440×900, 2560×1080) × up to 29 routes → no horizontal scroll and no unclipped element outside the viewport; header switches drawer↔mega menu at 1024 and controls stay inside viewport down to 280 px; laptop sweep (992–1760 px, EN/TA/HI) checks single-line ticker, exact header-offset match, nav fit and readable product-category copy columns at 1024–1366; sticky mobile CTA bar visible on phones only; accessibility baseline on 28 routes × 2 viewports (lang `en-IN`, exactly one `<h1>`, no duplicate IDs, every `<img>` has `alt`, every link/button has an accessible name); zero console/runtime errors on key pages (mobile & desktop) |
| `admin.e2e.spec.ts` | Login, dashboard, users list (tolerant of Payload's query params), create user view, major admin views (leads, packages, products, videos, applications, redirects, globals incl. AI Agent Settings) render without errors, admin selects a provider and saves an encrypted API key (password field never exposes the key, remove-key checkbox clears it), manual lead creation is disabled by access control |
| `blocks.e2e.spec.ts` | Anonymous `/admin` redirect to login + REST write rejection; editor logs in and sees Callout box, Key takeaways, Image with caption, Pull quote and CTA banner in the Lexical slash menu; editor inserts a Callout block in the admin editor, waits for autosave, publishes, and it renders on the public blog post; published post renders every block with no overflow or console errors |
| `agent-draft.e2e.spec.ts` | Editor logs in and opens an AI-generated draft: sees AI provenance + staff-only research source URLs, publishes via admin UI; public blog post renders article/blocks/CTA/hero image credit and never exposes research sources; Agent Runs admin list renders the run |
| `alignment.e2e.spec.ts` | Visual alignment contract: page content clears the fixed rail at 390/576/768/1024/1440; no horizontal overflow at intermediate breakpoints 576/992/1200/1920; About comparison poster text fits its card and stacks below 992; FAQ heading aligns with accordion column; blog index desktop columns end at matching height + mobile offer card; product-model CTAs share canonical height + mobile job CTAs centered |

---

## 3. Bugs caught and fixed by this suite

| Found by | Bug | Fix |
|---|---|---|
| `data.int.spec.ts` / `seo-geo` | Sitemap omitted **all** product model URLs (relationship depth 1 lost the room) | `getAllProducts` depth 2 |
| `data.int.spec.ts` | `llms.txt` location links used city names (`/locations/Nagercoil`) instead of slugs → 404s for AI crawlers | Use `l.slug` |
| `a11y baseline` (before it was added) | Duplicate input IDs when two lead forms appear on one page | `useId()`-scoped IDs in `LeadForm` |
| `forms.e2e.spec.ts` | Job application consent checkbox was never sent in the FormData → server always rejected "consent" | `fd.set('consent', …)` in `ApplyForm` |
| `tools.e2e.spec.ts` | Estimator sticky summary overlapped the quote form's buttons on desktop (could not click "Continue") | Lead form moved below the grid; sticky column scoped to step area |
| `forms.e2e.spec.ts` | `LeadForm` success card dropped its container `id` (breaks anchors/tests) | `id` preserved on success state |
| `frontend.e2e.spec.ts` | Unmatched URLs rendered Next's default 404 instead of the branded page | `(frontend)/[...slug]` catch-all → CMS `redirects` then `notFound()` |
| `seo-geo.e2e.spec.ts` | Security headers only existed in Caddy; app responses lacked `nosniff` etc. | `headers()` in `next.config.ts` |
| `seo-geo.e2e.spec.ts` | Root canonical normalised by Next (trailing slash): test expectation adjusted | Test uses origin for `/` |
| `leads-api.int.spec.ts` | Rate limit of 8/10 min was too tight for shared NAT IPs | Raised to 15/10 min |
| `applications-api.int.spec.ts` | Test fixture PDFs must pass Payload's PDF validation (`%PDF-`, `xref`, `%%EOF`) | Shared `MINIMAL_PDF` fixture with a corrupted-PDF negative test |

---

## 4. Adding tests

- **New helper/utility?** Add a `tests/unit/<name>.test.ts`.
- **New API route or access rule?** Add cases to `tests/int/`: use `testPayload()` and `NextRequest` directly; clean up anything you create.
- **New page/user flow?** Add a Playwright spec in `tests/e2e/`; import helpers from `tests/helpers/e2e.ts` (`expectNoOverflow`, `fillFullLeadForm`, `trackErrors`, `cleanupE2EData`). Add the route to `PUBLIC_ROUTES` (frontend spec) and `ROUTES` (responsive spec).
- **New collection/field?** `npm run generate:types`, create a migration (see DEPLOYMENT.md), and extend `data.int.spec.ts`/`access-control.int.spec.ts`.
- Naming: `*.test.ts` for unit, `*.int.spec.ts` for Vitest integration, `*.e2e.spec.ts` for Playwright.

---

## 5. Manual QA checklist (things automation can't fully judge)

- Real devices: iPhone Safari (notch/safe-area insets), Android Chrome, iPad portrait/landscape, Galaxy Fold cover + unfolded, desktop 1366/1920/ultrawide.
- Tap **Call** and **WhatsApp** links on a real phone (prefilled messages per page/city).
- Test lead flow end-to-end with real email: submit → team notification + auto-reply arrive, Reply-To works, SPF/DKIM pass (Resend).
- Turnstile enabled environment: form passes with widget, blocked when token missing.
- Rotate device while the mobile drawer or gallery lightbox is open; check body scroll restores.
- Keyboard-only pass: header, mega menu, tabs, accordions, lightbox, estimator, quiz, forms.
- Run Lighthouse mobile on Home, Offers, Estimate, Contact (≥90 performance on production build behind Caddy/Cloudflare).
- Verify `https://domain/llms.txt`, `/llms-full.txt`, `/feed.xml`, `/sitemap.xml`, `/robots.txt` on the live domain (not just localhost).
- After deploy, run through the [go-live checklist](DEPLOYMENT.md#6-monitoring--go-live-checklist).
