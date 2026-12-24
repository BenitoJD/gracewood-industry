# Deployment & Operations Runbook: Gracewood Industry

Target: a single Ubuntu 24.04 LTS VPS running Docker Compose, with domain **gracewoodindustry.in** (`www` → apex redirect).

```
Internet → Caddy (:80/:443, automatic HTTPS, active health checks on /api/ready)
              ├─ app_blue  (10.88.0.10:3000)  ┐  blue/green slots, identical image,
              └─ app_green (10.88.0.11:3000)  ┘  one live, one idle/standby
                    ├─ postgres (internal network only, Postgres 18.7)
                    └─ minio    (S3-compatible media storage, internal, console on 127.0.0.1:9001)
Named volumes: pgdata · minio_data · private_files · opt_images · caddy_data · caddy_config (gates: host files in ./data/gates/<slot>)
CI/CD: GitHub Actions → checks + Vitest/Playwright → build & push image to GHCR → zero-downtime deploy over SSH
Backups: daily cron on the server → ./backups/daily (Postgres dump + MinIO/private archive), weekly copies in ./backups/weekly
```

Repo deployment files: `Dockerfile`, `docker-compose.yml`, `Caddyfile`, `deploy/Caddyfile.test`, `.dockerignore`, `deploy/deploy.sh`, `deploy/backup.sh`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `.github/workflows/daily-blog.yml`.

---

## 0. Prerequisites

