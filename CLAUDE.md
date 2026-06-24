# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`questionnaire-platform` is a pnpm + React monorepo for a questionnaire/survey system. It ships three apps that share survey business logic and UI primitives through internal packages.

## Commands

Package manager is **pnpm 10** (see `packageManager` field). Use `pnpm`, not npm/yarn.

```bash
pnpm install            # bootstrap workspace

pnpm dev                # run admin (5173) + answer (5174) in parallel
pnpm dev:admin          # admin only
pnpm dev:answer         # answer only
pnpm dev:miniapp        # Taro weapp build --watch (open apps/miniapp in WeChat DevTools)
pnpm build:miniapp      # one-off Taro weapp build

pnpm build              # build every workspace package (pnpm -r build)
pnpm typecheck          # tsc across all packages (pnpm -r typecheck)
pnpm lint               # eslint across all packages (pnpm -r lint)
```

Per-package scripts run via filter, e.g. `pnpm --filter @questionnaire/admin typecheck`. There is **no test runner configured** in this repo yet.

## Architecture

### Workspace layout (`pnpm-workspace.yaml`: `apps/*`, `packages/*`)

Apps:
- `apps/admin` (`@questionnaire/admin`) — Vite + React 18 back office: dashboard, survey management, response analytics.
- `apps/answer` (`@questionnaire/answer`) — Vite + React 18 responsive respondent app for PC and H5/PWA.
- `apps/miniapp` (`@questionnaire/miniapp`) — **Taro 4 React** shell targeting WeChat Mini Program (webpack5 compiler).

Packages:
- `packages/survey-core` (`@questionnaire/survey-core`) — framework-agnostic, **DOM-free** survey domain logic. The single source of truth for survey schema and behavior shared by all three apps.
- `packages/ui` (`@questionnaire/ui`) — shadcn-style React UI primitives (button, card, input, badge, progress, etc.). Browser/DOM components.
- `packages/admin-ui` (`@questionnaire/admin-ui`) — higher-level admin composites (`admin-shell`, `page`, `resource-table`) built on top of `@questionnaire/ui`.
- `packages/config` (`@questionnaire/config`) — shared Tailwind preset, exported as `@questionnaire/config/tailwind`.

Internal packages are consumed as `workspace:*` and resolved **straight from `src/`** (their `main`/`types`/`exports` point to `./src/index.ts`, no prebuild needed for dev). The `build`/`typecheck` scripts run `tsc` per package.

### Key architectural decision: mini program code sharing

The PC/H5 answer experience is **one responsive React implementation** (`apps/answer`). The mini program is a **separate Taro React shell** (`apps/miniapp`) rather than a fork of the answer app. Both reuse `packages/survey-core` for schema, validation, completion/progress, scoring, and sample data. This keeps browser-only DOM components (`@questionnaire/ui`, which the miniapp does **not** depend on) out of the mini program while avoiding duplicated survey business logic. When adding survey behavior, put platform-agnostic logic in `survey-core` so all three apps inherit it; keep DOM/JSX rendering in the per-app layer.

### survey-core domain model

`packages/survey-core/src` is the contract every app builds against:
- `types.ts` — `Survey`, `SurveyQuestion` (discriminated union: `single | multiple | text | rating`), `SurveyAnswers`, `SurveySubmission`, `ValidationError`, `SurveyStatus`. A survey carries `channel: Array<"pc" | "h5" | "miniapp">`.
- `validation.ts` — `validateSurveyAnswers`, `getCompletionPercent`.
- `analytics.ts` — `summarizeSurveys`, `statusLabel`.
- `sample-data.ts` — `surveys` mock dataset (no backend yet; apps render from this).

### Styling

Tailwind CSS 3 with a shared preset in `packages/config`. The preset defines theme colors as CSS variables (`--primary`, `--background`, etc.), so apps drive light/dark and theming via CSS vars. Each app's `tailwind.config.ts` extends the preset and must list cross-package `content` globs (e.g. admin scans `../../packages/admin-ui/src` and `../../packages/ui/src`) so utility classes used inside shared packages are not purged. The miniapp uses Taro's own styling (LESS) and does not use the web Tailwind setup.

## Conventions

- **TypeScript strict** everywhere (`tsconfig.base.json`: `strict`, `moduleResolution: "Bundler"`, `noEmit`, `jsx: react-jsx`). Apps/packages extend this base.
- Flat ESLint config (`eslint.config.js`) with `typescript-eslint` recommended. Unused vars are an **error** unless prefixed with `_` (`argsIgnorePattern`/`varsIgnorePattern: "^_"`).
- Code style in this repo uses single quotes (ESLint `@stylistic/quotes: single`) and no semicolons.
- `.omx`, `.CLAUDE.md`, `.AGENT.md` are gitignored.

## Gotchas

- **`enhanced-resolve` is pinned to `5.22.0`** via `pnpm.overrides` in the root `package.json`. Do not bump or remove it. Taro 4.2's `@tarojs/webpack5-prebundle` passes `roots` to `enhanced-resolve` as a string, but `enhanced-resolve >= 5.23.0` calls `roots.map(...)` and throws `TypeError: options.roots.map is not a function`. The error is non-fatal (Taro skips prebundle and the build still succeeds), but it disables the second-compile cache. `5.22.0` satisfies both webpack (`^5.10.0`) and Taro (`^5.16.0`). Verify with `pnpm build:miniapp` after any dependency change.
