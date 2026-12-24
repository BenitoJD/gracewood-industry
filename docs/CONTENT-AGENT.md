# Daily Content Agent

An automated editorial pipeline focused on **Nagercoil / Kanyakumari district / Tirunelveli corridor** trade search intent. It researches current CNC job-work and panel-processing topics on the web, writes a human-toned blog post, sources licensed real workshop photos internet-first, and creates a Blog Post in Payload's Blog Posts.

By default the post is **auto-published immediately** (`AGENT_AUTO_PUBLISH=true`). Every agent post is marked **AI generated** with a staff-only **Agent research sources** list, and every run is logged in **Content → Agent Runs**. Set `AGENT_AUTO_PUBLISH=false` to save unpublished drafts for admin review instead.

---

## How it works

Code lives in `src/agent/`:

| Stage | Module | What it does |
|---|---|---|
| 1. Web research | `research.ts` | Queries Nagercoil / Kanyakumari job-work searches by default (CNC job work Nagercoil, panel cutting, edge banding/side boring, cold press lamination, modular kitchen/wardrobe job work, Kanyakumari/Tirunelveli) via Google News/Trends RSS (plus optional Tavily or Brave Search API if keys are configured), dedupes signals, fetches top article pages and extracts readable text (SSRF-guarded, timeouts, size limits) |
| 2. Topic planning | `prompts.ts`, `generate.ts`, `schema.ts` | LLM picks one timely Nagercoil / Kanyakumari trade-partner angle targeting local search intent, avoiding existing posts; validated with Zod (2 attempts) |
| 3. Article writing | `prompts.ts`, `generate.ts` | LLM writes a 950–1400 word, human-sounding article focused on Nagercoil/Kanyakumari search intent with SEO fields, quick answer, key takeaways and structured blocks (callout, list, quote, CTA banner). No fabricated stats/quotes; retried if schema or length fails |
| 4. Images | `images.ts`, `tinyfish-images.ts` | Internet-first: searches Openverse, then Wikimedia Commons, then TinyFish free stock-photo search (Pexels/Pixabay/Unsplash via TinySearch + TinyFetch `image_links` when a free Hobby-plan `TINYFISH_API_KEY` or admin key is saved), and finally falls back to the Gracewood photo library (`public/cnc/real-photos` + `manifest.json`). Stores alt/caption/credit/license/source URL and never publishes without a photo |
| 5. Lexical content | `lexical.ts` | Converts structured blocks into Payload Lexical JSON using the shared content blocks from `src/blocks/` (Callout, Key takeaways, Image with caption, Pull quote, CTA banner) |
| 6. Post + audit | `store.ts`, `pipeline.ts`, `scheduler.ts`, `lock.ts` | Creates a Blog Post (`aiGenerated: true`, `aiSources`, `agentSlotKey`, hero image, inline image, category, author), **auto-published by default** or saved as a draft when `AGENT_AUTO_PUBLISH=false`; logs an `agent-runs` record with `slotKey`; deduplicates by persisted slot occurrence key + Postgres advisory slot lock; a production in-process scheduler reconciles today's due 06:00/18:00 IST slots (oldest-first catch-up, up to one run per tick), catches up missed slots on boot/next tick, retries failures with exponential backoff, and treats a prior successful slot run as fulfilled so a deleted post is not regenerated |

Photo credit/license/source metadata stays on the Media record in admin; public blog posts do not show credit lines or license captions. Image search therefore accepts attribution-free sources (CC0, Public Domain, Pexels Free License).

## Admin workflow

