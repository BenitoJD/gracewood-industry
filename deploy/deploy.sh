#!/usr/bin/env bash
# Zero-downtime blue/green deploy for Gracewood Industry.
#
# Usage:  ./deploy/deploy.sh <image-tag>        (e.g. sha-1a2b3c4, or: latest)
# Env:    IMAGE_REPO   default: ghcr.io/benitojd/gracewood-industry
#
# Rollout sequence (zero downtime):
#   1. The idle slot is started with the new image while the live slot keeps serving all traffic.
#   2. Docker waits until the new slot's /api/health is OK (Payload + Postgres ready, migrations applied).
#   3. A full SSR smoke test runs against the new slot; on failure it is stopped and the live slot stays live.
#   4. Caddy is gracefully reloaded (or started) with both slots healthy, so traffic moves to the new slot.
#   5. The old slot is drained: /tmp/draining makes its /api/health return 503, Caddy's active health check
#      removes it from rotation, and only then is the container stopped.
set -euo pipefail
cd "$(dirname "$0")/.."

TAG="${1:-latest}"
REPO="${IMAGE_REPO:-ghcr.io/benitojd/gracewood-industry}"
IMAGE="$REPO:$TAG"
STATE_FILE=".deploy-state"
CADDY_HASH="$(sha256sum Caddyfile | cut -d' ' -f1)"

# ---------------------------------------------------------------- state
ACTIVE_SLOT=""
BLUE_TAG="latest"
GREEN_TAG="latest"
PREV_CADDY_HASH=""
if [ -f "$STATE_FILE" ]; then
  # shellcheck disable=SC1090
  source "$STATE_FILE"
fi

FIRST_DEPLOY=0
if [ -z "$ACTIVE_SLOT" ]; then
  FIRST_DEPLOY=1
  TARGET="blue"
  OLD=""
  BLUE_TAG="$TAG"
  GREEN_TAG="$TAG"
elif [ "$ACTIVE_SLOT" = "blue" ]; then
  TARGET="green"
  OLD="blue"
  GREEN_TAG="$TAG"
else
  TARGET="blue"
  OLD="green"
  BLUE_TAG="$TAG"
fi
export BLUE_TAG GREEN_TAG

FIRST_NOTE=""
if [ "$FIRST_DEPLOY" = "1" ]; then FIRST_NOTE=", first deploy"; fi
echo "==> Deploy $IMAGE  →  app_$TARGET  (live: ${ACTIVE_SLOT:-none}${FIRST_NOTE})"

# ---------------------------------------------------------------- infra (untouched unless compose config changed)
docker compose up -d --wait postgres minio

# ---------------------------------------------------------------- pull (live slot keeps serving)
echo "==> Pulling $IMAGE"
docker compose pull --quiet "app_$TARGET"
if [ "$FIRST_DEPLOY" = "1" ]; then
  docker compose pull --quiet app_green
fi

# ---------------------------------------------------------------- media bucket bootstrap (idempotent)
docker compose exec -T minio sh -c '
  mc alias set local http://127.0.0.1:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
  mc mb --ignore-existing "local/${S3_BUCKET:-gracewood-media}" >/dev/null
'

# ---------------------------------------------------------------- gate the new slot (Caddy /api/ready → 503)
# The gate marker lives in a per-slot Docker volume, so it survives container restarts and the
# freshly started slot receives NO live traffic until its smoke test passes.
gate_write() { # $1 = slot (blue|green), $2 = add|remove
  local slot="$1" mode="$2" script
  if [ "$mode" = "add" ]; then
    script="require('fs').mkdirSync('/g',{recursive:true});require('fs').writeFileSync('/g/draining','1')"
  else
    script="require('fs').rmSync('/g/draining',{force:true})"
  fi
  docker run --rm --user 0 -v "gracewood_gate_${slot}:/g" --entrypoint node "$IMAGE" -e "$script"
}

echo "==> Gating app_$TARGET until the smoke test passes"
gate_write "$TARGET" add
if [ "$FIRST_DEPLOY" = "1" ]; then
  # First deploy starts both slots; green stays gated as the idle standby until its own rollout.
  gate_write green add
fi

# ---------------------------------------------------------------- start the new slot & wait for healthy
echo "==> Starting app_$TARGET"
FAILED_MSG="!! app_$TARGET did not become healthy — stopping it; live: ${ACTIVE_SLOT:-none}"
stop_failed_target() {
  echo "$FAILED_MSG"
  docker compose logs --tail 40 "app_$TARGET" || true
  if [ "$FIRST_DEPLOY" = "1" ]; then
    docker compose stop app_blue app_green >/dev/null 2>&1 || true
  else
    docker compose stop "app_$TARGET" >/dev/null 2>&1 || true
  fi
}
if [ "$FIRST_DEPLOY" = "1" ]; then
  docker compose up -d --no-deps --wait app_blue app_green || { stop_failed_target; exit 1; }
