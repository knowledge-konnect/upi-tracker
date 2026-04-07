# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### UPI Tracker (Mobile App - Expo)
- **Directory**: `artifacts/spendsense/`
- **Purpose**: Privacy-first expense tracking via SMS reading (India-focused, UPI/bank SMS)
- **No backend** — all data stored locally with AsyncStorage
- **Screens**: Splash → Onboarding (2 slides) → Permission → Home (Dashboard) → Transactions → Settings
- **Key files**:
  - `contexts/TransactionContext.tsx` — global transaction state + AsyncStorage persistence
  - `contexts/OnboardingContext.tsx` — onboarding/permission state
  - `utils/smsParser.ts` — SMS parsing logic for UPI/bank messages (+ sample data)
  - `components/TransactionCard.tsx`, `StatCard.tsx`, `EmptyState.tsx` — shared UI
  - `constants/colors.ts` — emerald green (#10B981) fintech theme

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
