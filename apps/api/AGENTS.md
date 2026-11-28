# API

## Architecture & main packages

- The main technology is Fastify (Typescript), run through tsx (watch mode in the dev container)
- The authentication is handled through a JWT token with a refresh strategy
- Use vitest as test runner
- zod for parsing (but keep in mind that most of the schemas will probably live under packages/domain)
- drizzle
- date-fns
- dotenv
- @fastify/swagger
- @fastify/swagger-ui

## Development Guidelines

- Do separate data layer (repositories for data managing) and logical layer as much as possible (& viable)
- Separate async calls from the business logic where possible & viable so that (1) the business logic is easily testable and (2) Error in third party call or something similar can be easily recognized
- The changes to drizzle schema should be then handled by migrations (auto-generated where possible)
- Data layer should be handled through repository pattern - let's create a repositories with "generic-enough" methods and only inject repositories into the endpoints. Don't use drizzle directly in endpoints. "generic-enough" means that ideally, where possible, the methods should be reusable, not one-time use. Whatever uses the repository methods should be unaware of how the data is actually stored in database - so for instance snake_case to camelCase should be handled in the repository and the usage should only use the types specified in domain package (and returned from repository)
- the table names are singular (eg user rather than users)
- Use gitignored .env for secrets and environment specific variables (like database credentials)
