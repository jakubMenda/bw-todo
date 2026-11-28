# BindWorks Home Assignment - a Simple ToDo App

## Project Overview

Vaším úkolem je vytvořit webovou todo aplikaci. Uživatel se musí umět zaregistrovat, přihlásit a odhlásit. Po přihlášení vidí jen své vlastní úkoly. Úkoly jde vytvářet, upravovat, označovat jako hotové a mazat. Každý úkol má text, prioritu (nízká, střední, vysoká) a volitelný termín splnění. Úkoly po termínu musí být v seznamu poznat. Seznam jde filtrovat podle priority a stavu a
prohledávat podle textu. Nad seznamem je jednoduchý přehled: celkem, aktivní, hotové a po termínu. Technologie si zvolte sami. Data ale musí být uložená v relační databázi. Prosím používejte pnpm a LTS Node.

Aplikace i databáze musí běžet v kontejnerech. Jak je postavíte a spustíte, je na vás. V README popište, jak projekt spustit, jaká technická rozhodnutí jste udělali a proč. Hodnotíme hlavně strukturu a čitelnost kódu, bezpečnost, práci s databází a chování aplikace při chybách. Vzhled je druhořadý. Řešení odevzdejte jako odkaz na git repozitář s průběžnou historií commitů.

## Execution Plan

We will follow the Execution Plan defined @PLAN.md step by step with me reviewing at every step

## Project Structure & Architecture

- We're only running this app locally, all wrapped up in docker containers orchestrated by docker-compose.yml
- The containers are a dev setup with hot reload (source mounted into the containers)
- Node 26.13.1 (LTS), run inside the Docker containers. The version is pinned in the Dockerfiles and in .nvmrc
- pnpm workspaces monorepo with turbo as the task runner. pnpm version is pinned through the `packageManager` field in the root package.json (corepack is not shipped with Node 26, so pnpm is installed explicitly in the Dockerfiles)
- packages directory contains code shared by the apps and reused across the codebase. Packages export TypeScript source directly (no build step) and the apps consume them as workspace dependencies. TypeScript is executed through tsx
- packages/domain is domain related code - mainly zod schemas, types and domain helpers shared across the codebase
- packages/utils are shared domain agnostic helpers
- apps/api is the Fastify API, running on localhost:3000. All API routes are prefixed with /api (docs at /api/docs), so the paths the browser sees through the frontend rewrite match the API paths (needed for the refresh token cookie path)
- apps/api is communicating to a postgres database set up through docker-compose.yml
- Database migrations run in a separate one-off docker-compose service before the API starts
- apps/frontend is Next.js frontend, running on localhost:3001. It reaches the API through a Next.js rewrite rule, so the browser only talks to a single origin (no CORS)
- ESLint uses a common shared config (packages/eslint-config) which the apps extend

## Development Guidelines

- Don't comment where not necessary
- Avoid abbreviations in naming as much as possible. The names of variables & functions should be self-explanatory. Exceptions are well-established abbreviations such as `app` and `config`
- database tables and columns use snake_case, the code uses camelCase
- Avoid jumping to conclusions. Back everything with numbers / tests or so. Where not possible or not viable or relevant, don't hide it, tell me
- Use the latest packages. Use context7 for the latest docs. Before stating anything about a third-party device or API, read the relevant parts of the vendor's documentation, and say explicitly when the coverage was only partial.
- Keep the functions pure wherever possible. Try avoiding object mutation as much as possible (with exceptions such as array.push in for loops). Avoid functions with side effects. To achieve that, use the modern JavaScript APIs such as .toSorted() rather than .sort(), etc.
- Avoid large function complexities unless atomicity is essential. Where possible and relevant, decompose bigger functions into smaller reusable pieces. Avoid nested ternaries.
- Don't put function calls (especially awaited ones) directly into conditions. Assign the result to a well-named constant first and use that in the condition (e.g. `const isPasswordValid = await verifyPassword(...)` then `if (!isPasswordValid)`)
- Always ask before database schema change or dependency install
- Never commit on your own. After I review and approve a To-Do, either I commit it or I explicitly ask you to
- Commit directly to main (no feature branches or worktrees), in small commits - one per reviewed To-Do from PLAN.md
- Use pnpm
- Linting with ESLint, formatting with Prettier

# Commands

- `pnpm dev` - create missing .env files (`pnpm prepare:env`), then build and start all containers with hot reload
- `pnpm prepare:env` - create the missing .env files from their .env.example templates (never overwrites existing ones, generates JWT_SECRET)
- `pnpm logs:api` - follow the API container logs
- `pnpm format` / `pnpm format:check` - format / check formatting with Prettier
- `pnpm logs:frontend` - follow the frontend container logs
- `docker compose exec api pnpm turbo run lint check-types --filter="@bw-todo/api..."` - lint and type check the API and the packages it uses. Each container only has its own app's dependencies installed, so always scope turbo with `--filter` (`lint:fix` works the same way)
- `docker compose exec frontend pnpm turbo run lint check-types --filter="@bw-todo/frontend..."` - the same for the frontend
- `docker compose exec api pnpm test` - run the tests inside the running API container
- `pnpm db:generate --name=<migration_name>` - generate a new migration from the drizzle schema changes
- `pnpm db:migrate` - apply pending migrations (also runs automatically on `pnpm dev` through the `migrate` service)

# Other

- Treat this (and all AGENTS.md) as a "living document". We'll be modifying it during the developments, always ask before proposing any modification.
