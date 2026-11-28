# Frontend

## Architecture & main packages

- Next.js (Typescript), running on localhost:3001
- API calls go through a Next.js rewrite rule to the API, so the browser stays same-origin (no CORS)
- shadcn/ui
- tailwind
- tanstack-react-query
- date-fns
- zod (but keep in mind that most of the schemas will probably live under packages/domain)

## Development Guidelines

- Use the listed libs where relevant (for instance use date-fns whenever working with dates, rather than using native JS Date API)
- Use gitignored .env for secrets and environment specific variables (like API base URL)
