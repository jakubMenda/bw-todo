# bw-todo

Assignment for an interview - a simple todo app

## Getting started

Requirements: Docker with Docker Compose, pnpm.

1. Create the environment file:
   ```sh
   cp apps/api/.env.example apps/api/.env
   ```
2. Start the app:
   ```sh
   pnpm dev
   ```
   Without pnpm on your machine, run `docker compose up --build --renew-anon-volumes` instead.
3. Open the API documentation at http://localhost:3000/docs

Changes in `apps/api/src` reload automatically. Stop the app with `Ctrl+C`.

To follow the API logs from another terminal, run `pnpm logs:api`.
