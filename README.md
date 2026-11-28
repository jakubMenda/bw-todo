# bw-todo

Assignment for an interview - a simple todo app

## Technical Decisions
Probably the most important decision: All this could have been achieved in much less time using a single app (next.js for instance), no need for fastify server or packages. I know that, and this is an overkill for a ToDo app :D

The aim was simply to give you an idea how I'd work on a bigger project rather than doing it fastest as I could.

Regarding the other technical decisions, rather than describing it one by one here, I recommend checking (1) AGENTS.md in root, (2) AGENTS.md in each app separately and (3) PLAN.md in root. Most of the architectural decisions is reflected there - happy to talk more about the rest.

## Getting started

Requirements: Docker with Docker Compose, Node.js and pnpm (12.24.0).

1. Start the app:
   ```sh
   pnpm dev
   ```
   On the first run, this creates the `.env` files from their `.env.example` templates (`.env`, `apps/api/.env` and `apps/frontend/.env`) with a random `JWT_SECRET`. Existing `.env` files are never overwritten. You can also run this step alone with `pnpm prepare:env`.
2. Open the app at http://localhost:3001 and the API documentation at http://localhost:3000/api/docs

If port 5432 is already taken on your machine, change `POSTGRES_HOST_PORT` in `.env`.

Without Node.js and pnpm on your machine, copy the three `.env.example` files to `.env` yourself, set `JWT_SECRET` in `apps/api/.env` to a random value (for example from `openssl rand -base64 48`) and run `docker compose up --build --renew-anon-volumes`.

Changes in `apps/api/src`, `apps/frontend/src` and `packages/*` reload automatically. Stop the app with `Ctrl+C`.

To follow the logs from another terminal, run `pnpm logs:api` or `pnpm logs:frontend`.

Database migrations run automatically on start. The database is reachable from your machine at `localhost:5432` (or `POSTGRES_HOST_PORT`) with the credentials from `.env`.