- VPS with **Ubuntu 24.04 LTS** (this deployment: `203.57.85.247`, 1 vCPU / 2 GB RAM / 30 GB NVMe, India)
- Domain DNS pointing at the VPS: `A gracewoodindustry.in → 203.57.85.247` and `A www.gracewoodindustry.in → 203.57.85.247` (DNS-only / grey cloud; Caddy issues Let's Encrypt certificates automatically)
- GitHub repo `BenitoJD/gracewood-industry` (public; GHCR package must be **public** or the VPS must be logged in to `ghcr.io`)
- Optional: Resend account (lead emails), Cloudflare Turnstile keys, Cloudflare proxy/CDN

---

## 1. First-time server setup (as root over SSH)

```bash
# 1. System update
apt update && apt upgrade -y
apt install -y git curl ufw fail2ban unattended-upgrades ca-certificates

# 2. Non-root deploy user
adduser --disabled-password --gecos "" deploy
mkdir -p /home/deploy/.ssh && cp ~/.ssh/authorized_keys /home/deploy/.ssh/ && chown -R deploy:deploy /home/deploy/.ssh && chmod 700 /home/deploy/.ssh && chmod 600 /home/deploy/.ssh/authorized_keys

# 3. SSH hardening (verify `ssh deploy@SERVER_IP` first)
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
systemctl reload ssh

# 4. Firewall (SSH + HTTP/HTTPS)
ufw default deny incoming && ufw default allow outgoing
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp && ufw allow 443/udp
ufw --force enable

# 5. Brute-force protection + automatic security updates + 2 GB swap
systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# 6. Docker Engine + Compose plugin (official repo)
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
apt update && apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin cron
usermod -aG docker deploy
```

---

## 2. Deploy the application

```bash
# as deploy
sudo mkdir -p /opt/gracewood && sudo chown deploy:deploy /opt/gracewood
git clone https://github.com/BenitoJD/gracewood-industry.git /opt/gracewood
cd /opt/gracewood
cp .env.example .env
nano .env
```

Required values in `.env` on the VPS:

```env
# --- Database (hostname "postgres" on the compose network) ---
DATABASE_URL=postgres://gracewood:<POSTGRES_PASSWORD>@postgres:5432/gracewood
POSTGRES_DB=gracewood
POSTGRES_USER=gracewood
POSTGRES_PASSWORD=<strong password>
PAYLOAD_SECRET=<openssl rand -hex 32>
NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in
SEED_ADMIN_PASSWORD=<temporary admin password: change after first login>

# --- MinIO object storage (images + videos) ---
MINIO_ROOT_USER=gracewoodadmin
MINIO_ROOT_PASSWORD=<strong password, openssl rand -hex 24>
S3_BUCKET=gracewood-media
S3_ENDPOINT=http://minio:9000
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=gracewoodapp
S3_SECRET_ACCESS_KEY=<strong secret, openssl rand -hex 24>
S3_PUBLIC_URL=            # leave empty: media is streamed through the app at /media/<key>

# --- Optional ---
RESEND_API_KEY=
LEADS_FROM_EMAIL=Gracewood Industry <leads@gracewoodindustry.in>
HR_NOTIFY_EMAIL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
R2_BACKUP_REMOTE=
```

> `NEXT_PUBLIC_*` values are baked into the bundle at **build time** (GitHub Actions repository variables + build args). Rebuild the image after changing them: set them as repo variables (`NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in`, optionally `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) and let CI build/deploy.

### 2.1 DNS & HTTPS

- Point `A` records for `gracewoodindustry.in` and `www.gracewoodindustry.in` at `203.57.85.247` (DNS-only; Caddy issues Let's Encrypt certificates automatically and `www` redirects to the apex). Until DNS propagates, Caddy retries ACME and the site is reachable only through the verification proxy (§2.5).
- If you later enable **Cloudflare proxy (orange cloud)**, switch Caddy to a Cloudflare Origin Certificate under SSL/TLS → Origin Server (Full (strict) mode).
- To verify the app before public DNS is live, use the local verification proxy: `curl -fsS http://127.0.0.1:8080/api/health` on the VPS (or `ssh -L 8080:127.0.0.1:8080 deploy@203.57.85.247`).

### 2.2 Create the MinIO bucket user (once, after first start)

`deploy/deploy.sh` creates the private bucket idempotently on every deploy. Create the least-privilege app credential once (uses the running MinIO image's bundled `mc`, reading credentials from `.env`):

```bash
cd /opt/gracewood
docker compose up -d --wait minio
docker run --rm --network gracewood_internal --env-file .env \
  --entrypoint sh bitnamilegacy/minio:2025.7.23-debian-12-r5 -c '
    mc alias set local http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
    mc mb --ignore-existing "local/$S3_BUCKET" >/dev/null
    mc admin user info local "$S3_ACCESS_KEY_ID" >/dev/null 2>&1 || mc admin user add local "$S3_ACCESS_KEY_ID" "$S3_SECRET_ACCESS_KEY"
    mc admin policy attach local readwrite --user "$S3_ACCESS_KEY_ID"
  '
```

MinIO Console (loopback only): `ssh -L 9001:127.0.0.1:9001 deploy@203.57.85.247` → http://localhost:9001 (log in with `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`).

### 2.3 GitHub Actions setup (zero-downtime pipeline)

CI (`.github/workflows/ci.yml`) runs on every push/PR: typecheck + lint + build → Vitest (unit + integration against Postgres) + Playwright E2E → on `main`, build & push the Docker image to `ghcr.io/benitojd/gracewood-industry` tagged `latest` and `sha-<7-char>`.

Deploy (`.github/workflows/deploy.yml`) triggers automatically after CI succeeds on `main`, or manually via **Actions → Deploy production → Run workflow** with an `image_tag` (use a `sha-…` tag to roll back). It SSHes to the VPS, syncs `/opt/gracewood` to `origin/main`, and runs `./deploy/deploy.sh <tag>`.

Repository configuration (already set for this repo):

| Secret / variable | Value |
|---|---|
| Secret `VPS_HOST` | `203.57.85.247` |
| Secret `VPS_USER` | `deploy` |
| Secret `VPS_SSH_KEY` | private SSH key whose public key is in `/home/deploy/.ssh/authorized_keys` |
| Variable `NEXT_PUBLIC_SITE_URL` | `https://gracewoodindustry.in` |
| Variable `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | optional |

The GHCR package must be **public** for the VPS to pull without credentials (repo is public; image contains no secrets: all runtime secrets come from `.env`).

### 2.4 First launch

```bash
cd /opt/gracewood
chmod +x deploy/*.sh
docker compose --profile test up -d caddy_test   # optional local verification proxy on 127.0.0.1:8080
./deploy/deploy.sh latest
docker compose ps
curl -fsS http://127.0.0.1:8080/api/health      # or https://gracewoodindustry.in/api/health after DNS
```

Database migrations run automatically on boot in production (`prodMigrations` in `src/payload.config.ts`). No manual step is needed on a fresh database or when new migrations are committed. The deploy script starts the new slot, waits for `/api/health` (DB + Payload), smoke-tests `/`, `/offers`, `/products`, `/admin/login`, then promotes it.

### 2.5 Seeding / updating demo content (optional)

```bash
# reads .env (DATABASE_URL -> postgres service); runs committed migrations only (NODE_ENV=production)
docker compose --profile tools run --rm tools npm run seed
docker compose --profile tools run --rm tools npm run seed:home  # apply the editable homepage layout

# After regenerating artwork for existing records, rollout a fresh deploy so the Next.js image cache is cleared:
./deploy/deploy.sh latest
```

> The `tools` image is built locally from the checkout and runs on the `internal` compose network (it never pushes schema). Seed media uploads go to MinIO via the same `S3_*` storage config as production.

Log in at `https://gracewoodindustry.in/admin` and **change the admin password immediately** (Users → your account).

---

## 3. How zero-downtime deploys work

- **Two slots**: `app_blue` (10.88.0.10) and `app_green` (10.88.0.11) are identical services with fixed IPs on the `edge` Docker network, so Caddy's static upstreams never depend on slot DNS: a VPS reboot or Caddy restart works even with one slot stopped.
- **Active health checks**: Caddy load-balances across both slots and only routes to slots whose `GET /api/ready` returns **200**.
  - `/api/health`: app + Postgres liveness; used by Docker healthcheck, deploy smoke test and uptime monitors (stays `200` while a slot drains, so monitors never see a deploy blip).
  - `/api/ready`: Caddy readiness: `503` while draining (`/tmp/draining`), `503` while a new slot is **gated** (`/app/gate/draining`, host file `./data/gates/<slot>/draining`), `503` when Postgres is unavailable; otherwise `200`.
- **Rollout sequence** (`deploy/deploy.sh`):
  1. Pull the new image; ensure Postgres + MinIO are running (untouched unless their compose config changed) and the media bucket exists.
  2. Create the promotion gate file for the idle slot; start/recreate the idle slot with the new image while the live slot serves all traffic.
  3. Wait for Docker healthcheck `/api/health`; run a full SSR smoke test directly against the new container (`/`, `/offers`, `/products`, `/admin/login`).
  4. On failure: stop the new slot, leave the live slot serving, exit non-zero (state unchanged; gate remains for the next attempt).
  5. On success: remove the promotion gate, start/reload Caddy gracefully, record the active slot + tags in `.deploy-state`.
  6. Drain the old slot (`touch /tmp/draining` → `/api/ready` 503), wait 6 s for Caddy's active health check to remove it from rotation, then stop it.
- **Rollback**: run the **Deploy production** workflow with the previous `sha-…` image tag, or on the VPS `./deploy/deploy.sh sha-<previous>`. Because rollouts always target the idle slot, rollback is also zero-downtime. Images from the last 7 days are kept locally; GHCR keeps the `sha-*` tags.
- `caddy_test` (profile `test`, bound to `127.0.0.1:8080`) mirrors the production load-balancing config for zero-downtime verification without public DNS.

---

## 4. Backups & restore

`deploy/backup.sh` (run nightly by cron as `deploy`) creates under `/opt/gracewood/backups/`:

- `daily/gracewood-<UTC timestamp>.dump`: `pg_dump -Fc` (custom format; verified immediately with `pg_restore --list`)
- `daily/media-<UTC timestamp>.tar.gz`: `minio_data` + `private_files` Docker volumes (all uploaded images/videos/CVs; verified with `gzip -t`)
- `weekly/gracewood-<timestamp>.dump`: Sunday copy
- Retention: 14 daily DB dumps, 8 weekly DB dumps, 7 daily media archives.
- Failed backups exit non-zero and are logged to `/opt/gracewood/backups/backup.log`.

```bash
# Install daily cron at 02:15 UTC (07:45 IST) as deploy
(crontab -l 2>/dev/null | grep -v 'deploy/backup.sh'; echo "15 2 * * * cd /opt/gracewood && ./deploy/backup.sh >> /opt/gracewood/backups/backup.log 2>&1") | crontab -

# Run a backup now
cd /opt/gracewood && ./deploy/backup.sh

# RESTORE database (stop slots first; restore into a fresh DB)
docker compose stop app_blue app_green
docker compose exec -T postgres psql -U gracewood -d postgres -c "DROP DATABASE gracewood WITH (FORCE); CREATE DATABASE gracewood OWNER gracewood;"
docker compose exec -T postgres pg_restore -U gracewood -d gracewood --no-owner < backups/daily/gracewood-<timestamp>.dump

# RESTORE MinIO + private files into the volumes
docker run --rm -v gracewood_minio_data:/minio -v gracewood_private_files:/private -v "$(pwd)/backups/daily:/backup:ro" alpine:3.20 \
  sh -c "tar -xzf /backup/media-<timestamp>.tar.gz -C /"

# Restart the live slot (check .deploy-state for ACTIVE_SLOT) or run a fresh deploy
docker compose start app_blue caddy   # if ACTIVE_SLOT=blue
```

Test a restore into a throwaway database once before launch, then monthly:

```bash
docker compose exec -T postgres createdb -U gracewood gracewood_restore_test
docker compose exec -T postgres pg_restore -U gracewood -d gracewood_restore_test --no-owner < backups/daily/gracewood-<timestamp>.dump
docker compose exec -T postgres psql -U gracewood -d gracewood_restore_test -Atc "select count(*) from packages;"
docker compose exec -T postgres dropdb -U gracewood gracewood_restore_test
```

---

## 4b. Daily content agent

The optional Nagercoil-focused blog agent (`src/agent/`, full guide: [CONTENT-AGENT.md](CONTENT-AGENT.md)) generates and **auto-publishes** a post by default in **Content → Blog Posts** (marked `AI generated`, with staff-only research sources) and logs every run in **Content → Agent Runs**. Set `AGENT_AUTO_PUBLISH=false` to save unpublished drafts for admin review instead. It runs twice daily: 06:00 and 18:00 IST.

1. Add to `/opt/gracewood/.env` (see `.env.example`):
   - `AGENT_CRON_SECRET=<long random string>` - also add the same value as a GitHub repository secret named `AGENT_CRON_SECRET`
   - Preferred: after deploy, open **Settings → AI Agent Settings** in admin, pick **Command Code (GOAT / Pro / Max)** (the default) or **OpenCode Go**, and paste your own API key (encrypted at rest with `PAYLOAD_SECRET`, so changing that secret invalidates saved keys)
   - Fallback only when no admin key is saved: `AGENT_LLM_API_KEY`, `AGENT_LLM_BASE_URL`, `AGENT_LLM_MODEL` - external OpenAI-compatible LLM provider (API key required)
   - optional `TAVILY_API_KEY` or `BRAVE_SEARCH_API_KEY` (web search API; without one the agent uses Google News + Google Trends RSS)
   - optional `AGENT_IMAGE_PROVIDER=internet` (default; free and keyless — Openverse, then Wikimedia Commons, then Gracewood photo library fallback), `AGENT_IMAGE_LICENSES=cc0,pdm` — no image API keys required; public posts show no credit captions. Optional free `TINYFISH_API_KEY` (Hobby plan, agent.tinyfish.ai/api-keys — or save it in Admin → Settings → AI Agent Settings) adds TinyFish TinySearch research + Pexels/Pixabay/Unsplash image search.
   - `AGENT_AUTO_PUBLISH=true` (default: publish immediately; set `false` to save drafts for review)
   - optional `AGENT_SCHEDULER_ENABLED=true` (default; set `false`/`0`/`off` to disable the in-app scheduler) and `AGENT_SCHEDULER_INTERVAL_MINUTES=10` (default)
2. Rebuild/redeploy the image so the new `Blog Posts` / `Media` fields, `agent-runs` collection, `agent-settings` global and migrations `20261220_220000_add_content_agent`, `20261221_060000_add_agent_settings`, `20261223_010000_add_tinyfish_agent_key`, `20261223_030000_add_agent_slot_keys` and `20261223_040000_remove_custom_llm_endpoint` are live (migrations run automatically at boot).
3. **Primary schedule:** the production app starts a self-healing in-app scheduler on boot (`src/instrumentation.ts` → `src/agent/scheduler.ts`). It checks every 10 minutes for today's due 06:00 / 18:00 IST slots, catches up missed due slots oldest-first (one run per tick), and retries failures with exponential backoff. Runs are deduplicated across processes by a Postgres advisory slot lock + persisted `agentSlotKey`; logs appear as `[agent:scheduler] ...` in the active app slot and in **Content → Agent Runs** (with `slotKey`).
4. **Backup trigger:** GitHub Actions workflow **Daily blog agent** calls `POST https://gracewoodindustry.in/api/agent/daily` at 00:47 UTC (06:17 IST) and 12:47 UTC (18:17 IST) — 17 minutes after the in-app scheduler — with retries; HTTP 409 (already running) is treated as success. GitHub schedules are best-effort, so treat this only as a safety net. Add repository secret `AGENT_CRON_SECRET`; optionally `AGENT_SITE_URL` if not using `https://gracewoodindustry.in`.
5. Manual trigger: **Actions → Daily blog agent → Run workflow** (tick `force` to create another post if the current slot already ran), or from the VPS:

   ```bash
   cd /opt/gracewood
   docker compose --profile tools run --rm tools npm run agent:daily
   # or: curl -fsS -X POST -H "Authorization: Bearer $AGENT_CRON_SECRET" https://gracewoodindustry.in/api/agent/daily
   ```
6. Verify: after a run, **Content → Blog Posts** shows the new post (live by default, or a `Draft` when `AGENT_AUTO_PUBLISH=false`) and **Content → Agent Runs** shows a `success` row with the expected `slotKey`. Review sources/images/SEO and edit or unpublish if needed. A repeat run for the same slot occurrence skips with reason `already-created-this-slot`; failed runs log their error in Agent Runs and are retried automatically by the scheduler. Check the scheduler is alive with `docker compose logs --since 1h app_blue app_green | grep '\[agent:scheduler\]'` (use the active slot from `.deploy-state`).
7. Local dry run without keys/network: `npm run agent:daily -- --mock`.

---

## 5. Monitoring & go-live checklist

**Monitoring**
- External uptime: Better Stack Free / Uptime Kuma → `https://gracewoodindustry.in/api/health`
- Logs: `docker compose logs -f caddy app_blue app_green postgres minio` (use the active slot from `.deploy-state`)
- Daily agent: grep active app logs for `[agent:scheduler]`; check **Content → Agent Runs** for the latest `slotKey` (`YYYY-MM-DD:morning|evening`) and `status`. Today's missed due slots are caught up oldest-first automatically on the next tick/boot, and failures back off and retry.
- Deploy history: `cat /opt/gracewood/.deploy-state`; GitHub Actions run logs
- Google Search Console + Bing Webmaster → submit `https://gracewoodindustry.in/sitemap.xml`
- GA4 / GTM / Meta Pixel IDs → Admin → Site Settings → Analytics & marketing

**Go-live checklist**
- [ ] DNS `A` records for `gracewoodindustry.in` + `www` point to `203.57.85.247`; `https://gracewoodindustry.in` loads with a valid certificate; `www` redirects to apex
- [ ] `/api/health` returns 200 over HTTPS; `/api/ready` returns 200
- [ ] `/admin` login works; admin password changed; editor/sales accounts created
- [ ] Media upload in Admin → stored in MinIO bucket `gracewood-media` and served at `https://gracewoodindustry.in/media/<filename>` (check `curl -I`)
- [ ] Test lead: submit contact form → Admin → CRM → Leads shows it; team email + auto-reply sent (or logged if Resend not configured); activity timeline entry created
- [ ] Test application: careers apply → HR → Applications; CV downloadable only by admin/editor
- [ ] Turnstile keys set (if enabled) as GitHub variable + `.env`, image rebuilt, form passes
- [ ] Real content replaces seeded sample projects/testimonials/posts; real photos uploaded
- [ ] `NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in` used at build (canonicals, OG, sitemap)
- [ ] Sitemap submitted; `robots.txt` correct
- [ ] Resend domain verified (SPF/DKIM/DMARC), `LEADS_FROM_EMAIL` on your domain
- [ ] Backup cron installed; backup.sh succeeded; restore tested
- [ ] Daily content agent configured (`AGENT_CRON_SECRET` + LLM key in `.env`; GitHub secret `AGENT_CRON_SECRET`; auto-publish or `AGENT_AUTO_PUBLISH=false` preferred); in-app scheduler logs `[agent:scheduler] enabled` in the active slot; test run produced an AI post (live or draft per setting) with a `slotKey`; failed-run log visible in Agent Runs; a simulated missed due slot is caught up on the next tick/restart
- [ ] Zero-downtime redeploy verified (continuous requests during a deploy: zero failures)
- [ ] Old Firebase site (`grace-wood-industry-d2899.web.app`) links/redirects point to the new domain; Firestore leads exported
- [ ] Mobile Lighthouse ≥ 90 on Home, Offers, Estimate, Contact

---

## 6. Local development (no Docker needed)

Requirements: **Node 26** (`^26.13.1`), **PostgreSQL 16+** locally, npm.

```bash
npm install
cp .env.example .env            # DATABASE_URL=postgres://localhost:5432/gracewood_app, PAYLOAD_SECRET=<random>; leave S3_* empty for local /media storage
createdb gracewood_app
npm run dev                     # http://localhost:3000 · admin: http://localhost:3000/admin
npm run seed                    # optional: admin user + sample content + placeholder media
```

Default seeded admin (local only): `admin@gracewoodindustry.com` / `SEED_ADMIN_PASSWORD` (fallback `Gracewood@2026!`).

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack): schema auto-push to local Postgres |
| `npm run build` / `npm run start` | Production build & serve (build does **not** need a database) |
| `npm run seed` | Seed admin user, settings, packages, catalog, services, locations, projects, gallery, blog, jobs, pages |
| `npm run seed:home` | Apply the editable Home Page builder layout |
| `npm run generate:types` | Regenerate `src/payload-types.ts` after changing collections |
| `npm run generate:importmap` | Regenerate the Payload admin import map |
| `npm run migrate:create` | Create a new DB migration (run against a fresh/empty DB to diff) |
| `npm run lint` / `npx tsc --noEmit` | Lint & typecheck |
| `npm run test:int` / `npm run test:e2e` | Vitest integration / Playwright E2E |
| `./deploy/backup.sh` / `./deploy/deploy.sh <tag>` | Backup / zero-downtime deploy (on the server) |

**Adding a collection/field?** Edit in `src/collections` or `src/globals` → `npm run generate:types` → dev auto-pushes → before deploying, generate a migration against an empty throwaway DB:
```bash
createdb gracewood_migrate_tmp
DATABASE_URL=postgres://localhost:5432/gracewood_migrate_tmp NODE_ENV=production npx payload migrate:create <name>
dropdb gracewood_migrate_tmp
git add src/migrations && git commit
```

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| Caddy returns 503 / empty replies | Check `/opt/gracewood/.deploy-state` for the active slot and `docker compose ps`; `curl -i http://127.0.0.1:8080/api/health` and `/api/ready` via `caddy_test`; inspect `docker compose logs caddy app_<slot>` |
| New deploy fails | `deploy.sh` stops the failed slot and leaves the live slot serving; read the printed logs, fix, push again. State file is untouched on smoke failures |
| Both slots gated (after interrupted first deploy) | Remove gate markers: `rm -f data/gates/blue/draining data/gates/green/draining`, or re-run `./deploy/deploy.sh <tag>` |
| Media upload fails with `column media._objectkey does not exist` | New migration pending: deploy the latest image (migrations run on boot), or `docker compose --profile tools run --rm tools npx payload migrate` |
| Caddy certificate errors / no HTTPS | DNS still points elsewhere (parked/GoDaddy): set `A` records for apex + `www` to the VPS IP; check `docker compose logs caddy`; behind Cloudflare orange cloud, use a Cloudflare Origin Certificate |
| App restarts / unhealthy | `docker compose logs app_<slot>`: usually bad `DATABASE_URL` (must use host `postgres`), missing `PAYLOAD_SECRET`, or missing `MINIO_ROOT_*`; `/api/health` returns the error body |
| Media 404 / 502 | Check `docker compose ps minio`, bucket objects (`mc ls local/gracewood-media` inside the minio container) and `S3_*` values; `/media/<filename>` streams from MinIO server-side. Restore `minio_data` from a backup archive if needed |
| App boot hangs at "run migrations, data loss will occur? (y/N)" | Only happens if the DB schema was created by Payload's dev-mode push (e.g. NODE_ENV=development against the same DB). With real data: take a dump, answer N, reconcile manually. Fresh DB: recreate volumes (`docker compose down -v` wipes DB!), then deploy + seed |
| Wrong admin credentials / seeding fails on duplicate | Seed is idempotent; check `SEED_ADMIN_PASSWORD` in `.env` and logs |
| Emails not arriving | Without `RESEND_API_KEY` emails are logged only (`docker compose logs app_<slot>`); verify Resend domain + `LEADS_FROM_EMAIL`. Changing `NEXT_PUBLIC_TURNSTILE_SITE_KEY` requires a new CI image build |
| GHCR pull fails on deploy | Make the container package public (`gh api --method PATCH /user/packages/container/gracewood-industry -f visibility=public`) or `docker login ghcr.io` on the VPS with a PAT |
| `deploy.sh` can't write `.deploy-state` / logs | Run as the `deploy` user (owns `/opt/gracewood`); never use `git clean` on the server (`.env`, `.deploy-state`, `backups/` are untracked) |
