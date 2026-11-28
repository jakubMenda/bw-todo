FROM node:26.13.1-alpine

ENV TURBO_TELEMETRY_DISABLED=1

RUN npm install --global pnpm@12.24.0

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node apps/api/package.json apps/api/
COPY --chown=node:node packages/domain/package.json packages/domain/
COPY --chown=node:node packages/eslint-config/package.json packages/eslint-config/
COPY --chown=node:node packages/utils/package.json packages/utils/

RUN pnpm install --frozen-lockfile --filter bw-todo --filter "@bw-todo/api..."

CMD ["pnpm", "--filter", "@bw-todo/api", "dev"]
