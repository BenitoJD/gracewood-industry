# Agent 8: Infrastructure, VPS & Security Plan (v1)

> Research report received 2026-12-18. Versions verified Dec 18, 2026.

**Summary:** Buy Hostinger KVM 2, Mumbai (2 vCPU / 8 GB / 100 GB NVMe): minimum viable spec; CI does builds. The current production VPS (1 vCPU / 2 GB RAM / 30 GB NVMe / 1 TB bandwidth / dedicated IP) runs the full stack with CI builds and caching. Ubuntu 24.04 LTS; Docker Compose (Caddy, Next.js + Payload standalone, PostgreSQL 18.7); GitHub Actions → GHCR → SSH; Cloudflare + R2. All-in ≈ **₹1,320/mo (~$14)** on the minimum spec.

## 1. Verified versions (Dec 18, 2026)

| Component | Current | Use |
|---|---|---|
| Node.js | 26.15.1 LTS; 24.24.0 maintenance | `node:26.15.1-slim` |
| Next.js | 16.5.3; 16.x LTS | 16.5.3 (≥16.5.2 security fix) |
| Payload | 3.97.0 (critical fixes); 4.0 beta | 3.97.0 |
| PostgreSQL | 19.0 latest; 18.7 mature | `postgres:18.7-alpine`; test 19 after 19.1 |
| Caddy | 2.11.9 | 2.11.9 |
| Docker Engine / Compose | 29.10.2 / 5.8.1 | Official Docker apt repo |

Payload 3.97 requires Node `^22.23.5 || ^24.22.3 || >=26.13.1` and Next 16.4.5–<17.

**Build RAM:** `next build` peaks ~2–4 GB (est.); 4 GB + 2 GB swap is the on-box minimum, 8 GB comfortable. Build in CI; VPS runs ~2 GB steady. `output:'standalone'`: copy `.next/standalone`, `.next/static`, `public`; run non-root `node server.js`; exclude `.env*`; trace `sharp`.

## 2. VPS to buy

**Recommended minimum: Hostinger KVM 2, Mumbai**: 2 vCPU AMD EPYC / 8 GB / 100 GB NVMe / 8 TB: ₹799/mo (24-month prepay, renews ₹1,199) + GST. CI handles builds, so 2 vCPU suffices; 8 GB fits app + Postgres + Caddy (+ Umami/Uptime Kuma). India origin cuts admin, lead-POST and uncached TTFB latency.

| Provider (region) | Specs | Approx. monthly | Trade-off |
|---|---|---|---|
| **Hostinger KVM 2 (Mumbai)**: pick for minimum | 2 vCPU / 8 GB / 100 GB NVMe | ₹799→₹1,199 + GST | Best India value; 24-mo prepay |
| DigitalOcean (Bengaluru) | 2 vCPU / 4 GB / 80 GB SSD | $24; 4/8 GB $48 | Mature; SSD not NVMe; +tax |
| Contabo VPS 10 (Navi Mumbai) | 4 vCPU / 8 GB / 75 GB NVMe | €5.75 + fees | Cheapest; promo/term pricing |
| Hetzner CPX22 (Singapore) | 2 vCPU / 4 GB / 80 GB NVMe | €26.99 + VAT | Great hardware; no India |

Upgrade triggers: sustained CPU >70%, RAM >80%, active swap, p95 TTFB >800 ms, OOMs, or adding Redis/a second replica. **OS/swap:** Ubuntu 24.04 LTS (supported to May 2029); 2–4 GB swapfile, `vm.swappiness=10`, `vfs_cache_pressure=50`.

## 3. Deployment architecture

```text
caddy       caddy:2.11.9-alpine: sole publisher (443; 80 optional); auto-HTTPS (ACME, or Origin CA cert + AOP CA behind CF); edge
app         ghcr.io/<org>/gracewood:${TAG}: expose 3000; non-root; env_file .env; media:/app/media; edge+internal
postgres    postgres:18.7-alpine: no published ports; pgdata; internal only
redis       optional later: internal only; umami(+db), uptime-kuma optional (behind Access)
backup      host timer: pg_dump -Fc + media sync → R2
networks: edge, internal (internal:true) | volumes: pgdata, caddy_data, media
```

**Secrets:** host `.env` (`chmod 600`, Compose `env_file`), CI secrets for GHCR/SSH; never in images; keys: DB URL/password, `PAYLOAD_SECRET`, R2, Resend/SMTP, Sentry, Turnstile.

**Media:** local volume + `sharp` first; then `@payloadcms/storage-s3` → R2 (`region:'auto'`, `forcePathStyle:true`), private bucket, public `media.<domain>` via Cloudflare (`generateFileURL`, `disablePayloadAccessControl:true`). R2: zero egress, 10 GB free; $0.015/GB-month now, $0.0185 from Jan 1, 2027 for new subs.

