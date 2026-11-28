# bw-todo

Assignment for an interview - a simple todo app

## Getting started

Requirements: Docker with Docker Compose, pnpm.

1. Create the environment files:
   ```sh
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   ```
   If port 5432 is already taken on your machine, change `POSTGRES_HOST_PORT` in `.env`.
   Replace `JWT_SECRET` in `apps/api/.env` with a random value, for example from `openssl rand -base64 48`.
2. Start the app:
   ```sh
   pnpm dev
   ```
   Without pnpm on your machine, run `docker compose up --build --renew-anon-volumes` instead.
3. Open the app at http://localhost:3001 and the API documentation at http://localhost:3000/api/docs

Changes in `apps/api/src`, `apps/frontend/src` and `packages/*` reload automatically. Stop the app with `Ctrl+C`.

To follow the logs from another terminal, run `pnpm logs:api` or `pnpm logs:frontend`.

Database migrations run automatically on start. The database is reachable from your machine at `localhost:5432` (or `POSTGRES_HOST_PORT`) with the credentials from `.env`.
