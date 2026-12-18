#!/usr/bin/env bash
# Deploy / update the stack on the VPS (run from the project root: ./deploy/deploy.sh).
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> 1/4 Pre-deploy backup (if database is running)"
if docker compose ps --status running --services 2>/dev/null | grep -q '^postgres$'; then
  ./deploy/backup.sh || echo "Backup failed — continuing anyway (check logs)"
else
  echo "    Database not running yet — skipping backup."
fi

echo "==> 2/4 Pulling latest code (if this is a git checkout)"
if [ -d .git ]; then
  git pull --ff-only || echo "git pull skipped/failed — deploying current working tree"
fi

echo "==> 3/4 Build & start containers"
docker compose up -d --build --wait

echo "==> 4/4 Health check"
docker compose exec -T app node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exit(1);return r.json()}).then(d=>console.log('health:', JSON.stringify(d)))"
docker compose ps
echo "✅ Deploy complete"
