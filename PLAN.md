# Execution Plan

## Brief

Read this as a To-Do list. We'll move through this and execute one by one, with each point being reviewed & tested by me. Only then check it and move on.

Please do ask if anything feels vague or ambiguous. Whether any non-trivial architecture decision needs to be made, consult it with me.

## To-Dos

- [x] Set up the monorepo skeleton (root package.json with pinned pnpm, pnpm-workspace.yaml, turbo.json, .gitignore, .nvmrc with Node 26.13.1, base tsconfig) and global Prettier
- [x] (API) Set up API with Fastify. The API should run on localhost:3000 and only have one unprotected endpoint at this point - GET /health. Let's set up swagger so that the endpoint is callable from browser. All through a docker-compose file with this API as a sole container so far.
- [x] (API) Set up global logging - structured logging through Fastify's built-in pino logger, human-readable output in development (pino-pretty), request logging with a request id (also returned in a response header) and redaction of sensitive data (Authorization header, cookies, passwords, tokens).
- [x] Set up a common shared ESLint config, extend it in the API and add commands to run to check & format code. Unused variables are reported as an error.
- [x] (API) Set up vitest and test the health EP
- [x] Set up the local postgres database in docker-compose.yml and hook it up from the API using drizzle. Add a new pnpm script for running the drizzle migrations and a separate one-off docker-compose service that runs them before the API starts.
- [x] (API) Add first database table through drizzle schema & migration - a user. It should contain id, email, password_hash and created_at timestamp.
- [x] (API) Let's implement JWT authentication with refresh strategy. I want the refresh token to be long lived (say 7 days) but the auth token should only live for 5 minutes. Implement the new refresh_token table with all its requirements (id, reference to user, token_hash, timestamps, etc.). Let me approve the schema before creating. Let's create five new endpoints - POST /api/auth/sign-up, POST /api/auth/sign-in, POST /api/auth/refresh-token, POST /api/auth/sign-out and protected GET /api/users/me. /users/me (or anything returning user) should never return the hashed password. That should be handled in repository (so the domain user is only always without password). You probably get the point. Do ask if anything is not clear enough. Furthermore, I want both tokens to be set as a cookie; but be aware of possible CSRF - set SameSite=Strict on both cookies. Both cookies are HttpOnly, and the refresh token cookie is scoped to Path=/api/auth so it's only sent to the refresh and sign-out endpoints. Protected routes throw 401 (which is then handled by frontend and the token gets refreshed). The token should encode basic user data and we should be able to decode and use the data in protected requests easily. Needless to say, the data layer is handled through drizzle UserRepository.
- [x] (API) Add tasks to the schema with all relevant columns - id, name, description, priority, optional due_date, done status, timestamps, etc... Create a drizzle repository for tasks with relevant methods and then all relevant /tasks endpoints (all protected) - POST /, GET / (fetches tasks for a given user only), GET /:id (if the task is not my, throw 404 not 403 nor 401), PATCH /:id and DELETE /:id (similarly with the 404). The list (GET /) should be paginated and must include a filter for status (three enum values - ACTIVE, EXPIRED, DONE which maps accordingly to the tasks with the relevant dates filled or empty in the database). Priority will be the next filter (enum - LOW, MEDIUM, HIGH) and it must be searchable by text (use ILIKE).
- [ ] (API) Add rate limiting to the authentication endpoints (sign-in, sign-up, refresh-token) with @fastify/rate-limit to slow down brute-force and credential stuffing attempts.
      ... To be continued
