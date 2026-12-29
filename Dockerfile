# Один файл на обидва застосунки: docker build --target backend|storefront
FROM node:22-bookworm-slim AS base
ENV CI=true NEXT_TELEMETRY_DISABLED=1 MEDUSA_DISABLE_TELEMETRY=1
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
COPY packages/shared/package.json packages/shared/

# --- Бекенд (Medusa API + адмінка) ---
FROM base AS backend
RUN pnpm install --frozen-lockfile --filter @doroshenko-motors/backend...
COPY apps/backend apps/backend
RUN pnpm --filter @doroshenko-motors/backend build \
  && mkdir -p apps/backend/.medusa/server/static \
  && chown -R node:node apps/backend/.medusa
ENV NODE_ENV=production PATH=/app/apps/backend/node_modules/.bin:$PATH
USER node
WORKDIR /app/apps/backend/.medusa/server
EXPOSE 9000
CMD ["medusa", "start"]

# --- Вітрина (Next.js) ---
FROM base AS storefront
RUN pnpm install --frozen-lockfile --filter @doroshenko-motors/storefront...
COPY packages/shared packages/shared
COPY apps/storefront apps/storefront
# NEXT_PUBLIC_* вшиваються під час збірки: після їх зміни образ треба зібрати знову
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_MEDIA_URL
ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL \
  NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY \
  NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
  NEXT_PUBLIC_MEDIA_URL=$NEXT_PUBLIC_MEDIA_URL
RUN test -n "$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY" \
  || (echo "Немає NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: спершу запустіть setup-store" && exit 1)
RUN pnpm --filter @doroshenko-motors/shared build \
  && pnpm --filter @doroshenko-motors/storefront build \
  && chown -R node:node apps/storefront/.next
ENV NODE_ENV=production
USER node
WORKDIR /app/apps/storefront
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start"]
