# Questionnaire Platform

React ecosystem monorepo for a questionnaire system.

## Apps

- `apps/admin`: questionnaire back office for dashboard, survey management, and response analytics.
- `apps/answer`: responsive respondent app for PC and H5/PWA.

## Packages

- `packages/ui`: shadcn-style shared React UI primitives.
- `packages/survey-core`: survey schema, sample data, validation, and scoring helpers.
- `packages/config`: shared Tailwind preset.

## Mini Program Strategy

The first implementation uses one responsive answer app for PC and H5. The survey schema and render model live in `packages/survey-core`, so a later Taro or uni-app mini program can reuse the domain layer without coupling to browser-only APIs.

## Commands

```bash
pnpm install
pnpm dev:admin
pnpm dev:answer
pnpm build
pnpm typecheck
```
