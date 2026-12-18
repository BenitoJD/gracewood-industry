# Deployment & Operations Runbook — Gracewood Industry

Target: a single Ubuntu 24.04 LTS VPS (6 vCPU / 12 GB RAM / 150 GB NVMe / 8 TB / 1 dedicated IP) running Docker Compose, with domain **gracewoodindustry.in** (`www` → apex redirect).

```
Internet → Caddy (:80/:443, automatic HTTPS)
              → app :3000  (Next.js standalone + Payload CMS, Node 26)
              → postgres   (internal network + loopback 127.0.0.1:5432, Postgres 18.7)
Named volumes: pgdata · media (/app/media) · private_files (/app/private-files) · caddy_data
Optional: Cloudflare R2 for media (S3 env vars) and rclone backups
```

Repo deployment files: `Dockerfile`, `docker-compose.yml`, `Caddyfile`, `.dockerignore`, `deploy/backup.sh`, `deploy/deploy.sh`.

---

## 0. Prerequisites

- VPS with **Ubuntu 24.04 LTS**, region India (Mumbai/Bangalore) or Singapore
- Domain DNS pointing at the VPS (e.g. `A gracewoodindustry.in → SERVER_IP`, `A www → SERVER_IP`)
- GitHub repo access (`BenitoJD/gracewood-industry`)
- Optional: Resend account (lead emails), Cloudflare R2 (offsite media + backups), Turnstile keys, Cloudflare proxy/CDN

---

## 1. First-time server setup (as root over SSH)

```bash
# 1. System update
apt update && apt upgrade -y
apt install -y git curl ufw fail2ban unattended-upgrades ca-certificates rclone

# 2. Create a non-root deploy user
adduser --disabled-password --gecos "" deploy
usermod -aG sudo deploy
mkdir -p /home/deploy/.ssh && cp ~/.ssh/authorized_keys /home/deploy/.ssh/ && chown -R deploy:deploy /home/deploy/.ssh && chmod 700 /home/deploy/.ssh && chmod 600 /home/deploy/.ssh/authorized_keys

# 3. SSH hardening: on your laptop run `ssh-copy-id deploy@SERVER_IP`, verify login works, then on the server:
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
systemctl reload ssh

# 4. Firewall (allow SSH + HTTP/HTTPS)
ufw default deny incoming && ufw default allow outgoing
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp && ufw allow 443/udp
ufw --force enable

# 5. Brute-force protection + automatic security updates
systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades

# 6. Swap cushion (4 GB)
fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
sysctl -w vm.swappiness=10 && echo 'vm.swappiness=10' >> /etc/sysctl.conf

# 7. Docker Engine + Compose plugin (official repo)
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
apt update && apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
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
# Used by the app, the build and the tools container — all on the compose network (hostname "postgres")
DATABASE_URL=postgres://gracewood:<POSTGRES_PASSWORD>@postgres:5432/gracewood
POSTGRES_DB=gracewood
POSTGRES_USER=gracewood
POSTGRES_PASSWORD=<strong password>
PAYLOAD_SECRET=<openssl rand -hex 32>
NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in
SEED_ADMIN_PASSWORD=<temporary admin password — change after first login>

# Optional
RESEND_API_KEY=re_...
LEADS_FROM_EMAIL=Gracewood Industry <leads@gracewoodindustry.in>
HR_NOTIFY_EMAIL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
S3_BUCKET= / S3_ENDPOINT= / S3_REGION=auto / S3_ACCESS_KEY_ID= / S3_SECRET_ACCESS_KEY= / S3_PUBLIC_URL=
R2_BACKUP_REMOTE=r2:gracewood-backups
```

> `NEXT_PUBLIC_*` values are baked into the bundle at **build time** — rebuild after changing them.

### 2.1 DNS & HTTPS

