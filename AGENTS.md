# BindWorks Home Assignment - a Simple ToDo App

## Project Overview

Vaším úkolem je vytvořit webovou todo aplikaci. Uživatel se musí umět zaregistrovat, přihlásit a odhlásit. Po přihlášení vidí jen své vlastní úkoly. Úkoly jde vytvářet, upravovat, označovat jako hotové a mazat. Každý úkol má text, prioritu (nízká, střední, vysoká) a volitelný termín splnění. Úkoly po termínu musí být v seznamu poznat. Seznam jde filtrovat podle priority a stavu a
prohledávat podle textu. Nad seznamem je jednoduchý přehled: celkem, aktivní, hotové a po termínu. Technologie si zvolte sami. Data ale musí být uložená v relační databázi. Prosím používejte pnpm a LTS Node.

Aplikace i databáze musí běžet v kontejnerech. Jak je postavíte a spustíte, je na vás. V README popište, jak projekt spustit, jaká technická rozhodnutí jste udělali a proč. Hodnotíme hlavně strukturu a čitelnost kódu, bezpečnost, práci s databází a chování aplikace při chybách. Vzhled je druhořadý. Řešení odevzdejte jako odkaz na git repozitář s průběžnou historií commitů.

## Execution Plan
We will follow the Execution Plan defined @PLAN.md step by step with me reviewing at every step

## Project Structure & Architecture

- We're only running this app locally, all wrapped up in docker containers orchestrated by docker-compose.yml
- pnpm workspaces monorepo with turbo as the task runner
- packages directory contains code shared by the apps and reused across the codebase. Packages export TypeScript source directly (no build step) and the apps consume them as workspace dependencies
- packages/domain is domain related code - mainly zod schemas, types and domain helpers shared across the codebase
- packages/utils are shared domain agnostic helpers
- apps/api is the Fastify API
- apps/api is communicating to a postgres database set up through docker-compose.yml
- apps/frontend is Next.js frontend

## Development Guidelines
- Don't comment where not necessary
- Avoid abbreviations in naming as much as possible. The names of variables & functions should be self-explanatory
- database tables and columns use snake_case, the code uses camelCase
- Avoid jumping to conclusions. Back everything with numbers / tests or so. Where not possible or not viable or relevant, don't hide it, tell me
- Use the latest packages. Use context7 for the latest docs. Before stating anything about a third-party device or API, read the vendor's whole documentation.
- Keep the functions pure wherever possible. Try avoiding object mutation as much as possible (with exceptions such as array.push in for loops). Avoid functions with side effects. To achieve that, use the modern JavaScript APIs such as .toSorted() rather than .sort(), etc.
- Avoid large function complexities unless atomicity is essential. Where possible and relevant, decompose bigger functions into smaller reusable pieces. Avoid nested ternaries.
- Always ask before database schema change or dependency install
- Don't commit changes, always let me review
- Commit directly to main (no feature branches or worktrees), in small commits - one per reviewed To-Do from PLAN.md
- Use pnpm
- Linting with ESLint, formatting with Prettier

# Commands

# Other
- Treat this (and all AGENTS.md) as a "living document". We'll be modifying it during the developments, always ask before proposing any modification.
