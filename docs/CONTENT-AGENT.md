# Daily Content Agent

An automated editorial pipeline that researches current home-interior trends on the web, writes a human-toned blog draft, sources licensed photos, and drops an **unpublished draft** into Payload's Blog Posts for a human editor to review, edit and publish.

Nothing is ever auto-published. Drafts created by the agent are marked **AI generated** with a staff-only **Agent research sources** list, and every run is logged in **Content → Agent Runs**.

---

## How it works

Code lives in `src/agent/`:

| Stage | Module | What it does |
|---|---|---|
| 1. Web research | `research.ts` | Queries Google News/Trends RSS (plus optional Tavily or Brave Search API if keys are configured), dedupes signals, fetches top article pages and extracts readable text (SSRF-guarded, timeouts, size limits) |
| 2. Topic planning | `prompts.ts`, `generate.ts`, `schema.ts` | LLM picks one timely angle for Indian homeowners, avoiding existing posts; validated with Zod (2 attempts) |
| 3. Article writing | `prompts.ts`, `generate.ts` | LLM writes a 950–1400 word, human-sounding article with SEO fields, quick answer, key takeaways and structured blocks (callout, list, quote, CTA banner). No fabricated stats/quotes; retried if schema or length fails |
| 4. Images | `images.ts` | Picks a relevant real workshop photo from the Gracewood photo library (`public/cnc/real-photos` + `manifest.json`) with alt/caption/credit/license/source URL; falls back to Openverse (CC0 / Public Domain Mark, no API key) or skips gracefully if no image is found |
| 5. Lexical content | `lexical.ts` | Converts structured blocks into Payload Lexical JSON using the shared content blocks from `src/blocks/` (Callout, Key takeaways, Image with caption, Pull quote, CTA banner) |
| 6. Draft + audit | `store.ts`, `pipeline.ts` | Creates a **draft** Blog Post (`aiGenerated: true`, `aiSources`, hero image, inline image, category, author), logs an `agent-runs` record, and enforces one draft per day by default |

The hero image credit is displayed on the public blog post; inline image captions include the photo credit; full license/source data stays on the Media record in admin.

## Admin review flow

