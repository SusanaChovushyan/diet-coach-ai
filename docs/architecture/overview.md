## System Structure

Browser → Next.js (apps/web)
↓
API Routes (/api/\*)
↓
Prisma ORM
↓
PostgreSQL DB

## Why Monorepo

Shared types between frontend and API, one install/lint/CI run, and an easy path to split apps later if needed.

## Data Flow

User action triggers a UI event.
UI calls a Next.js API route (`/api/*`).
API route validates input and runs a Prisma query.
Prisma reads/writes PostgreSQL.
API returns a JSON response.
UI updates from the response.

## Key Architecture Decisions

| Decision        | Choice         | Reason                    |
| --------------- | -------------- | ------------------------- |
| API layer       | Next.js routes | No separate server needed |
| ORM             | Prisma         | Type-safe, great DX       |
| Auth (planned)  | NextAuth.js    | Simple, Next.js native    |
| Styling         | Tailwind CSS   | Fast, no CSS files        |
| Package manager | pnpm           | Fast, workspace support   |