1. **Settings → AI Agent Settings** - pick the LLM provider (Command Code is the default; OpenCode Go is optional) and paste your own API key. Saved keys are encrypted at rest; the agent reads these settings on its next run. See [Choosing an LLM provider](#choosing-an-llm-provider-in-admin).
2. **Content → Blog Posts** - with auto-publish on (default) the new post is live after the run and revalidated through the normal hook; with `AGENT_AUTO_PUBLISH=false` it appears as a `Draft`. Either way it has an **AI generated** checkbox in the sidebar, plus an **Agent research sources** array (title, URL, publisher). These sources are visible/editable to admin & editor roles only and are **not exposed by the public API**.
3. Editor reviews facts/sources, edits text, swaps images or blocks, checks SEO fields, then saves/publishes (or unpublishes to take a post offline). Drafts only go live after **Publish changes**; published posts update through the normal hook.
4. **Content → Agent Runs** - read-only log of each run (`success` / `failed` / `skipped`), its topic, model, linked post, summary/warnings and error message. Useful for debugging failures.
5. Drafts are hidden from anonymous reads: `BlogPosts`/`Pages` read access limits anonymous users to `_status = published`.

---

## Choosing an LLM provider in Admin

Open **Settings → AI Agent Settings** in the Payload admin (admin and editor roles):

| Field | What it does |
|---|---|
| **LLM provider** | `Command Code (GOAT / Pro / Max)` (default) or `OpenCode Go plan`. Adding more presets later is a one-row change in `src/agent/providers.ts`. |
| **API key** | Password-style input. Saved keys are encrypted with AES-256-GCM using a key derived from `PAYLOAD_SECRET` and are never shown in plaintext again. Leave it untouched to keep the saved key; type a new key to replace it. |
| **Model** | Optional override. Leave blank for the provider default. |
| **Remove saved API key on save** | Deletes the encrypted key and reverts to the `AGENT_LLM_*` environment variables. |

Provider presets:

| Provider | Base URL (OpenAI Chat Completions) | Default model | Auth / session headers |
|---|---|---|---|
| **Command Code (GOAT / Pro / Max)** (default) | `https://api.commandcode.ai/provider/v1` | `deepseek/deepseek-v4.1-flash` | `Authorization: Bearer <key>` + `CommandCode-Session-Id` (required for GOAT/Pro/Max API calls) |
| **OpenCode Go plan** | `https://opencode.ai/inference/go/openai/v1` | `deepseek-v4.1-flash` | `Authorization: Bearer <key>` + `x-opencode-session` (new UUID per LLM call) + custom `User-Agent` |

- Keys: Command Code is the default provider; keys live in [Command Code Studio → API keys](https://commandcode.ai/settings/keys). Command Code requires a **GOAT, Pro, Max or Team** plan for Provider API access (the `$1` Go plan is CLI-only). An OpenCode API key can be created in the [OpenCode Console](https://opencode.ai/console) if you prefer that provider.
- **Fallback order:** if the global has a saved API key, admin settings win. Otherwise the agent uses `AGENT_LLM_API_KEY` / `AGENT_LLM_BASE_URL` / `AGENT_LLM_MODEL` exactly as before. The CLI (`npm run agent:daily`) and HTTP endpoint both resolve the same admin settings.
- **Security:** the global is readable/editable only by admin and editor sessions (`isAdminOrEditor`). The encrypted blob is never decrypted client-side. Changing `PAYLOAD_SECRET` invalidates previously saved keys - the agent returns a config error asking you to re-enter the key in Settings → AI Agent Settings.

---

## Configuration (environment variables)

Add to `.env` (see `.env.example` for the full template):

```bash
# Required: secret for calling the HTTP trigger (and the GitHub Actions secret of the same name)
AGENT_CRON_SECRET=generate-a-long-random-string

# Optional fallback LLM config when no key is saved in Admin → Settings → AI Agent Settings
AGENT_LLM_API_KEY=sk-...
AGENT_LLM_BASE_URL=https://api.openai.com/v1      # optional external OpenAI-compatible provider (OpenRouter, DeepSeek, Groq, …)
AGENT_LLM_MODEL=gpt-4o-mini

# Optional web search API (if empty -> Google News RSS + Google Trends RSS are used)
TAVILY_API_KEY=
BRAVE_SEARCH_API_KEY=

# Images (internet-first, free & keyless: Openverse, then Wikimedia Commons, then local library)
AGENT_IMAGE_PROVIDER=internet
AGENT_IMAGE_LICENSES=cc0,pdm                       # attribution-free free license codes

# Auto-publish (default true = publish immediately; false = save drafts for admin review)
AGENT_AUTO_PUBLISH=true

# Self-healing in-app scheduler (production app server only, enabled by default).
# Checks the latest due 06:00/18:00 IST slot every 10 minutes, catches up missed slots and
# retries failures with backoff. Set false only if using an external scheduler.
AGENT_SCHEDULER_ENABLED=true
AGENT_SCHEDULER_INTERVAL_MINUTES=10

# Optional overrides
AGENT_TIMEZONE=Asia/Kolkata                        # day/slot boundary for the one-post-per-slot check
AGENT_AUTHOR_SLUG=gracewood-design-team            # author record used for posts
AGENT_RESEARCH_QUERIES=CNC job work Nagercoil,CNC panel cutting Nagercoil,edge banding side boring Nagercoil
AGENT_RSS_FEEDS=https://example.com/feed.xml
```

- **LLM:** defaults to the Command Code preset (OpenCode Go is also available) from the admin settings, with an environment fallback for an external OpenAI-compatible `/chat/completions` provider; `response_format` is retried automatically without it if a provider rejects JSON mode. For OpenRouter you can add optional `AGENT_LLM_SITE_URL` / `AGENT_LLM_APP_NAME` headers.
- **Images (unique forever):** free and keyless internet search — Openverse first (default licenses `cc0,pdm`), then Wikimedia Commons (CC0 / Public Domain only), then TinyFish stock-photo search, then the real Gracewood CNC/workshop photo library (`public/cnc/real-photos`). Every stored Media image has a SHA-256 `contentHash`; before creating a post the agent loads all existing Media source URLs + hashes and excludes them from every search, rejecting any duplicate candidate bytes or source URL. The hero and inline image are unique within the post as well as across all posts, so the same image is never repeated. Credit/license/source metadata is stored on the Media record in admin only; public posts do not display credit captions.
- **Pi.dev note:** Pi (`pi.dev`) is an open-source *coding-agent harness* (CLI/SDK), not a hosted search/writing API - it still needs a model provider and web-search extension. This pipeline implements the same research → write → publish workflow directly inside the app, so it can run unattended on your VPS/cron without a terminal agent. If you specifically want Pi later, it can be run from the `tools` container or as a separate worker calling the same Payload API.

---

## Running it

### Local dry run (no keys, no network)

```bash
# Uses deterministic mock research + mock article; skips image download
npm run agent:daily -- --mock
```

Creates a sample post and a mock Agent Run record. It auto-publishes unless `AGENT_AUTO_PUBLISH=false`; delete it from admin when done.

### Manual real run (local / VPS tools container)

```bash
npm run agent:daily                # creates one post for the current slot (auto-published unless AGENT_AUTO_PUBLISH=false; skips if the slot already ran)
npm run agent:daily -- --force     # create another post even if this slot already ran
```

On the VPS, the `tools` container has the full builder environment and env file:

```bash
cd /opt/gracewood
docker compose --profile tools run --rm tools npm run agent:daily
```

### Trigger from the admin UI (manual)

Open any **Content → Blog Posts** document in `/admin` and click **Generate blog post now** in the top document controls (visible to admin and editor roles). The button asks for confirmation, shows a running notice while the pipeline writes and publishes a new post (2–5 minutes), then displays links to edit the new post in admin or view it live.

- Calls `POST /api/agent/manual` with the normal admin session (cookie/JWT) — no cron secret in the browser.
- Always forces a fresh post for the current slot, even if today's scheduled post already ran; the same Postgres slot lock still prevents overlapping runs.
- The page also uses the normal `AGENT_AUTO_PUBLISH` setting (`true` publishes; `false` saves a draft).
- The endpoint returns `401` without an admin session, `403` for non admin/editor roles, `409` if a run is already in progress, `503` on missing LLM configuration, and `201` on a created post.

### HTTP trigger

`POST /api/agent/daily` - requires `Authorization: Bearer <AGENT_CRON_SECRET>` (or `x-agent-secret`):

```bash
curl -fsS -X POST \
  -H "Authorization: Bearer $AGENT_CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{}' \
  https://gracewoodindustry.in/api/agent/daily
```

Responses:
- `201` `{ status: "created", postId, title, slug, adminUrl, publicUrl, topic, sources, images, published, slot }` - `published` is `true` for a live post or `false` when saved as a draft (`AGENT_AUTO_PUBLISH=false`); `slot` identifies the 06:00 / 18:00 IST slot
- `200` `{ status: "skipped", reason: "already-created-this-slot", slot, postId, title }` - one post per slot occurrence (persisted `agentSlotKey`, e.g. `2026-12-23:morning`) in `AGENT_TIMEZONE`
- `201`/`200` also works with `?force=1` / body `{"force": true}` and optional `?slot=morning|evening` / body `{"slot": "evening"}` (an explicit slot resolves to the most recent due occurrence at or before now, so delayed/cross-midnight runs stay on their intended slot)
- `401` bad/missing secret · `409` another run is in progress (same process or cross-process Postgres slot lock) · `503` missing secret or LLM key config · `500` pipeline failure (details in Agent Runs + server logs)

### Schedule (twice daily, self-healing)

**Primary: in-app scheduler (`src/instrumentation.ts` → `src/agent/scheduler.ts`).** Every production app instance checks every 10 minutes for today's due slot occurrences (06:00 / 18:00 IST), oldest first. If one has no AI post/completed run yet, it runs the pipeline with that explicit slot (one run per tick, so a missed morning is caught up even after 18:00 and the evening follows on the next tick). It catches up on boot after downtime, retries failures with exponential backoff (15 min → 30 min → 60 min → max 2 h), and skips ticks while a slot is gated/draining during blue/green deploys. Duplicate prevention is cross-process: Postgres advisory lock per slot (`src/agent/lock.ts`) plus the persisted `agentSlotKey` on Blog Posts + `slotKey` on Agent Runs; pipeline runs/skips/failures are logged in Agent Runs with their `slotKey` (scheduler no-op ticks and lock-busy responses are not logged). An admin deleting an AI post does not cause a replacement because the slot's successful run remains fulfilled; unpublish/edit is also safe. Set `AGENT_SCHEDULER_ENABLED=false` to disable it.

**Backup: GitHub Actions (`.github/workflows/daily-blog.yml`).** Runs at **00:47 UTC (06:17 IST)** and **12:47 UTC (18:17 IST)** — 17 minutes after the in-app scheduler as a safety net, with retries and HTTP 409 treated as success. GitHub scheduled workflows are best-effort (can be delayed or dropped under load), which is why they are no longer the primary trigger. Add repository secrets:
- `AGENT_CRON_SECRET` (required) - same value as in the app `.env`
- `AGENT_SITE_URL` (optional) - defaults to `https://gracewoodindustry.in`

The workflow is independent of the deploy pipeline; it just calls the endpoint with `curl`.

**VPS cron alternative** (only if you disable the in-app scheduler):

```bash
# Twice daily at 06:00 and 18:00 IST on the VPS
30 0,12 * * * docker compose -f /opt/gracewood/docker-compose.yml --profile tools run --rm tools npm run agent:daily >> /opt/gracewood/agent.log 2>&1
```

---

## Testing

- `tests/unit/agent.test.ts` - URL safety, HTML/RSS parsing, LLM client/retries, schema validation, Lexical builder, Openverse licensing/filtering, timezones, due-slot resolution, same-day catch-up list and delayed explicit slot occurrences
- `tests/unit/agent-scheduler.test.ts` - scheduler tick/catch-up (including both same-day missed slots), deleted-post tombstone, backoff/lock-skip behavior, cross-midnight occurrence keys, Postgres advisory slot lock acquire/busy/release
- `tests/unit/agent-settings.test.ts` - API key AES-256-GCM encryption/decryption, provider registry presets, admin-vs-env resolution precedence, provider session/auth headers
- `tests/unit/agent-pipeline.test.ts` - orchestration with fake services: post fields, blocks, image credits, auto-publish/draft, slot-key dedupe, skip/force/slug collisions, slot-lock busy skip, failure logging, mock mode
- `tests/int/agent-settings.int.spec.ts` - real Payload global: key encrypted at rest, untouched save preserves blob, remove-key checkbox clears it, store resolves admin settings, anonymous access denied
- `tests/int/agent-daily.int.spec.ts` - real Postgres/Payload: post + media + audit log creation, auto-publish and draft mode, same-slot skip before services are touched
- `tests/int/agent-api.int.spec.ts` - endpoint auth: missing secret → 503, wrong secret → 401, valid secret + missing LLM key → config 503 and failed run logged
- `tests/e2e/agent-draft.e2e.spec.ts` - editor/admin provenance in admin, public blog rendering of article/blocks (no public credit captions), Agent Runs list

## Changing the agent

- **Blocks the agent can write:** add to `DraftBlock` in `src/agent/types.ts`, the Zod union in `src/agent/schema.ts`, the switch in `src/agent/lexical.ts`, and document it in the `blocks` JSON shape in `src/agent/prompts.ts`.
- **Editorial tone / prompt:** `src/agent/prompts.ts` (`AGENT_SYSTEM_PROMPT`, plan + article prompts) - keeps the Nagercoil / Kanyakumari trade-partner angle and local SEO intent.
- **Research sources:** `src/agent/research.ts` Nagercoil / Kanyakumari default queries / RSS feeds.
- **Images:** `src/agent/images.ts` (free internet-first Openverse + Wikimedia Commons, Gracewood photo library fallback; swap provider behind the `ImageService` interface).
- **Scheduling/catch-up:** `src/instrumentation.ts` starts `src/agent/scheduler.ts` in production; `src/agent/time.ts` resolves due slot occurrences; `src/agent/lock.ts` holds the cross-process Postgres slot lock; `agentSlotKey` on Blog Posts + `slotKey` on Agent Runs are persisted by migration `20261223_030000_add_agent_slot_keys`.
- **Storage fields:** `src/agent/store.ts` + `src/collections/BlogPosts.ts` / `AgentRuns.ts` / `Media.ts`.
- **New LLM providers:** add a preset to `src/agent/providers.ts` (base URL, default model, optional session header); the admin dropdown, resolver and encrypted key settings update automatically.

## Trilingual content (English / Tamil / Hindi)

Public URLs are served in English (unprefixed), Tamil (`/ta`) and Hindi (`/hi`). The client-side `AutoTranslate` component translates every visible string/label/attribute, using the bundled dictionaries at `public/i18n/ta.json` and `public/i18n/hi.json` first, then persistent cached translations in the Payload `translations` collection, then the configured LLM via `POST /api/translate`.

- Rebuild the bundled dictionaries after adding or editing pages: start the local dev server and run `npm run i18n:build` (set `RECRAWL=1` to re-crawl pages; otherwise the cached crawl at `/tmp/gw-i18n-cache/strings.json` is reused).
- New AI-published posts are automatically pre-warmed into Tamil and Hindi in the background by `/api/agent/daily` so `/ta/blog/...` and `/hi/blog/...` render immediately.
- Credits, licences and provenance remain admin-only; translated posts never show photo credits.
