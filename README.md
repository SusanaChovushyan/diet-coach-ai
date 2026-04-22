# Diet & Habit Coach

A simple app to log meals and flag diet-related habits.

## What It Does

People struggle to track eating habits and spot patterns that lead to poor choices. This app makes it easy to log meals and record “bad habit” events in one place. It’s built for individuals who want quick, low-friction tracking without complex setup. The goal is clarity: what happened, when, and how often.

## Tech Stack

| Layer    | Technology                       |
| -------- | -------------------------------- |
| Frontend | Next.js 14, TypeScript, Tailwind |
| Database | PostgreSQL + Prisma              |
| Monorepo | pnpm workspaces                  |
| CI       | GitHub Actions                   |

## Folder Structure

apps/
web/ → Next.js frontend + API routes
packages/
shared/ → Shared types and utilities
docs/ → Project documentation
prisma/ → Schema and migrations (inside apps/web)

## Local Setup

1. Clone the repo
2. `cp .env.example .env`
3. Fill in `DATABASE_URL` and `NEXTAUTH_SECRET`
4. `pnpm install`
5. `pnpm prisma migrate dev`
6. `pnpm prisma db seed`
7. `pnpm dev` → runs at `http://localhost:3000`

## Available Scripts

| Script               | What it does                        |
| -------------------- | ----------------------------------- |
| `pnpm dev`           | Start Next.js dev server            |
| `pnpm build`         | Build all apps                      |
| `pnpm lint`          | Run ESLint across workspace         |
| `pnpm typecheck`     | Run `tsc --noEmit` across workspace |
| `pnpm test`          | Run tests (placeholder for now)     |
| `pnpm prisma studio` | Open Prisma visual DB browser       |

## Environment Variables

See `.env.example` for all required variables.
Required before first run:

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`

## CI Status

![CI](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/ci.yml/badge.svg)
