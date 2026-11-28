FROM node:26.13.1-alpine

ENV TURBO_TELEMETRY_DISABLED=1
ENV NEXT_TELEMETRY_DISABLED=1
ENV PNPM_CONFIG_STORE_DIR=/app/node_modules/.pnpm-store

RUN npm install --global pnpm@12.24.0

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node apps/frontend/package.json apps/frontend/
COPY --chown=node:node packages/domain/package.json packages/domain/
COPY --chown=node:node packages/eslint-config/package.json packages/eslint-config/
COPY --chown=node:node packages/utils/package.json packages/utils/

RUN pnpm install --frozen-lockfile --filter bw-todo --filter "@bw-todo/frontend..."

RUN mkdir -p apps/frontend/.next apps/frontend/node_modules packages/domain/node_modules packages/eslint-config/node_modules packages/utils/node_modules

CMD ["pnpm", "--filter", "@bw-todo/frontend", "dev"]
