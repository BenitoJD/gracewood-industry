#!/usr/bin/env bash
# Backup: Postgres dump + media/private archives from the compose volumes. Keeps 7 daily copies.
# Optional offsite copy: install rclone, configure a remote (e.g. Cloudflare R2) and set R2_BACKUP_REMOTE in .env.
# Cron example (03:15 IST daily):  15 3 * * * cd /opt/gracewood && ./deploy/backup.sh >> /var/log/gracewood-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

STAMP="$(date -u +%Y%m%d-%H%M%S)"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
PROJECT="${COMPOSE_PROJECT_NAME:-gracewood}"
mkdir -p "$BACKUP_DIR"

echo "[$(date -Is)] Starting backup $STAMP"

# 1. Database (custom format, restorable with pg_restore)
docker compose exec -T postgres pg_dump -U "${POSTGRES_USER:-gracewood}" -d "${POSTGRES_DB:-gracewood}" -Fc > "$BACKUP_DIR/gracewood-$STAMP.dump"

# 2. Media & private uploads from the compose named volumes (gracewood_media, gracewood_private_files)
docker run --rm \
  -v "${PROJECT}_media:/media:ro" \
  -v "${PROJECT}_private_files:/private:ro" \
  -v "$(pwd)/$BACKUP_DIR:/backup" \
  alpine:3.20 sh -c "tar -czf /backup/media-$STAMP.tar.gz -C / media private" || echo "Media archive skipped"

# 3. Retention: keep the 7 newest of each
ls -1t "$BACKUP_DIR"/gracewood-*.dump 2>/dev/null | tail -n +8 | xargs -r rm -f
ls -1t "$BACKUP_DIR"/media-*.tar.gz 2>/dev/null | tail -n +8 | xargs -r rm -f

# 4. Optional offsite copy (e.g. R2 via rclone)
if command -v rclone >/dev/null 2>&1 && [ -n "${R2_BACKUP_REMOTE:-}" ]; then
  rclone copy "$BACKUP_DIR" "$R2_BACKUP_REMOTE" --include "*-$STAMP.*" --quiet
  echo "[$(date -Is)] Uploaded to $R2_BACKUP_REMOTE"
fi

echo "[$(date -Is)] Backup complete: $BACKUP_DIR/gracewood-$STAMP.dump"
