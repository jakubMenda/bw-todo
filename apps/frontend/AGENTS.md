# Frontend

## Architecture & main packages
- Next.js (Typescript)
- shadcn/ui
- tailwind
- tanstack-react-query
- date-fns
- zod (but keep in mind that most of the schemas will probably live under packages/domain)

## Development Guidelines
- Use the listed libs where relevant (for instance use date-fns whenever working with dates, rather than using native JS Date API)
- Use gitignored .env for secrets and environment specific variables (like API base URL)