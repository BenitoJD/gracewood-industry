#!/usr/bin/env bash
# Daily on-server backup for Gracewood Industry (run from cron as the deploy user).
#   - PostgreSQL logical dump (custom format, restorable with pg_restore)
#   - MinIO media bucket data + private uploads (CVs) archived from Docker volumes
# Retention: 14 daily DB dumps, 8 weekly DB dumps (Sundays), 7 daily media archives.
# Integrity of each backup is verified immediately (pg_restore --list + gzip -t).
#
# Cron (02:15 UTC = 07:45 IST daily):
#   15 2 * * * cd /opt/gracewood && ./deploy/backup.sh >> /opt/gracewood/backups/backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT="${COMPOSE_PROJECT_NAME:-gracewood}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
DAILY="./backups/daily"
WEEKLY="./backups/weekly"
mkdir -p "$DAILY" "$WEEKLY"

echo "[$(date -Is)] backup start ($STAMP)"

# 1) PostgreSQL dump (custom format): credentials come from the postgres container environment
DUMP="$DAILY/gracewood-$STAMP.dump"
ACTIVE_DB="$(grep -E '^DATABASE_URL=' .env 2>/dev/null | tail -1 | cut -d= -f2- | tr -d '"' | sed 's#.*/##; s#?.*##')"
ACTIVE_DB="${ACTIVE_DB:-${POSTGRES_DB:-gracewood}}"
docker compose exec -T postgres sh -c "pg_dump -U \"\$POSTGRES_USER\" -d '$ACTIVE_DB' -Fc" > "$DUMP.part"
if [ ! -s "$DUMP.part" ]; then
  echo "ERROR: pg_dump produced no output" >&2
  rm -f "$DUMP.part"
  exit 1
fi
mv "$DUMP.part" "$DUMP"

# 2) MinIO data volume + private files volume → one archive
MEDIA="$DAILY/media-$STAMP.tar.gz"
docker run --rm \
  -v "${PROJECT}_minio_data:/minio:ro" \
  -v "${PROJECT}_private_files:/private:ro" \
  -v "$(pwd)/$DAILY:/backup" \
  alpine:3.20 sh -c "tar -czf /backup/media-$STAMP.tar.gz -C / minio private"

# 3) Integrity checks: fail loudly (non-zero exit → cron log shows failure)
docker compose exec -T postgres sh -c 'pg_restore --list' < "$DUMP" >/dev/null
gzip -t "$MEDIA"

# 4) Weekly copy (Sundays, UTC)
if [ "$(date -u +%u)" = "7" ]; then
  cp "$DUMP" "$WEEKLY/gracewood-$STAMP.dump"
fi

# 5) Retention
find "$DAILY" -maxdepth 1 -name 'gracewood-*.dump' -mtime +14 -delete
find "$DAILY" -maxdepth 1 -name 'media-*.tar.gz' -mtime +7 -delete
find "$WEEKLY" -maxdepth 1 -name 'gracewood-*.dump' -mtime +56 -delete

echo "[$(date -Is)] backup ok: $(basename "$DUMP") $(du -h "$DUMP" | cut -f1), $(basename "$MEDIA") $(du -h "$MEDIA" | cut -f1)"