1. **Settings → AI Agent Settings** - pick the LLM provider and paste your own API key (OpenCode Go or Command Code, plus a custom OpenAI-compatible endpoint). Saved keys are encrypted at rest; the agent reads these settings on its next run. See [Choosing an LLM provider](#choosing-an-llm-provider-in-admin).
2. **Content → Blog Posts** - the new draft has a `Draft` status and an **AI generated** checkbox in the sidebar, plus an **Agent research sources** array (title, URL, publisher). These sources are visible/editable to admin & editor roles only and are **not exposed by the public API**.
3. Editor verifies facts/sources, edits text, swaps images or blocks, checks SEO fields, then clicks **Publish changes** - the post goes live and revalidates through the normal hook.
4. **Content → Agent Runs** - read-only log of each run (`success` / `failed` / `skipped`), its topic, model, linked draft, summary/warnings and error message. Useful for debugging daily failures.
5. Drafts are hidden from anonymous reads: `BlogPosts`/`Pages` read access limits anonymous users to `_status = published`.

---

## Choosing an LLM provider in Admin

Open **Settings → AI Agent Settings** in the Payload admin (admin and editor roles):

| Field | What it does |
|---|---|
| **LLM provider** | `OpenCode Go plan`, `Command Code (GOAT / Pro / Max)` or `Other OpenAI-compatible endpoint`. Adding more presets later is a one-row change in `src/agent/providers.ts`. |
| **API key** | Password-style input. Saved keys are encrypted with AES-256-GCM using a key derived from `PAYLOAD_SECRET` and are never shown in plaintext again. Leave it untouched to keep the saved key; type a new key to replace it. |
| **OpenAI-compatible base URL** | Shown only for the custom provider (e.g. `https://api.openai.com/v1` or local Ollama `http://localhost:11434/v1`). |
| **Model** | Optional override. Leave blank for the provider default. |
| **Remove saved API key on save** | Deletes the encrypted key and reverts to the `AGENT_LLM_*` environment variables. |

Provider presets:

| Provider | Base URL (OpenAI Chat Completions) | Default model | Auth / session headers |
|---|---|---|---|
| **OpenCode Go plan** | `https://opencode.ai/inference/go/openai/v1` | `deepseek-v4.1-flash` | `Authorization: Bearer <key>` + `x-opencode-session` (new UUID per LLM call) + custom `User-Agent` |
| **Command Code (GOAT / Pro / Max)** | `https://api.commandcode.ai/provider/v1` | `deepseek/deepseek-v4.1-flash` | `Authorization: Bearer <key>` + `CommandCode-Session-Id` (required for GOAT/Pro/Max API calls) |
| **Other OpenAI-compatible** | Configured in admin | Falls back to `AGENT_LLM_MODEL` | `Authorization: Bearer <key>` when a key is set; local endpoints may omit the key |

- Keys: create an OpenCode API key in the [OpenCode Console](https://opencode.ai/console); Command Code keys live in [Command Code Studio → API keys](https://commandcode.ai/settings/keys). Command Code requires a **GOAT, Pro, Max or Team** plan for Provider API access (the `$1` Go plan is CLI-only).
- **Fallback order:** if the global has a saved API key (or a custom base URL for a custom endpoint), admin settings win. Otherwise the agent uses `AGENT_LLM_API_KEY` / `AGENT_LLM_BASE_URL` / `AGENT_LLM_MODEL` exactly as before. The CLI (`npm run agent:daily`) and HTTP endpoint both resolve the same admin settings.
- **Security:** the global is readable/editable only by admin and editor sessions (`isAdminOrEditor`). The encrypted blob is never decrypted client-side. Changing `PAYLOAD_SECRET` invalidates previously saved keys - the agent returns a config error asking you to re-enter the key in Settings → AI Agent Settings.

---

## Configuration (environment variables)

Add to `.env` (see `.env.example` for the full template):

```bash
# Required: secret for calling the HTTP trigger (and the GitHub Actions secret of the same name)
AGENT_CRON_SECRET=generate-a-long-random-string

# Optional fallback LLM config when no key is saved in Admin → Settings → AI Agent Settings
AGENT_LLM_API_KEY=sk-...
AGENT_LLM_BASE_URL=https://api.openai.com/v1      # OpenRouter, DeepSeek, Groq, Ollama, …
AGENT_LLM_MODEL=gpt-4o-mini

# Optional web search API (if empty -> Google News RSS + Google Trends RSS are used)
TAVILY_API_KEY=
BRAVE_SEARCH_API_KEY=

# Images: curated Gracewood real-photo library first, Openverse fallback (both need no key; provider=none skips images)
AGENT_IMAGE_PROVIDER=gracewood
AGENT_IMAGE_LICENSES=cc0,pdm                       # comma-separated Openverse fallback license codes

# Optional overrides
AGENT_TIMEZONE=Asia/Kolkata                        # day boundary for "one draft per day"
AGENT_AUTHOR_SLUG=gracewood-design-team            # author record used for drafts
AGENT_RESEARCH_QUERIES=home interior design trends India, modular kitchen design trends
AGENT_RSS_FEEDS=https://example.com/feed.xml
```

- **LLM:** works with OpenCode Go and Command Code presets from the admin settings, or any provider exposing an OpenAI-compatible `/chat/completions` endpoint via env/custom settings; `response_format` is retried automatically without it if a provider rejects JSON mode. For OpenRouter you can add optional `AGENT_LLM_SITE_URL` / `AGENT_LLM_APP_NAME` headers.
- **Images & licensing:** matches draft image queries to the real CNC/workshop photo library already used on the site (`public/cnc/real-photos`, credits and licenses in `manifest.json`), then falls back to Openverse with CC0 + Public Domain Mark defaults so commercial use needs no extra licence. Credit is stored/displayed on the Media record and post; inline captions include the photo credit.
- **Pi.dev note:** Pi (`pi.dev`) is an open-source *coding-agent harness* (CLI/SDK), not a hosted search/writing API - it still needs a model provider and web-search extension. This pipeline implements the same research → write → draft workflow directly inside the app, so it can run unattended on your VPS/cron without a terminal agent. If you specifically want Pi later, it can be run from the `tools` container or as a separate worker calling the same Payload draft API.

---

## Running it

### Local dry run (no keys, no network)

```bash
# Uses deterministic mock research + mock article; skips image download
npm run agent:daily -- --mock
```

Creates a sample draft in Blog Posts and a mock Agent Run record. Delete it from admin when done.

### Manual real run (local / VPS tools container)

```bash
npm run agent:daily                # creates one draft for today (skips if one exists)
npm run agent:daily -- --force     # create another draft even if one exists today
```

On the VPS, the `tools` container has the full builder environment and env file:

```bash
cd /opt/gracewood
docker compose --profile tools run --rm tools npm run agent:daily
```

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
- `201` `{ status: "created", postId, title, slug, adminUrl, publicUrl, topic, sources, images }`
- `200` `{ status: "skipped", reason: "already-created-today", postId, title }` - one draft per local day in `AGENT_TIMEZONE`
- `201`/`200` also works with `?force=1` or body `{"force": true}`
- `401` bad/missing secret · `409` another run is in progress · `503` missing secret or LLM key config · `500` pipeline failure (details in Agent Runs + server logs)

### Daily schedule

**GitHub Actions (included):** `.github/workflows/daily-blog.yml` runs every day at **00:30 UTC (06:00 IST)** and can be triggered manually. Add repository secrets:
- `AGENT_CRON_SECRET` (required) - same value as in the app `.env`
- `AGENT_SITE_URL` (optional) - defaults to `https://gracewoodindustry.in`

The workflow is independent of the deploy pipeline; it just calls the endpoint with `curl`.

**VPS cron alternative** (if you prefer not to use GitHub Actions):

```bash
# Daily at 06:00 IST on the VPS
30 0 * * * docker compose -f /opt/gracewood/docker-compose.yml --profile tools run --rm tools npm run agent:daily >> /opt/gracewood/agent.log 2>&1
```

---

## Testing

- `tests/unit/agent.test.ts` - URL safety, HTML/RSS parsing, LLM client/retries, schema validation, Lexical builder, Openverse licensing/filtering, timezones
- `tests/unit/agent-settings.test.ts` - API key AES-256-GCM encryption/decryption, provider registry presets, admin-vs-env resolution precedence, provider session/auth headers
- `tests/unit/agent-pipeline.test.ts` - orchestration with fake services: draft fields, blocks, image credits, skip/force/slug collisions, failure logging, mock mode
- `tests/int/agent-settings.int.spec.ts` - real Payload global: key encrypted at rest, untouched save preserves blob, remove-key checkbox clears it, store resolves admin settings, anonymous access denied
- `tests/int/agent-daily.int.spec.ts` - real Postgres/Payload: draft + media + audit log creation, draft hidden from public reads, admin publish makes it public, same-day skip before services are touched
- `tests/int/agent-api.int.spec.ts` - endpoint auth: missing secret → 503, wrong secret → 401, valid secret + missing LLM key → config 503 and failed run logged
- `tests/e2e/agent-draft.e2e.spec.ts` - editor logs in, reviews provenance in admin, publishes via UI, public blog renders article/blocks/hero credit, Agent Runs list renders

## Changing the agent

- **Blocks the agent can write:** add to `DraftBlock` in `src/agent/types.ts`, the Zod union in `src/agent/schema.ts`, the switch in `src/agent/lexical.ts`, and document it in the `blocks` JSON shape in `src/agent/prompts.ts`.
- **Editorial tone / prompt:** `src/agent/prompts.ts` (`AGENT_SYSTEM_PROMPT`, plan + article prompts).
- **Research sources:** `src/agent/research.ts` default queries / RSS feeds.
- **Images:** `src/agent/images.ts` (Openverse; swap provider behind the `ImageService` interface).
- **Storage fields:** `src/agent/store.ts` + `src/collections/BlogPosts.ts` / `AgentRuns.ts` / `Media.ts`.
- **New LLM providers:** add a preset to `src/agent/providers.ts` (base URL, default model, optional session header); the admin dropdown, resolver and encrypted key settings update automatically.
