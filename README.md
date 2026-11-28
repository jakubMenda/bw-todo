# bw-todo

Assignment for an interview - a simple todo app

## Getting started

Requirements: Docker with Docker Compose, Node.js and pnpm.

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