**Cloudflare:** proxied A/AAAA; **Full (strict)** with Origin CA cert on Caddy + **Authenticated Origin Pulls**; ufw allows 443 only from Cloudflare IPs, 22 from admin IPs. Access (free ≤50 users) on `/admin*`, `status.`, analytics; WAF Free Managed Ruleset, rate-limit `/api/*` and `/admin/login`; Turnstile on lead forms + server verify. Pro adds OWASP/Cloudflare Managed Rulesets and bots.

## 4. Caching & performance

- ISR pre-render home, services, projects, blog, gallery (`revalidate=3600` fallback). Payload `afterChange`/`afterDelete` hooks call `revalidatePath(page)` + `revalidateTag(tag,'max')` on publish, clear old path on rename/unpublish, `revalidatePath('/','layout')` for globals/media; skip drafts/seeds.
- CF cache rules: 1-year edge cache for `/_next/static/*` + `/media*`; bypass `/admin*`, `/api/*`, `payload-token` cookie, `Authorization`. Leave HTML uncached at edge initially (Next ISR is HTML cache); later add 60–300 s HTML rule + API purge-by-URL on publish.
- Images: `next/image` AVIF/WebP, `sizes`, hero `loading="eager"` + `fetchPriority="high"` (preload if LCP is late; `priority` deprecated), blur `placeholder` (`blurDataURL`), explicit dimensions, lazy-load below fold, video facades. Targets p75 mobile: **LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1**.

## 5. CI/CD, migrations, rollback

PR checks → `main`: build image, push GHCR (`sha-<short>`, `latest`; `NEXT_PUBLIC_*` build args). Deploy (prod approval): SSH as `deploy` → pre-deploy dump → pull → `payload migrate` via migrator target (standalone lacks CLI; or `prodMigrations` at boot) → `docker compose up -d --wait` → smoke `/api/health`. Commit `migrate:create` files; expand/contract only. **Rollback:** redeploy prior `sha`; keep 5–10 images; restore dump only for breaking migrations. Coolify/Dokploy are optional UI alternatives (more RAM/attack surface).

## 6. Operations

- **Backups:** nightly `pg_dump -Fc` + media sync → R2 (version/replicate if R2 primary); 7 daily/4 weekly/6 monthly; monthly restore test.
- **Monitoring:** Better Stack Free external (10 monitors) + Sentry Developer (5k errors/mo) + optional Uptime Kuma; log rotation; alerts to email/Telegram.
- **Hardening:** SSH keys only, no root/password; ufw default deny; fail2ban; unattended-upgrades; non-root containers; 2FA all accounts; scoped tokens; `/admin` behind Access; HSTS/security headers.
- **Go-live:** direct origin blocked; admin/2FA; lead form E2E (Turnstile→DB→email + privacy consent); SPF/DKIM/DMARC; sitemap/robots/GA4/Search Console; alerts + restore tested; mobile CWV and publish→revalidation verified.

## 7. Monthly cost (v1, minimum-spec reference)

| Item | Choice | ₹/mo | $/mo |
|---|---|---|---|
| VPS | Hostinger KVM 2 Mumbai, promo + est. 18% GST | 943 | 10.23 |
| Domain | .com, Cloudflare Registrar ($11.17/yr) | 86 | 0.93 |
| Backups + media | R2 100 GB (90 billable × $0.0185) | 153 | 1.67 |
| Email | Zoho Mail Lite ×2 (+GST); Resend Free alerts | 139 | 1.51 |
| CDN/DNS/WAF | Cloudflare Free + Turnstile | 0 | 0 |
| Monitoring | Sentry Developer + Better Stack Free | 0 | 0 |
| **Total** | | **1,321** | **14.3** |
| Renewal | Hostinger ₹1,199 + GST | ~1,793 | ~19.5 |

**Sources:** Node (nodejs.org/en/about/previous-releases) · Next (github.com/vercel/next.js/releases) · Payload (github.com/payloadcms/payload/releases) · PG (postgresql.org/support/versioning) · Caddy (github.com/caddyserver/caddy/releases) · Docker (docs.docker.com/engine/release-notes/29) · Compose (github.com/docker/compose/releases) · Ubuntu (ubuntu.com/about/release-cycle) · Next output (nextjs.org/docs/app/api-reference/config/next-config-js/output) · Revalidation (nextjs.org/docs/app/guides/how-revalidation-works) · Payload storage (payloadcms.com/docs/upload/storage-adapters) · Migrations (payloadcms.com/docs/database/migrations) · Hostinger (hostinger.in/vps-hosting) · DO (digitalocean.com/pricing/droplets) · Contabo (contabo.com/en/locations/india) · Hetzner (hetzner.com/cloud/regular-performance) · R2 (developers.cloudflare.com/r2/pricing) · CF WAF (developers.cloudflare.com/waf) · CF cache (developers.cloudflare.com/cache/get-started) · web.dev (web.dev/articles/vitals) · Registrar (pricing.registrar.cloudflare.com) · Zoho (zoho.com/mail/zohomail-pricing.html) · Resend (resend.com/docs/knowledge-base/resend-sending-limits) · Sentry (sentry.io/pricing) · BetterStack (betterstack.com/pricing).