else
  docker compose up -d --no-deps --wait --force-recreate "app_$TARGET" || { stop_failed_target; exit 1; }
fi

# ---------------------------------------------------------------- smoke test (full SSR render + DB + admin)
echo "==> Smoke testing app_$TARGET"
SMOKE_OK=0
for _ in $(seq 1 30); do
  if docker compose exec -T "app_$TARGET" node -e "
    (async () => {
      const base = 'http://127.0.0.1:3000'
      const h = await fetch(base + '/api/health', { signal: AbortSignal.timeout(8000) })
      if (!h.ok) process.exit(1)
      const pages = [['/', 'Gracewood'], ['/offers', 'Clear packages'], ['/products', 'Gracewood'], ['/admin/login', 'Gracewood']]
      for (const [path, needle] of pages) {
        const r = await fetch(base + path, { signal: AbortSignal.timeout(20000) })
        if (!r.ok) process.exit(1)
        const body = await r.text()
        if (!body.includes(needle)) process.exit(1)
      }
    })().catch(() => process.exit(1))
  " >/dev/null 2>&1; then
    SMOKE_OK=1
    break
  fi
  sleep 2
done
if [ "$SMOKE_OK" != "1" ]; then
  FAILED_MSG="!! Smoke test failed for app_$TARGET — stopping it; live: ${ACTIVE_SLOT:-none}"
  echo "$FAILED_MSG"
  docker compose logs --tail 50 "app_$TARGET" || true
  if [ "$FIRST_DEPLOY" = "1" ]; then
    docker compose stop app_blue app_green >/dev/null 2>&1 || true
  else
    docker compose stop "app_$TARGET" >/dev/null 2>&1 || true
  fi
  exit 1
fi

# ---------------------------------------------------------------- promote the new slot (Caddy /api/ready → 200)
echo "==> Promoting app_$TARGET"
gate_write "$TARGET" remove

# ---------------------------------------------------------------- Caddy: start or graceful reload
# Caddy reaches both slots by fixed IP (see Caddyfile), so a reboot or restart never depends on slot DNS.
# Recreate Caddy only on first deploy, when the Caddyfile changed (single-file bind mount), or if it is down;
# otherwise a graceful reload keeps every live connection open.
if [ "$FIRST_DEPLOY" = "1" ] || [ "$PREV_CADDY_HASH" != "$CADDY_HASH" ] || ! docker compose ps --status running --services 2>/dev/null | grep -qx caddy; then
  echo "==> Starting Caddy"
  docker compose up -d --no-deps --force-recreate caddy
else
  echo "==> Reloading Caddy (graceful)"
  docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
fi
if docker compose --profile test ps --status running --services 2>/dev/null | grep -qx caddy_test; then
  docker compose --profile test exec -T caddy_test caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile || true
fi

# ---------------------------------------------------------------- persist active slot (before draining)
cat > "$STATE_FILE" <<EOF
ACTIVE_SLOT=$TARGET
BLUE_TAG=$BLUE_TAG
GREEN_TAG=$GREEN_TAG
CADDY_HASH=$CADDY_HASH
DEPLOYED_AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
DEPLOYED_IMAGE=$IMAGE
EOF

# ---------------------------------------------------------------- drain & stop the old slot
if [ "$FIRST_DEPLOY" = "0" ] && [ -n "$OLD" ] && [ "$OLD" != "$TARGET" ]; then
  if docker compose ps --status running --services 2>/dev/null | grep -qx "app_$OLD"; then
    echo "==> Draining app_$OLD (/api/ready → 503) so Caddy removes it from rotation"
    docker compose exec -T "app_$OLD" sh -c 'touch /tmp/draining' 2>/dev/null || true
    sleep 6   # health_interval 2s → the 503 probe removes the slot from round-robin
    echo "==> Stopping app_$OLD"
    docker compose stop "app_$OLD" >/dev/null
  fi
fi

# keep recent image tags for rollback, prune unused images older than 7 days
docker image prune -af --filter 'until=168h' >/dev/null 2>&1 || true

# ---------------------------------------------------------------- post-deploy verification through test proxy (if running)
if docker compose --profile test ps --status running --services 2>/dev/null | grep -qx caddy_test; then
  for _ in $(seq 1 15); do
    if curl -fsS -m 5 http://127.0.0.1:8080/api/health >/dev/null 2>&1 && curl -fsS -m 20 http://127.0.0.1:8080/offers 2>/dev/null | grep -q 'Clear packages'; then
      echo "==> Verification proxy OK (app_$TARGET)"
      break
    fi
    sleep 1
  done
fi

echo "✅ Deployed $IMAGE on app_$TARGET  (previous slot: ${OLD:-none}; tags: blue=$BLUE_TAG green=$GREEN_TAG)"
