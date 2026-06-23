# Questionnaire Platform

React ecosystem monorepo for a questionnaire system.

## Apps

- `apps/admin`: questionnaire back office for dashboard, survey management, and response analytics.
- `apps/answer`: responsive respondent app for PC and H5/PWA.
- `apps/miniapp`: Taro React shell for WeChat Mini Program.

## Packages

- `packages/ui`: shadcn-style shared React UI primitives.
- `packages/survey-core`: survey schema, sample data, validation, and scoring helpers.
- `packages/config`: shared Tailwind preset.

## Mini Program Strategy

The PC/H5 answer app uses one responsive React implementation. The mini program uses a separate Taro React shell and reuses `packages/survey-core` for schema, validation, progress, and sample data. This keeps browser-only DOM components out of the mini program while avoiding duplicate survey business logic.

## Commands

```bash
pnpm install
pnpm dev:admin
pnpm dev:answer
pnpm dev:miniapp
pnpm build
pnpm typecheck
```

## Preview Mini Program

```bash
pnpm dev:miniapp
```

Then open `apps/miniapp` in WeChat DevTools. The generated mini program output is `apps/miniapp/dist`, and `project.config.json` already points `miniprogramRoot` to that folder.
