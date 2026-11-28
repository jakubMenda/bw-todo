FROM node:26.13.1-alpine

RUN npm install --global pnpm@12.24.0

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node apps/api/package.json apps/api/

RUN pnpm install --frozen-lockfile --filter bw-todo --filter "@bw-todo/api..."

CMD ["pnpm", "--filter", "@bw-todo/api", "dev"]
