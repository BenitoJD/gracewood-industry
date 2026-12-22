# syntax=docker/dockerfile:1

# ---------- base ----------
FROM node:26.15.1-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

# ---------- dependencies ----------
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
RUN npm ci

# ---------- builder (also used as one-off tools image for seeding) ----------
FROM base AS builder
ARG DATABASE_URL
ARG PAYLOAD_SECRET
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=
ARG S3_PUBLIC_URL=
ENV DATABASE_URL=$DATABASE_URL \
    PAYLOAD_SECRET=$PAYLOAD_SECRET \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY \
    S3_PUBLIC_URL=$S3_PUBLIC_URL \
    NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- tools (one-off migrations, seeding and maintenance scripts; no Next build) ----------
FROM base AS tools
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=
ARG S3_PUBLIC_URL=
ENV NODE_ENV=production \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY \
    S3_PUBLIC_URL=$S3_PUBLIC_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p /app/media /app/private-files && chown -R node:node /app/media /app/private-files
USER node
CMD ["npm", "run", "seed"]

# ---------- runner ----------
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/.next/standalone ./
# Next ships its own optional sharp 0.35.x; its linux-x64 binary requires x86-64-v2 and fails on
# budget KVM CPUs (image optimizer silently falls back to full-size originals). Remove it so the
# optimizer resolves the project's working root sharp 0.33.5 instead.
RUN rm -rf /app/node_modules/next/node_modules/sharp /app/node_modules/next/node_modules/@img
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/server-cache.mjs ./server-cache.mjs
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/* \
 && mkdir -p /app/.next/cache/opt-images /app/media /app/private-files \
 && chown -R node:node /app/.next/cache /app/media /app/private-files
USER node
EXPOSE 3000
CMD ["node", "server-cache.mjs"]