- Point `A` records for `gracewoodindustry.in` and `www.gracewoodindustry.in` at the VPS IP (DNS-only if using root `Caddyfile`; Caddy issues Let's Encrypt certificates automatically and `www` redirects to the apex).
- If you later enable **Cloudflare proxy (orange cloud)**, switch Caddy to a Cloudflare Origin Certificate under SSL/TLS → Origin Server (Full (strict) mode) — replace the `gracewoodindustry.in {` block's TLS settings or run Caddy with a DNS-01 build.

### 2.2 First launch

```bash
chmod +x deploy/*.sh
docker compose up -d --build --wait     # builds app image, starts postgres + app + caddy
docker compose ps
docker compose logs -f app              # migrations run automatically at boot (prodMigrations)
curl -fsS https://gracewoodindustry.in/api/health
```

Database migrations run automatically on boot in production (`prodMigrations` in `src/payload.config.ts`). No manual step is needed on a fresh database.

### 2.3 Create the admin user & seed demo content (optional)

```bash
# tools = builder-stage image on the compose network; creates admin@gracewoodindustry.com (password = SEED_ADMIN_PASSWORD) + full demo content
docker compose --profile tools run --rm tools npm run seed
docker compose --profile tools run --rm tools npm run seed:art   # regenerate editorial artwork + link the home hero image
```

> After regenerating artwork for records that already existed, restart the app container so the Next.js image cache is cleared: `docker compose restart app`.

> **Order matters:** start the app stack once (§2.2) before running the `tools` seed container so the database is up and migrations are applied. The `tools` image runs in production mode on the internal compose network — it runs the same committed migrations (`prodMigrations`, idempotent) and never pushes schema, so there is no migration prompt. (If you ever downgrade the tools service to development mode, migrations vs push can conflict — keep `NODE_ENV: production`.)

Log in at `https://gracewoodindustry.in/admin` and **change the admin password immediately** (Users → your account). Seeded projects, testimonials, media images and blog posts are **sample content** — replace with real Gracewood photos and stories before launch, or skip seeding and create content from scratch in the admin.

---

## 3. Cloudflare / CDN (optional, recommended after go-live)

| Setting | Value |
|---|---|
| SSL/TLS mode | Full (strict) — requires Cloudflare Origin Certificate on Caddy |
| Always Use HTTPS | On |
| WAF Managed Rules | On (Free plan: Cloudflare Managed Ruleset) |
| Rate limiting | `/api/leads` and `/api/applications` (app also rate-limits per IP) |
| Cache Rules | Cache `/_next/static/*` and `/media*` (Edge TTL 1 year); bypass `/admin*`, `/api/*`, `payload-token` cookie |
| HTML caching | Optional: cache HTML at the edge 5–15 min for anonymous visitors; purge on publish |
| Turnstile | Add keys to `.env`, rebuild app (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` build arg + `TURNSTILE_SECRET_KEY`) |
| Access | Protect `/admin*` with Cloudflare Access (email OTP for the team) |
| Origin lockdown | Once proxied: allow 80/443 only from Cloudflare IPs in ufw, and keep SSH key-only |

The app itself enforces auth on `/admin` with roles: **admin, editor, sales, viewer**.

---

## 4. Backups & restore

`deploy/backup.sh` (run nightly by cron) creates:
- `backups/gracewood-<timestamp>.dump` — `pg_dump -Fc`
- `backups/media-<timestamp>.tar.gz` — `media` + `private_files` compose volumes
- Keeps 7 daily copies; optional `rclone copy` to R2 when `R2_BACKUP_REMOTE` is set.

```bash
# Install cron (as deploy)
(crontab -l 2>/dev/null; echo "15 3 * * * cd /opt/gracewood && ./deploy/backup.sh >> /var/log/gracewood-backup.log 2>&1") | crontab -

# RESTORE database
docker compose stop app
docker compose exec -T postgres psql -U gracewood -d postgres -c "DROP DATABASE gracewood WITH (FORCE); CREATE DATABASE gracewood OWNER gracewood;"
docker compose exec -T postgres pg_restore -U gracewood -d gracewood --no-owner < backups/gracewood-<timestamp>.dump

# RESTORE media into volumes
docker run --rm -v gracewood_media:/media -v gracewood_private_files:/private -v "$(pwd)/backups:/backup:ro" alpine:3.20 \
  sh -c "tar -xzf /backup/media-<timestamp>.tar.gz -C /"

docker compose start app
```

Test a restore once before launch, then monthly.

---

## 5. Updating the site

**Build on the VPS (default):**
```bash
cd /opt/gracewood && ./deploy/deploy.sh
```
Pre-deploy backup → `git pull --ff-only` → `docker compose up -d --build --wait` → `/api/health` check.

**Prebuilt image from GHCR (CI builds on every push to `main`):** set `APP_IMAGE` in `.env` or `.github` workflow variables, log in with `docker login ghcr.io`, then `docker compose pull app && docker compose up -d --wait`.

**Rollback:** re-deploy the previous commit (`git checkout <sha> && docker compose up -d --build --wait`), or the previous image tag. Migrations are expand-only; if a release included a destructive migration, restore the pre-deploy dump.

---

## 6. Monitoring & go-live checklist

**Monitoring**
- External uptime: Better Stack Free / Uptime Kuma → `https://gracewoodindustry.in/api/health`
- Logs: `docker compose logs -f app caddy postgres`
- Google Search Console + Bing Webmaster → submit `https://gracewoodindustry.in/sitemap.xml`
- GA4 / GTM / Meta Pixel IDs → Admin → Site Settings → Analytics & marketing

**Go-live checklist**
- [ ] `https://gracewoodindustry.in` loads over HTTPS; `www` redirects to apex
- [ ] `/admin` login works; admin password changed; editor/sales accounts created
- [ ] Test lead: submit contact form → Admin → CRM → Leads shows it; team email + auto-reply sent (or logged if Resend not configured); activity timeline entry created
- [ ] Test application: careers apply → HR → Applications; CV downloadable only by admin/editor
- [ ] Turnstile keys set (if enabled) and form passes
- [ ] Real content replaces seeded sample projects/testimonials/posts; real photos uploaded
- [ ] `NEXT_PUBLIC_SITE_URL=https://gracewoodindustry.in` used at build (canonicals, OG, sitemap)
- [ ] Sitemap submitted; `robots.txt` correct
- [ ] Resend domain verified (SPF/DKIM/DMARC), `LEADS_FROM_EMAIL` on your domain
- [ ] Backups cron running; one restore tested
- [ ] Old Firebase site (`grace-wood-industry-d2899.web.app`) links/redirects point to the new domain; Firestore leads exported
- [ ] Mobile Lighthouse ≥ 90 on Home, Offers, Estimate, Contact

---

## 7. Local development (no Docker needed)

Requirements: **Node 26** (`^26.13.1`), **PostgreSQL 16+** locally, npm.

```bash
npm install
cp .env.example .env            # DATABASE_URL=postgres://localhost:5432/gracewood_app, PAYLOAD_SECRET=<random>
createdb gracewood_app
npm run dev                     # http://localhost:3000 · admin: http://localhost:3000/admin
npm run seed                    # optional: admin user + sample content + placeholder media
```

Default seeded admin (local only): `admin@gracewoodindustry.com` / `SEED_ADMIN_PASSWORD` (fallback `Gracewood@2026!`).

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack) — schema auto-push to local Postgres |
| `npm run build` / `npm run start` | Production build & serve (build does **not** need a database) |
| `npm run seed` | Seed admin user, settings, packages, catalog, services, locations, projects, gallery, blog, jobs, pages |
| `npm run generate:types` | Regenerate `src/payload-types.ts` after changing collections |
| `npm run generate:importmap` | Regenerate the Payload admin import map |
| `npm run migrate:create` | Create a new DB migration (run against a fresh/empty DB to diff) |
| `npm run lint` / `npx tsc --noEmit` | Lint & typecheck |
| `npm run test:int` / `npm run test:e2e` | Vitest integration / Playwright E2E |
| `./deploy/backup.sh` / `./deploy/deploy.sh` | Backup / deploy (on the server) |

**Adding a collection/field?** Edit in `src/collections` or `src/globals` → `npm run generate:types` → dev auto-pushes → before deploying, generate a migration against an empty throwaway DB:
```bash
createdb gracewood_migrate_tmp
DATABASE_URL=postgres://localhost:5432/gracewood_migrate_tmp NODE_ENV=production npx payload migrate:create <name>
dropdb gracewood_migrate_tmp
git add src/migrations && git commit
```

---

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| App restarts / 502 | `docker compose logs app` — usually bad `DATABASE_URL` (must use host `postgres`, not `127.0.0.1`) or missing `PAYLOAD_SECRET` |
| `next build` cannot reach DB | Not required — pages render dynamically at request time. If a future change reintroduces build-time data fetching, run the build as a compose service on the `internal` network |
| `relation "..." does not exist` | Migrations didn't run: check app logs for `prodMigrations`; `docker compose up -d` |
| App boot hangs at "run migrations, data loss will occur? (y/N)" | Only happens if the database schema was created by Payload's dev-mode push (e.g. running the app with `NODE_ENV=development` against the same DB). On a fresh DB: `docker compose down -v && docker compose up -d --build --wait` (wipes DB!), then seed afterwards. With real data: take a dump, answer `N`, then reconcile manually |
| Media 404 after moving server | Restore the `media` volume from backup (see §4) |
| Emails not arriving | Without `RESEND_API_KEY` emails are logged only (`docker compose logs app`); verify Resend domain + `LEADS_FROM_EMAIL` |
| Leads rejected as spam | Check Turnstile site/secret keys match; submissions faster than 1.2 s after form render are rejected |
| Caddy certificate errors behind Cloudflare | Either DNS-only (grey cloud) with root `Caddyfile`, or switch Caddy to Cloudflare Origin Certificate + Full (strict) |
