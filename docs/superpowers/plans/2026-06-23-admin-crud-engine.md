# Admin CRUD 引擎 + 模型/问卷管理 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 admin 中落地一个适配本仓库技术栈的 schema 驱动 CRUD 引擎，并用它实现「模型厂商管理 → 模型管理 → 问卷列表」三个列表 CRUD 页，全部经 mock-api + MSW 走 HTTP。

**Architecture:** 数据层在 `@questionnaire/mock-api` 用纯内存数组模拟后端（厂商/模型/问卷的增删改查），经 `apps/admin/src/mocks/handlers.ts` 暴露成 REST，`admin-api.ts` 提供调用函数。表现层在 `@questionnaire/admin-ui` 新增 `schema-crud/` 引擎（吃一份 schema → 渲染搜索栏+表格+新建/编辑弹窗+行操作），三个页面只写 schema。

**Tech Stack:** React 18 + TypeScript strict + `@questionnaire/ui`(radix) + `@questionnaire/admin-ui` + `useAdminQuery`(手写) + `msw` + Vite。**不使用** react19 / tanstack / react-query / zod / react-hook-form。

## Global Constraints

- React `^18.3.1`，禁止引入 `@integration/*`、tanstack、react-query、zod、react-hook-form。
- 代码风格：**双引号、无分号**（与现有 admin 源一致）。注意 admin app 内现有文件用的是**单引号+分号**——逐文件跟随被改文件的既有风格；新建文件用双引号无分号（仓库 CLAUDE.md 约定）。修改既有文件时**保持该文件原风格**。
- TypeScript strict；未使用变量是 error，除非 `_` 前缀。
- 无 test runner：每个任务的验证 = `pnpm --filter <pkg> typecheck` + `pnpm lint`，集成任务追加 `pnpm build` 或手动走查。**不写单元测试**（仓库现状无 runner，spec §6 已决定）。
- HTTP 包络统一 `{ code: 0, message: 'ok', data }`；业务失败返回非 0 `code` + `message`。
- mock-api 的 `SurveyStatus = 'running' | 'ended' | 'draft'`（admin 后台口径），本轮不与 survey-core 统一。
- 提交信息格式：`<type>: <desc>`，类型 feat/fix/refactor/docs/chore。无 Co-Authored-By（全局已禁用）。

---

## 文件结构总览

**新建（mock-api）**
- `packages/mock-api/src/model-types.ts` — `ModelVendor` / `LibraryModel` 类型
- `packages/mock-api/src/model-data.ts` — 厂商 + 模型种子数据
- `packages/mock-api/src/vendor-service.ts` — 厂商 CRUD
- `packages/mock-api/src/model-service.ts` — 模型 CRUD
- `packages/mock-api/src/survey-service.ts` — 问卷 CRUD（list 查询 + 写操作）

**修改（mock-api）**
- `packages/mock-api/src/index.ts` — 追加导出

**新建（ui）**
- `packages/ui/src/toast.tsx` — 极简 Toast + `useToast`

**修改（ui）**
- `packages/ui/src/index.ts` — 导出 toast

**新建（admin-ui 引擎）**
- `packages/admin-ui/src/schema-crud/schema-types.ts`
- `packages/admin-ui/src/schema-crud/format.tsx`
- `packages/admin-ui/src/schema-crud/crud-form-dialog.tsx`
- `packages/admin-ui/src/schema-crud/crud-search-bar.tsx`
- `packages/admin-ui/src/schema-crud/crud-table.tsx`
- `packages/admin-ui/src/schema-crud/schema-crud-page.tsx`
- `packages/admin-ui/src/schema-crud/index.ts`

**修改（admin-ui）**
- `packages/admin-ui/src/index.ts` — 导出 schema-crud

**修改（admin app）**
- `apps/admin/src/mocks/handlers.ts` — 三资源 REST 处理器
- `apps/admin/src/services/admin-api.ts` — 端点 + 调用函数
- `apps/admin/src/features/surveys/surveys-page.tsx` — 改为引擎驱动
- `apps/admin/src/router/index.tsx` — 新增模型路由
- `apps/admin/src/layouts/admin-layout.tsx` — 新增「管理员」导航分组

**新建（admin app 页面）**
- `apps/admin/src/features/models/model-vendors-page.tsx`
- `apps/admin/src/features/models/models-page.tsx`

---

## Task 1: mock-api 模型厂商类型 + 种子 + 厂商 service

**Files:**
- Create: `packages/mock-api/src/model-types.ts`
- Create: `packages/mock-api/src/model-data.ts`
- Create: `packages/mock-api/src/vendor-service.ts`
- Modify: `packages/mock-api/src/index.ts`

**Interfaces:**
- Produces:
  - `type ModelVendor = { id: string; name: string; slug: string; description?: string; enabled: boolean; sort: number; createdAt: string }`
  - `type LibraryModel = { id: string; name: string; vendorId: string; enabled: boolean; sort: number; createdAt: string }`
  - `type VendorQuery = { keyword?: string; enabled?: string; page?: number; pageSize?: number }`
  - `listVendors(query?: VendorQuery): PageResult<ModelVendor>`
  - `createVendor(input: Partial<ModelVendor>): ModelVendor`
  - `updateVendor(id: string, input: Partial<ModelVendor>): ModelVendor`
  - `removeVendor(id: string): void`  // 厂商下有模型时 throw Error('该厂商下仍有模型，无法删除')
  - 导出可变数组 `vendors: ModelVendor[]`、`libraryModels: LibraryModel[]`（供 model-service 共享内存）

- [ ] **Step 1: 写类型文件**

`packages/mock-api/src/model-types.ts`:
```ts
export type ModelVendor = {
  id: string
  name: string
  slug: string
  description?: string
  enabled: boolean
  sort: number
  createdAt: string
}

export type LibraryModel = {
  id: string
  name: string
  vendorId: string
  enabled: boolean
  sort: number
  createdAt: string
}

export type VendorQuery = {
  keyword?: string
  enabled?: string
  page?: number
  pageSize?: number
}

export type LibraryModelQuery = {
  keyword?: string
  vendorId?: string
  enabled?: string
  page?: number
  pageSize?: number
}
```

- [ ] **Step 2: 写种子数据**

`packages/mock-api/src/model-data.ts`（厂商 + 模型，模型名取自配置原型 LIB）:
```ts
import type { LibraryModel, ModelVendor } from "./model-types"

export const vendors: ModelVendor[] = [
  { id: "v-anthropic", name: "Anthropic", slug: "anthropic", description: "Claude 系列", enabled: true, sort: 1, createdAt: "2026-06-20" },
  { id: "v-openai", name: "OpenAI", slug: "openai", description: "GPT 系列", enabled: true, sort: 2, createdAt: "2026-06-20" },
  { id: "v-google", name: "Google", slug: "google", description: "Gemini 系列", enabled: true, sort: 3, createdAt: "2026-06-20" },
  { id: "v-deepseek", name: "DeepSeek", slug: "deepseek", description: "DeepSeek 系列", enabled: true, sort: 4, createdAt: "2026-06-20" },
  { id: "v-zhipu", name: "智谱", slug: "zhipu", description: "GLM 系列", enabled: true, sort: 5, createdAt: "2026-06-20" },
  { id: "v-ali", name: "阿里巴巴", slug: "ali", description: "Qwen 系列", enabled: true, sort: 6, createdAt: "2026-06-20" },
  { id: "v-moonshot", name: "Moonshot", slug: "moonshot", description: "Kimi 系列", enabled: true, sort: 7, createdAt: "2026-06-20" },
  { id: "v-minimax", name: "MiniMax", slug: "minimax", description: "MiniMax 系列", enabled: true, sort: 8, createdAt: "2026-06-20" }
]

const seed: Array<[vendorId: string, names: string[]]> = [
  ["v-anthropic", ["claude-opus-4-8", "claude-opus-4-7", "claude-sonnet-4-6", "claude-haiku-4-5", "claude-fable-5"]],
  ["v-openai", ["gpt-5.4", "gpt-5.3-chat", "gpt-5.2", "gpt-4.1", "gpt-4o"]],
  ["v-google", ["gemini-3-pro-preview", "gemini-3-flash-preview", "gemini-2.5-pro", "gemini-2.5-flash"]],
  ["v-deepseek", ["deepseek-v4-pro", "deepseek-v4-flash", "deepseek-v3.1", "deepseek-v3", "deepseek-r1"]],
  ["v-zhipu", ["glm-5.1", "glm-5"]],
  ["v-ali", ["qwen3.7-max", "qwen3.7-plus", "qwen3.6-plus", "qwen3.5-plus", "qwen-plus"]],
  ["v-moonshot", ["kimi-k2.6", "kimi-k2.5"]],
  ["v-minimax", ["MiniMax-M2.5", "MiniMax-M2.1"]]
]

export const libraryModels: LibraryModel[] = seed.flatMap(([vendorId, names]) =>
  names.map((name, index) => ({
    id: `m-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name,
    vendorId,
    enabled: true,
    sort: index + 1,
    createdAt: "2026-06-20"
  }))
)
```

- [ ] **Step 3: 写厂商 service**

`packages/mock-api/src/vendor-service.ts`:
```ts
import { libraryModels, vendors } from "./model-data"
import type { ModelVendor, VendorQuery } from "./model-types"
import type { PageResult } from "./types"

let vendorSeq = vendors.length

const todayStr = (): string => new Date().toISOString().slice(0, 10)

const paginate = <T>(rows: T[], page = 1, pageSize = 10): PageResult<T> => {
  const start = (page - 1) * pageSize
  return { records: rows.slice(start, start + pageSize), total: rows.length, page, pageSize }
}

export const listVendors = (query: VendorQuery = {}): PageResult<ModelVendor> => {
  const keyword = query.keyword?.trim() ?? ""
  const filtered = vendors
    .filter(vendor => keyword.length === 0 || vendor.name.includes(keyword) || vendor.slug.includes(keyword))
    .filter(vendor => !query.enabled || query.enabled === "all" || String(vendor.enabled) === query.enabled)
    .sort((left, right) => left.sort - right.sort)
  return paginate(filtered, query.page, query.pageSize)
}

export const createVendor = (input: Partial<ModelVendor>): ModelVendor => {
  vendorSeq += 1
  const vendor: ModelVendor = {
    id: `v-${vendorSeq}`,
    name: input.name?.trim() ?? "未命名厂商",
    slug: input.slug?.trim() ?? `vendor-${vendorSeq}`,
    description: input.description?.trim() || undefined,
    enabled: input.enabled ?? true,
    sort: input.sort ?? vendors.length + 1,
    createdAt: todayStr()
  }
  vendors.push(vendor)
  return vendor
}

export const updateVendor = (id: string, input: Partial<ModelVendor>): ModelVendor => {
  const vendor = vendors.find(item => item.id === id)
  if (!vendor) throw new Error("厂商不存在")
  Object.assign(vendor, {
    name: input.name?.trim() ?? vendor.name,
    slug: input.slug?.trim() ?? vendor.slug,
    description: input.description?.trim() || undefined,
    enabled: input.enabled ?? vendor.enabled,
    sort: input.sort ?? vendor.sort
  })
  return vendor
}

export const removeVendor = (id: string): void => {
  if (libraryModels.some(model => model.vendorId === id)) {
    throw new Error("该厂商下仍有模型，无法删除")
  }
  const index = vendors.findIndex(item => item.id === id)
  if (index >= 0) vendors.splice(index, 1)
}
```

- [ ] **Step 4: 追加 index 导出**

在 `packages/mock-api/src/index.ts` 追加（保留既有行）：
```ts
export * from "./vendor-service"
export * from "./model-data"
export type * from "./model-types"
```

- [ ] **Step 5: 验证**

Run: `pnpm --filter @questionnaire/mock-api typecheck`
Expected: 无报错（Done）。

- [ ] **Step 6: Commit**

```bash
git add packages/mock-api/src/model-types.ts packages/mock-api/src/model-data.ts packages/mock-api/src/vendor-service.ts packages/mock-api/src/index.ts
git commit -m "feat: mock-api 模型厂商类型/种子/CRUD service"
```

---

## Task 2: mock-api 模型 service

**Files:**
- Create: `packages/mock-api/src/model-service.ts`
- Modify: `packages/mock-api/src/index.ts`

**Interfaces:**
- Consumes: `libraryModels`、`vendors`（Task 1）、`LibraryModel`、`LibraryModelQuery`、`PageResult`
- Produces:
  - `type LibraryModelRow = LibraryModel & { vendorName: string }`
  - `listLibraryModels(query?: LibraryModelQuery): PageResult<LibraryModelRow>`
  - `createLibraryModel(input: Partial<LibraryModel>): LibraryModel`
  - `updateLibraryModel(id: string, input: Partial<LibraryModel>): LibraryModel`
  - `removeLibraryModel(id: string): void`

- [ ] **Step 1: 写模型 service**

`packages/mock-api/src/model-service.ts`:
```ts
import { libraryModels, vendors } from "./model-data"
import type { LibraryModel, LibraryModelQuery } from "./model-types"
import type { PageResult } from "./types"

export type LibraryModelRow = LibraryModel & { vendorName: string }

let modelSeq = libraryModels.length

const todayStr = (): string => new Date().toISOString().slice(0, 10)

const vendorName = (vendorId: string): string =>
  vendors.find(vendor => vendor.id === vendorId)?.name ?? "—"

export const listLibraryModels = (query: LibraryModelQuery = {}): PageResult<LibraryModelRow> => {
  const keyword = query.keyword?.trim() ?? ""
  const page = query.page ?? 1
  const pageSize = query.pageSize ?? 10
  const filtered = libraryModels
    .filter(model => keyword.length === 0 || model.name.includes(keyword))
    .filter(model => !query.vendorId || query.vendorId === "all" || model.vendorId === query.vendorId)
    .filter(model => !query.enabled || query.enabled === "all" || String(model.enabled) === query.enabled)
    .sort((left, right) => left.sort - right.sort)
  const start = (page - 1) * pageSize
  return {
    records: filtered.slice(start, start + pageSize).map(model => ({ ...model, vendorName: vendorName(model.vendorId) })),
    total: filtered.length,
    page,
    pageSize
  }
}

export const createLibraryModel = (input: Partial<LibraryModel>): LibraryModel => {
  modelSeq += 1
  const model: LibraryModel = {
    id: `m-${modelSeq}`,
    name: input.name?.trim() ?? "未命名模型",
    vendorId: input.vendorId ?? vendors[0]?.id ?? "",
    enabled: input.enabled ?? true,
    sort: input.sort ?? libraryModels.length + 1,
    createdAt: todayStr()
  }
  libraryModels.push(model)
  return model
}

export const updateLibraryModel = (id: string, input: Partial<LibraryModel>): LibraryModel => {
  const model = libraryModels.find(item => item.id === id)
  if (!model) throw new Error("模型不存在")
  Object.assign(model, {
    name: input.name?.trim() ?? model.name,
    vendorId: input.vendorId ?? model.vendorId,
    enabled: input.enabled ?? model.enabled,
    sort: input.sort ?? model.sort
  })
  return model
}

export const removeLibraryModel = (id: string): void => {
  const index = libraryModels.findIndex(item => item.id === id)
  if (index >= 0) libraryModels.splice(index, 1)
}
```

- [ ] **Step 2: 追加 index 导出**

在 `packages/mock-api/src/index.ts` 追加：
```ts
export * from "./model-service"
```

- [ ] **Step 3: 验证**

Run: `pnpm --filter @questionnaire/mock-api typecheck`
Expected: Done，无报错。

- [ ] **Step 4: Commit**

```bash
git add packages/mock-api/src/model-service.ts packages/mock-api/src/index.ts
git commit -m "feat: mock-api 模型 CRUD service"
```

---

## Task 3: mock-api 问卷 service（list 查询 + 写操作）

**Files:**
- Create: `packages/mock-api/src/survey-service.ts`
- Modify: `packages/mock-api/src/index.ts`

**Interfaces:**
- Consumes: `surveys`(已存在于 `data.ts`，导出可变数组)、`SurveyRecord`、`SurveyStatus`、`PageResult`
- Produces:
  - `type SurveyQuery = { keyword?: string; status?: string; page?: number; pageSize?: number }`
  - `querySurveys(query?: SurveyQuery): PageResult<SurveyRecord>`
  - `createSurvey(input: { name: string; start?: string; end?: string }): SurveyRecord`
  - `updateSurvey(id: string, input: Partial<SurveyRecord>): SurveyRecord`
  - `removeSurvey(id: string): void`
  - `publishSurvey(id: string): SurveyRecord`  // period 为空 throw
  - `duplicateSurvey(id: string): SurveyRecord`

> 注：`data.ts` 现以 `export const surveys` 导出数组，可直接 push/splice 改内存。`period` 字段形如 `"2026-06-20 ~ 2026-07-10"`，新建时由 start/end 拼成。

- [ ] **Step 1: 写问卷 service**

`packages/mock-api/src/survey-service.ts`:
```ts
import { surveys } from "./data"
import type { PageResult, SurveyRecord, SurveyStatus } from "./types"

export type SurveyQuery = {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}

const STATUS_BY_LABEL: Record<string, SurveyStatus> = {
  进行中: "running",
  已结束: "ended",
  草稿: "draft"
}

let surveySeq = surveys.length

const todayStr = (): string => new Date().toISOString().slice(0, 10)

const toPeriod = (start?: string, end?: string): string => `${start || "—"} ~ ${end || "—"}`

export const querySurveys = (query: SurveyQuery = {}): PageResult<SurveyRecord> => {
  const keyword = query.keyword?.trim() ?? ""
  const page = query.page ?? 1
  const pageSize = query.pageSize ?? 10
  const status = query.status && query.status !== "all" ? STATUS_BY_LABEL[query.status] ?? query.status : ""
  const filtered = surveys
    .filter(survey => keyword.length === 0 || survey.name.includes(keyword))
    .filter(survey => status.length === 0 || survey.status === status)
  const start = (page - 1) * pageSize
  return { records: filtered.slice(start, start + pageSize), total: filtered.length, page, pageSize }
}

export const createSurvey = (input: { name: string; start?: string; end?: string }): SurveyRecord => {
  surveySeq += 1
  const survey: SurveyRecord = {
    id: `s-${surveySeq}`,
    name: input.name.trim(),
    period: toPeriod(input.start, input.end),
    status: "draft",
    participants: 0,
    createdAt: todayStr()
  }
  surveys.unshift(survey)
  return survey
}

export const updateSurvey = (id: string, input: Partial<SurveyRecord>): SurveyRecord => {
  const survey = surveys.find(item => item.id === id)
  if (!survey) throw new Error("问卷不存在")
  Object.assign(survey, {
    name: input.name?.trim() ?? survey.name,
    period: input.period ?? survey.period,
    status: input.status ?? survey.status
  })
  return survey
}

export const removeSurvey = (id: string): void => {
  const index = surveys.findIndex(item => item.id === id)
  if (index >= 0) surveys.splice(index, 1)
}

export const publishSurvey = (id: string): SurveyRecord => {
  const survey = surveys.find(item => item.id === id)
  if (!survey) throw new Error("问卷不存在")
  if (survey.period.includes("—")) throw new Error("请先设置完整调研周期再发布")
  survey.status = "running"
  return survey
}

export const duplicateSurvey = (id: string): SurveyRecord => {
  const source = surveys.find(item => item.id === id)
  if (!source) throw new Error("问卷不存在")
  surveySeq += 1
  const copy: SurveyRecord = {
    id: `s-${surveySeq}`,
    name: `${source.name}（副本）`,
    period: "— ~ —",
    status: "draft",
    participants: 0,
    createdAt: todayStr()
  }
  const index = surveys.findIndex(item => item.id === id)
  surveys.splice(index + 1, 0, copy)
  return copy
}
```

- [ ] **Step 2: 确认 `data.ts` 的 surveys 含 id 且为可变导出**

Run: `grep -n "export const surveys" packages/mock-api/src/data.ts`
Expected: 命中 `export const surveys: SurveyRecord[] = [` —— 已是可变数组，无需改。

- [ ] **Step 3: 追加 index 导出**

在 `packages/mock-api/src/index.ts` 追加：
```ts
export * from "./survey-service"
```

- [ ] **Step 4: 验证**

Run: `pnpm --filter @questionnaire/mock-api typecheck`
Expected: Done。

- [ ] **Step 5: Commit**

```bash
git add packages/mock-api/src/survey-service.ts packages/mock-api/src/index.ts
git commit -m "feat: mock-api 问卷查询/写操作 service"
```

---

## Task 4: MSW 处理器 + admin-api 调用函数（三资源）

**Files:**
- Modify: `apps/admin/src/mocks/handlers.ts`
- Modify: `apps/admin/src/services/admin-api.ts`

**Interfaces:**
- Consumes: Task 1-3 全部 service 函数；`request`（已支持 `method`/`body`）。
- Produces（admin-api，供页面/引擎调用）：
  - 厂商：`fetchVendors(query, config)` / `createVendorApi(input)` / `updateVendorApi(id, input)` / `removeVendorApi(id)`
  - 模型：`fetchLibraryModels(query, config)` / `createModelApi(input)` / `updateModelApi(id, input)` / `removeModelApi(id)`
  - 问卷：`fetchSurveyPage(query, config)` / `createSurveyApi(input)` / `updateSurveyApi(id, input)` / `removeSurveyApi(id)` / `publishSurveyApi(id)` / `duplicateSurveyApi(id)`
  - 类型 re-export：`ModelVendor` / `LibraryModelRow` / `SurveyRecord`
  - 端点常量补充到 `ADMIN_ENDPOINTS`

> 现有文件 `handlers.ts` / `admin-api.ts` 用**单引号 + 分号**，本任务跟随该风格。

- [ ] **Step 1: admin-api 追加端点 + 函数**

在 `apps/admin/src/services/admin-api.ts` 的 `ADMIN_ENDPOINTS` 对象追加：
```ts
  modelVendors: '/model-vendors',
  models: '/models',
  surveyCreate: '/surveys',
```
在文件末尾（导出区上方）追加调用函数（注意 `request` 支持 `method`/`body`/`params`）：
```ts
import type { LibraryModelRow, ModelVendor } from '@questionnaire/mock-api';

export function fetchVendors(query: Record<string, unknown>, config: RequestConfig = {}): Promise<PageResult<ModelVendor>> {
  return request({ url: ADMIN_ENDPOINTS.modelVendors, params: query, signal: config.signal });
}
export function createVendorApi(input: Partial<ModelVendor>): Promise<ModelVendor> {
  return request({ url: ADMIN_ENDPOINTS.modelVendors, method: 'POST', body: input });
}
export function updateVendorApi(id: string, input: Partial<ModelVendor>): Promise<ModelVendor> {
  return request({ url: `${ADMIN_ENDPOINTS.modelVendors}/${id}`, method: 'PUT', body: input });
}
export function removeVendorApi(id: string): Promise<void> {
  return request({ url: `${ADMIN_ENDPOINTS.modelVendors}/${id}`, method: 'DELETE' });
}

export function fetchLibraryModels(query: Record<string, unknown>, config: RequestConfig = {}): Promise<PageResult<LibraryModelRow>> {
  return request({ url: ADMIN_ENDPOINTS.models, params: query, signal: config.signal });
}
export function createModelApi(input: Partial<LibraryModelRow>): Promise<LibraryModelRow> {
  return request({ url: ADMIN_ENDPOINTS.models, method: 'POST', body: input });
}
export function updateModelApi(id: string, input: Partial<LibraryModelRow>): Promise<LibraryModelRow> {
  return request({ url: `${ADMIN_ENDPOINTS.models}/${id}`, method: 'PUT', body: input });
}
export function removeModelApi(id: string): Promise<void> {
  return request({ url: `${ADMIN_ENDPOINTS.models}/${id}`, method: 'DELETE' });
}

export function fetchSurveyPage(query: Record<string, unknown>, config: RequestConfig = {}): Promise<PageResult<SurveyRecord>> {
  return request({ url: ADMIN_ENDPOINTS.surveys, params: query, signal: config.signal });
}
export function createSurveyApi(input: { name: string; start?: string; end?: string }): Promise<SurveyRecord> {
  return request({ url: ADMIN_ENDPOINTS.surveys, method: 'POST', body: input });
}
export function updateSurveyApi(id: string, input: Partial<SurveyRecord>): Promise<SurveyRecord> {
  return request({ url: `${ADMIN_ENDPOINTS.surveys}/${id}`, method: 'PUT', body: input });
}
export function removeSurveyApi(id: string): Promise<void> {
  return request({ url: `${ADMIN_ENDPOINTS.surveys}/${id}`, method: 'DELETE' });
}
export function publishSurveyApi(id: string): Promise<SurveyRecord> {
  return request({ url: `${ADMIN_ENDPOINTS.surveys}/${id}/publish`, method: 'POST' });
}
export function duplicateSurveyApi(id: string): Promise<SurveyRecord> {
  return request({ url: `${ADMIN_ENDPOINTS.surveys}/${id}/duplicate`, method: 'POST' });
}
```
并在底部 `export type { ... }` 块补充 `ModelVendor, LibraryModelRow`。

- [ ] **Step 2: handlers 追加三资源处理器**

在 `apps/admin/src/mocks/handlers.ts` 顶部 import 追加 service 函数：
```ts
import {
  createLibraryModel, createSurvey, createVendor, duplicateSurvey, listLibraryModels, listVendors,
  publishSurvey, querySurveys, removeLibraryModel, removeSurvey, removeVendor,
  updateLibraryModel, updateSurvey, updateVendor
} from '@questionnaire/mock-api';
```
在 `handlers` 数组中追加（沿用 `apiPath`/`ok`/`delay`，错误返回 `err()`）。先在文件内新增 `err` 辅助与 `readBody`：
```ts
function err(message: string) {
  return HttpResponse.json({ code: 1, message, data: null });
}
async function readBody<T>(request: Request): Promise<T> {
  return (await request.json()) as T;
}
function idFromUrl(request: Request, resource: string): string {
  const { pathname } = new URL(request.url);
  const after = pathname.split(`${resource}/`)[1] ?? '';
  return after.split('/')[0];
}
```
处理器（追加到数组）:
```ts
  // 模型厂商
  http.get(apiPath(ADMIN_ENDPOINTS.modelVendors), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);
    return ok(listVendors({
      keyword: url.searchParams.get('keyword') ?? undefined,
      enabled: url.searchParams.get('enabled') ?? undefined,
      page: toNumber(url.searchParams.get('page')),
      pageSize: toNumber(url.searchParams.get('pageSize'))
    }));
  }),
  http.post(apiPath(ADMIN_ENDPOINTS.modelVendors), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(createVendor(await readBody(request)));
  }),
  http.put(apiPath(`${ADMIN_ENDPOINTS.modelVendors}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(updateVendor(idFromUrl(request, 'model-vendors'), await readBody(request)));
  }),
  http.delete(apiPath(`${ADMIN_ENDPOINTS.modelVendors}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    try { removeVendor(idFromUrl(request, 'model-vendors')); return ok(null); }
    catch (error) { return err(error instanceof Error ? error.message : '删除失败'); }
  }),
  // 模型
  http.get(apiPath(ADMIN_ENDPOINTS.models), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);
    return ok(listLibraryModels({
      keyword: url.searchParams.get('keyword') ?? undefined,
      vendorId: url.searchParams.get('vendorId') ?? undefined,
      enabled: url.searchParams.get('enabled') ?? undefined,
      page: toNumber(url.searchParams.get('page')),
      pageSize: toNumber(url.searchParams.get('pageSize'))
    }));
  }),
  http.post(apiPath(ADMIN_ENDPOINTS.models), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(createLibraryModel(await readBody(request)));
  }),
  http.put(apiPath(`${ADMIN_ENDPOINTS.models}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(updateLibraryModel(idFromUrl(request, 'models'), await readBody(request)));
  }),
  http.delete(apiPath(`${ADMIN_ENDPOINTS.models}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    removeLibraryModel(idFromUrl(request, 'models'));
    return ok(null);
  }),
  // 问卷写操作（GET /surveys 已存在，改为分页查询）
  http.post(apiPath(ADMIN_ENDPOINTS.surveys), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(createSurvey(await readBody(request)));
  }),
  http.put(apiPath(`${ADMIN_ENDPOINTS.surveys}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(updateSurvey(idFromUrl(request, 'surveys'), await readBody(request)));
  }),
  http.delete(apiPath(`${ADMIN_ENDPOINTS.surveys}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    removeSurvey(idFromUrl(request, 'surveys'));
    return ok(null);
  }),
  http.post(apiPath(`${ADMIN_ENDPOINTS.surveys}/:id/publish`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    try { return ok(publishSurvey(idFromUrl(request, 'surveys'))); }
    catch (error) { return err(error instanceof Error ? error.message : '发布失败'); }
  }),
  http.post(apiPath(`${ADMIN_ENDPOINTS.surveys}/:id/duplicate`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    return ok(duplicateSurvey(idFromUrl(request, 'surveys')));
  }),
```
把原有 `http.get(apiPath(ADMIN_ENDPOINTS.surveys) ...)` 的实现改为 `querySurveys(...)` 分页查询（替换原 `listSurveys()`）：
```ts
  http.get(apiPath(ADMIN_ENDPOINTS.surveys), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);
    return ok(querySurveys({
      keyword: url.searchParams.get('keyword') ?? undefined,
      status: url.searchParams.get('status') ?? undefined,
      page: toNumber(url.searchParams.get('page')),
      pageSize: toNumber(url.searchParams.get('pageSize'))
    }));
  }),
```

> 注意：`dashboardBootstrap` 仍调用 `listSurveys()`（看板需要全量），保留该 import。

- [ ] **Step 3: 验证**

Run: `pnpm --filter @questionnaire/admin typecheck`
Expected: Done。

- [ ] **Step 4: Commit**

```bash
git add apps/admin/src/services/admin-api.ts apps/admin/src/mocks/handlers.ts
git commit -m "feat: admin MSW 三资源 REST 处理器与 api 调用"
```

---

## Task 5: `@questionnaire/ui` 极简 Toast

**Files:**
- Create: `packages/ui/src/toast.tsx`
- Modify: `packages/ui/src/index.ts`

**Interfaces:**
- Produces:
  - `<ToastProvider>{children}</ToastProvider>` — 挂在 app 根
  - `useToast(): (message: string) => void`

- [ ] **Step 1: 写 toast**

`packages/ui/src/toast.tsx`:
```tsx
import { createContext, useCallback, useContext, useRef, useState } from "react"
import type { ReactNode } from "react"

type ToastFn = (message: string) => void

const ToastContext = createContext<ToastFn>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("")
  const [visible, setVisible] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  const toast = useCallback<ToastFn>(next => {
    setMessage(next)
    setVisible(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(false), 1900)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        className={`pointer-events-none fixed bottom-8 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-foreground/90 px-4 py-2.5 text-sm text-background shadow-lg transition-opacity ${visible ? "opacity-100" : "opacity-0"}`}
      >
        {message}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastFn {
  return useContext(ToastContext)
}
```

- [ ] **Step 2: 导出**

在 `packages/ui/src/index.ts` 追加：
```ts
export * from './toast';
```
（跟随该文件既有单引号+分号风格。）

- [ ] **Step 3: 在 admin 挂 Provider**

修改 `apps/admin/src/app.tsx`：用 `ToastProvider` 包裹现有根内容。先 `grep -n "" apps/admin/src/app.tsx` 看结构，再把最外层包一层 `<ToastProvider>`。
示例（按实际根节点套）:
```tsx
import { ToastProvider } from '@questionnaire/ui';
// return (<ToastProvider>{现有内容}</ToastProvider>)
```

- [ ] **Step 4: 验证**

Run: `pnpm --filter @questionnaire/ui typecheck && pnpm --filter @questionnaire/admin typecheck`
Expected: 均 Done。

- [ ] **Step 5: Commit**

```bash
git add packages/ui/src/toast.tsx packages/ui/src/index.ts apps/admin/src/app.tsx
git commit -m "feat: ui 新增极简 Toast 并接入 admin"
```

---

## Task 6: 引擎 — 类型契约 + format 渲染器

**Files:**
- Create: `packages/admin-ui/src/schema-crud/schema-types.ts`
- Create: `packages/admin-ui/src/schema-crud/format.tsx`

**Interfaces:**
- Produces（被后续任务消费）：
  - `type SelectOption = { label: string; value: string }`
  - `type CrudField<T>`、`type CrudSchema<T>`、`type CrudApi<T>`、`type RowAction<T>`、`type ToolbarAction`、`type CrudFormat`
  - `defineCrudSchema<T>(config: CrudSchema<T>): CrudSchema<T>`
  - `renderCell(field: CrudField<any>, row: any): ReactNode`

- [ ] **Step 1: 写类型契约**

`packages/admin-ui/src/schema-crud/schema-types.ts`:
```ts
import type { ReactNode } from "react"

export type SelectOption = { label: string; value: string }

export type Tone = "success" | "warning" | "muted" | "info" | "danger"

export type CrudFormat =
  | { type: "tag"; map: Record<string, [label: string, tone: Tone]> }
  | { type: "enum"; map: Record<string, string> }
  | { type: "date" }

export type CrudFieldType = "text" | "textarea" | "select" | "number" | "switch" | "date" | "dateRange"

export type CrudField<T> = {
  name: keyof T & string
  label: string
  type?: CrudFieldType
  required?: boolean
  searchable?: boolean
  hideInTable?: boolean
  hideInForm?: boolean
  options?: SelectOption[] | ((signal: AbortSignal) => Promise<SelectOption[]>)
  rangeKeys?: [string, string]
  format?: CrudFormat
  width?: number | string
  placeholder?: string
  cell?: (row: T) => ReactNode
}

export type PageResult<T> = { records: T[]; total: number; page: number; pageSize: number }

export type CrudApi<T> = {
  list: (query: Record<string, unknown>, signal: AbortSignal) => Promise<PageResult<T>>
  create: (input: Record<string, unknown>) => Promise<T>
  update: (id: string, input: Record<string, unknown>) => Promise<T>
  remove: (id: string) => Promise<void>
}

export type RowAction<T> = {
  label: string
  tone?: "primary" | "danger" | "muted"
  visible?: (row: T) => boolean
  confirm?: string | ((row: T) => string)
  onClick: (row: T, ctx: { refetch: () => void }) => void | Promise<void>
}

export type ToolbarAction = {
  label: string
  onClick: () => void
}

export type CrudSchema<T> = {
  rowKey: (row: T) => string
  fields: CrudField<T>[]
  api: CrudApi<T>
  search?: boolean
  rowActions?: RowAction<T>[]
  toolbarActions?: ToolbarAction[]
  createTitle?: string
  editTitle?: string
  emptyText?: string
  pageSize?: number
  enableEdit?: boolean
  enableDelete?: boolean
  deleteConfirm?: (row: T) => string
}

export function defineCrudSchema<T>(config: CrudSchema<T>): CrudSchema<T> {
  return config
}
```

- [ ] **Step 2: 写 format 渲染器**

`packages/admin-ui/src/schema-crud/format.tsx`:
```tsx
import type { ReactNode } from "react"
import { StatusBadge } from "../resource-table"
import type { CrudField, CrudFormat } from "./schema-types"

const renderFormat = (format: CrudFormat, value: unknown): ReactNode => {
  if (format.type === "tag") {
    const entry = format.map[String(value)]
    if (!entry) return String(value ?? "—")
    const [label, tone] = entry
    return <StatusBadge tone={tone === "danger" ? "warning" : tone}>{label}</StatusBadge>
  }
  if (format.type === "enum") {
    return format.map[String(value)] ?? String(value ?? "—")
  }
  return value ? String(value) : "—"
}

export function renderCell<T>(field: CrudField<T>, row: T): ReactNode {
  if (field.cell) return field.cell(row)
  const value = (row as Record<string, unknown>)[field.name]
  if (field.format) return renderFormat(field.format, value)
  if (value === undefined || value === null || value === "") return "—"
  return String(value)
}
```

> `StatusBadge` 的 tone 仅支持 success/warning/muted/info（见 `resource-table.tsx`），故 danger 映射到 warning。

- [ ] **Step 3: 验证**

Run: `pnpm --filter @questionnaire/admin-ui typecheck`
Expected: Done。

- [ ] **Step 4: Commit**

```bash
git add packages/admin-ui/src/schema-crud/schema-types.ts packages/admin-ui/src/schema-crud/format.tsx
git commit -m "feat: schema-crud 引擎类型契约与单元格渲染"
```

---

## Task 7: 引擎 — 新建/编辑表单弹窗

**Files:**
- Create: `packages/admin-ui/src/schema-crud/crud-form-dialog.tsx`

**Interfaces:**
- Consumes: `CrudField`、`CrudSchema`、`SelectOption`（Task 6）；`@questionnaire/ui` 的 `Sheet`/`SheetContent`/`SheetHeader`/`SheetTitle`/`Input`/`Textarea`/`Button`/`Label`。
- Produces:
  - `<CrudFormDialog<T> open mode title fields initial onClose onSubmit />`（用 Sheet 右侧抽屉实现）
  - `mode: 'create' | 'edit'`；`onSubmit(values: Record<string, unknown>): Promise<void>`

> **已核对（2026-06-23）**：`@questionnaire/ui` **没有 Dialog**，只有 `Sheet`（基于 radix dialog 的右侧抽屉）。`Input`/`Textarea`/`Label`/`Button`/`Select` 均已导出。本任务用 `Sheet` 实现表单，**不新增 Dialog**；`switch` 字段用原生 `<select>`(启用/停用) 渲染（ui 无 Switch 组件）。

- [ ] **Step 1: 写表单弹窗（Sheet 抽屉）**

`packages/admin-ui/src/schema-crud/crud-form-dialog.tsx`:
```tsx
import { useEffect, useMemo, useState } from "react"
import { Button, Input, Label, Sheet, SheetContent, SheetHeader, SheetTitle, Textarea } from "@questionnaire/ui"
import type { CrudField, SelectOption } from "./schema-types"

type CrudFormDialogProps<T> = {
  open: boolean
  mode: "create" | "edit"
  title: string
  fields: CrudField<T>[]
  initial: Record<string, unknown>
  onClose: () => void
  onSubmit: (values: Record<string, unknown>) => Promise<void>
}

const useAsyncOptions = (field: CrudField<unknown>): SelectOption[] => {
  const [options, setOptions] = useState<SelectOption[]>(Array.isArray(field.options) ? field.options : [])
  useEffect(() => {
    if (typeof field.options !== "function") return
    const controller = new AbortController()
    field.options(controller.signal).then(next => {
      if (!controller.signal.aborted) setOptions(next)
    }).catch(() => undefined)
    return () => controller.abort()
  }, [field])
  return options
}

function FieldControl<T>({ field, value, onChange }: {
  field: CrudField<T>
  value: unknown
  onChange: (next: unknown) => void
}) {
  const options = useAsyncOptions(field as CrudField<unknown>)
  const type = field.type ?? "text"

  if (type === "textarea") {
    return <Textarea value={String(value ?? "")} placeholder={field.placeholder} onChange={event => onChange(event.target.value)} />
  }
  if (type === "number") {
    return <Input type="number" value={value === undefined || value === null ? "" : String(value)} onChange={event => onChange(event.target.value === "" ? undefined : Number(event.target.value))} />
  }
  if (type === "switch") {
    return (
      <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={value ? "true" : "false"} onChange={event => onChange(event.target.value === "true")}>
        <option value="true">启用</option>
        <option value="false">停用</option>
      </select>
    )
  }
  if (type === "select") {
    return (
      <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={String(value ?? "")} onChange={event => onChange(event.target.value)}>
        <option value="">请选择</option>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    )
  }
  if (type === "date") {
    return <Input type="date" value={String(value ?? "")} onChange={event => onChange(event.target.value)} />
  }
  return <Input value={String(value ?? "")} placeholder={field.placeholder} onChange={event => onChange(event.target.value)} />
}

export function CrudFormDialog<T>({ open, mode, title, fields, initial, onClose, onSubmit }: CrudFormDialogProps<T>) {
  const formFields = useMemo(() => fields.filter(field => !field.hideInForm), [fields])
  const [values, setValues] = useState<Record<string, unknown>>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { if (open) { setValues(initial); setErrors({}) } }, [open, initial])

  const setField = (name: string, next: unknown) => setValues(prev => ({ ...prev, [name]: next }))

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {}
    formFields.forEach(field => {
      if (field.type === "dateRange") return
      const value = values[field.name]
      if (field.required && (value === undefined || value === null || value === "")) {
        nextErrors[field.name] = `请填写${field.label}`
      }
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSubmitting(true)
    try { await onSubmit(values); onClose() }
    finally { setSubmitting(false) }
  }

  return (
    <Sheet open={open} onOpenChange={next => { if (!next) onClose() }}>
      <SheetContent className="max-w-md">
        <SheetHeader><SheetTitle>{title}</SheetTitle></SheetHeader>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {formFields.map(field => field.type === "dateRange" && field.rangeKeys ? (
            <div key={field.name} className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{field.label} · 开始</Label>
                <Input type="date" value={String(values[field.rangeKeys[0]] ?? "")} onChange={event => setField(field.rangeKeys![0], event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{field.label} · 截止</Label>
                <Input type="date" value={String(values[field.rangeKeys[1]] ?? "")} onChange={event => setField(field.rangeKeys![1], event.target.value)} />
              </div>
            </div>
          ) : (
            <div key={field.name} className="space-y-1.5">
              <Label>{field.label}{field.required ? <span className="ml-0.5 text-destructive">*</span> : null}</Label>
              <FieldControl field={field} value={values[field.name]} onChange={next => setField(field.name, next)} />
              {errors[field.name] ? <p className="text-xs text-destructive">{errors[field.name]}</p> : null}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 border-t p-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button disabled={submitting} onClick={handleSubmit}>{mode === "create" ? "创建" : "保存"}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
```

- [ ] **Step 2: 验证**

Run: `pnpm --filter @questionnaire/admin-ui typecheck`
Expected: Done。

- [ ] **Step 3: Commit**

```bash
git add packages/admin-ui/src/schema-crud/crud-form-dialog.tsx
git commit -m "feat: schema-crud 表单弹窗"
```

---

## Task 8: 引擎 — 搜索栏 + 表格

**Files:**
- Create: `packages/admin-ui/src/schema-crud/crud-search-bar.tsx`
- Create: `packages/admin-ui/src/schema-crud/crud-table.tsx`

**Interfaces:**
- Consumes: Task 6 类型、`renderCell`；`ResourceTable`/`RowActions`/`TextAction`(`resource-table.tsx`)；`@questionnaire/ui` Input/Button。
- Produces:
  - `<CrudSearchBar fields value onChange onSearch onReset />`，`value: Record<string,string>`
  - `<CrudTable schema records loading onEdit onDelete refetch />`

- [ ] **Step 1: 写搜索栏**

`packages/admin-ui/src/schema-crud/crud-search-bar.tsx`:
```tsx
import { useEffect, useState } from "react"
import { Button, Input } from "@questionnaire/ui"
import type { CrudField, SelectOption } from "./schema-types"

type CrudSearchBarProps<T> = {
  fields: CrudField<T>[]
  onSearch: (draft: Record<string, string>) => void
}

const useFieldOptions = (field: CrudField<unknown>): SelectOption[] => {
  const [options, setOptions] = useState<SelectOption[]>(Array.isArray(field.options) ? field.options : [])
  useEffect(() => {
    if (typeof field.options !== "function") return
    const controller = new AbortController()
    field.options(controller.signal).then(next => { if (!controller.signal.aborted) setOptions(next) }).catch(() => undefined)
    return () => controller.abort()
  }, [field])
  return options
}

function SearchControl<T>({ field, value, onChange }: { field: CrudField<T>; value: string; onChange: (next: string) => void }) {
  const options = useFieldOptions(field as CrudField<unknown>)
  if (field.type === "select" || field.type === "switch" || field.format?.type === "tag") {
    const opts: SelectOption[] = field.type === "switch"
      ? [{ label: "启用", value: "true" }, { label: "停用", value: "false" }]
      : field.format?.type === "tag"
        ? Object.entries(field.format.map).map(([key, [label]]) => ({ label, value: key }))
        : options
    return (
      <select className="h-9 rounded-md border border-input bg-background px-3 text-sm" style={{ width: 150 }} value={value} onChange={event => onChange(event.target.value)}>
        <option value="all">全部{field.label}</option>
        {opts.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    )
  }
  return <Input className="w-56" placeholder={`搜索${field.label}`} value={value} onChange={event => onChange(event.target.value)} />
}

export function CrudSearchBar<T>({ fields, onSearch }: CrudSearchBarProps<T>) {
  const searchable = fields.filter(field => field.searchable)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const set = (name: string, next: string) => setDraft(prev => ({ ...prev, [name]: next }))
  return (
    <div className="flex items-center justify-end gap-2">
      {searchable.map(field => (
        <SearchControl key={field.name} field={field} value={draft[field.name] ?? ""} onChange={next => set(field.name, next)} />
      ))}
      <Button onClick={() => onSearch(draft)}>查询</Button>
      <Button variant="outline" onClick={() => { setDraft({}); onSearch({}) }}>重置</Button>
    </div>
  )
}
```

- [ ] **Step 2: 写表格**

`packages/admin-ui/src/schema-crud/crud-table.tsx`:
```tsx
import { Button } from "@questionnaire/ui"
import { ResourceTable, RowActions } from "../resource-table"
import type { ResourceColumn } from "../resource-table"
import { renderCell } from "./format"
import type { CrudSchema, RowAction } from "./schema-types"

type CrudTableProps<T> = {
  schema: CrudSchema<T>
  records: T[]
  onEdit: (row: T) => void
  refetch: () => void
  onDelete: (row: T) => void
}

export function CrudTable<T>({ schema, records, onEdit, refetch, onDelete }: CrudTableProps<T>) {
  const columns: Array<ResourceColumn<T>> = schema.fields
    .filter(field => !field.hideInTable)
    .map(field => ({
      key: field.name,
      title: field.label,
      className: "px-4 py-3",
      render: row => renderCell(field, row)
    }))

  const runAction = async (action: RowAction<T>, row: T) => {
    if (action.confirm) {
      const message = typeof action.confirm === "function" ? action.confirm(row) : action.confirm
      if (!window.confirm(message)) return
    }
    await action.onClick(row, { refetch })
  }

  columns.push({
    key: "__actions",
    title: "操作",
    className: "px-4 py-3 whitespace-nowrap",
    render: row => (
      <RowActions>
        {(schema.enableEdit ?? true) ? <Button variant="ghost" className="h-8 px-2 text-primary" onClick={() => onEdit(row)}>编辑</Button> : null}
        {(schema.rowActions ?? []).filter(action => !action.visible || action.visible(row)).map(action => (
          <Button
            key={action.label}
            variant="ghost"
            className={`h-8 px-2 ${action.tone === "danger" ? "text-destructive" : action.tone === "muted" ? "text-muted-foreground" : "text-primary"}`}
            onClick={() => runAction(action, row)}
          >
            {action.label}
          </Button>
        ))}
        {(schema.enableDelete ?? true) ? <Button variant="ghost" className="h-8 px-2 text-destructive" onClick={() => onDelete(row)}>删除</Button> : null}
      </RowActions>
    )
  })

  return <ResourceTable records={records} columns={columns} getRowKey={schema.rowKey} emptyText={schema.emptyText} />
}
```

- [ ] **Step 3: 验证**

Run: `pnpm --filter @questionnaire/admin-ui typecheck`
Expected: Done。

- [ ] **Step 4: Commit**

```bash
git add packages/admin-ui/src/schema-crud/crud-search-bar.tsx packages/admin-ui/src/schema-crud/crud-table.tsx
git commit -m "feat: schema-crud 搜索栏与表格"
```

---

## Task 9: 引擎 — 页面编排 + 导出

**Files:**
- Create: `packages/admin-ui/src/schema-crud/schema-crud-page.tsx`
- Create: `packages/admin-ui/src/schema-crud/index.ts`
- Modify: `packages/admin-ui/src/index.ts`

**Interfaces:**
- Consumes: Task 6-8 全部；`useAdminQuery` —— **注意**：`useAdminQuery` 在 `apps/admin/src/hooks`，不在 admin-ui 包。为避免 admin-ui 反向依赖 app，**引擎自带一个等价的轻量查询逻辑**（内联 useEffect + AbortController），不 import app hook。
- Produces:
  - `<SchemaCrudPage<T> schema={...} title? description? headerActions? />`
  - 通过 `@questionnaire/admin-ui` 导出 `SchemaCrudPage` / `defineCrudSchema` / 全部 schema 类型。

- [ ] **Step 1: 写编排页**

`packages/admin-ui/src/schema-crud/schema-crud-page.tsx`:
```tsx
import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@questionnaire/ui"
import { PageHeader } from "../page"
import { CrudFormDialog } from "./crud-form-dialog"
import { CrudSearchBar } from "./crud-search-bar"
import { CrudTable } from "./crud-table"
import type { CrudSchema, PageResult } from "./schema-types"

type SchemaCrudPageProps<T> = {
  schema: CrudSchema<T>
  title: string
  description?: string
  headerActions?: React.ReactNode
}

const emptyPage = <T,>(): PageResult<T> => ({ records: [], total: 0, page: 1, pageSize: 10 })

export function SchemaCrudPage<T>({ schema, title, description, headerActions }: SchemaCrudPageProps<T>) {
  const [search, setSearch] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)
  const [data, setData] = useState<PageResult<T>>(emptyPage<T>())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)
  const reqId = useRef(0)

  const load = useCallback(() => {
    const id = reqId.current + 1
    reqId.current = id
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    schema.api.list({ ...search, page, pageSize: schema.pageSize ?? 10 }, controller.signal)
      .then(next => { if (reqId.current === id) setData(next) })
      .catch(reason => { if (reqId.current === id && reason?.name !== "AbortError") setError(reason instanceof Error ? reason.message : "加载失败") })
      .finally(() => { if (reqId.current === id) setLoading(false) })
    return () => controller.abort()
  }, [schema.api, search, page, schema.pageSize])

  useEffect(() => load(), [load])

  const refetch = useCallback(() => load(), [load])

  const openCreate = () => { setEditing(null); setDialogOpen(true) }
  const openEdit = (row: T) => { setEditing(row); setDialogOpen(true) }

  const handleSubmit = async (values: Record<string, unknown>) => {
    if (editing) await schema.api.update(schema.rowKey(editing), values)
    else await schema.api.create(values)
    refetch()
  }

  const handleDelete = async (row: T) => {
    const message = schema.deleteConfirm ? schema.deleteConfirm(row) : "确认删除该记录？此操作不可恢复。"
    if (!window.confirm(message)) return
    try { await schema.api.remove(schema.rowKey(row)); refetch() }
    catch (reason) { window.alert(reason instanceof Error ? reason.message : "删除失败") }
  }

  const initialValues = (editing ?? {}) as Record<string, unknown>
  const pageCount = Math.max(1, Math.ceil(data.total / (schema.pageSize ?? 10)))

  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} actions={headerActions} />
      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}
      <div className="rounded-lg border bg-background p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button onClick={openCreate}>新建</Button>
            {(schema.toolbarActions ?? []).map(action => (
              <Button key={action.label} variant="outline" onClick={action.onClick}>{action.label}</Button>
            ))}
          </div>
          {(schema.search ?? true) ? <CrudSearchBar fields={schema.fields} onSearch={next => { setPage(1); setSearch(next) }} /> : null}
        </div>
        {loading ? (
          <div className="py-10 text-center text-sm text-muted-foreground">正在加载...</div>
        ) : (
          <CrudTable schema={schema} records={data.records} onEdit={openEdit} refetch={refetch} onDelete={handleDelete} />
        )}
        {pageCount > 1 ? (
          <div className="mt-3 flex items-center justify-end gap-2 text-sm">
            <Button variant="outline" className="h-8 px-2" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>上一页</Button>
            <span className="text-muted-foreground">{page} / {pageCount}</span>
            <Button variant="outline" className="h-8 px-2" disabled={page >= pageCount} onClick={() => setPage(value => value + 1)}>下一页</Button>
          </div>
        ) : null}
      </div>
      <CrudFormDialog
        open={dialogOpen}
        mode={editing ? "edit" : "create"}
        title={editing ? schema.editTitle ?? "编辑" : schema.createTitle ?? "新建"}
        fields={schema.fields}
        initial={initialValues}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
```

- [ ] **Step 2: 引擎 index**

`packages/admin-ui/src/schema-crud/index.ts`:
```ts
export * from "./schema-types"
export * from "./format"
export * from "./crud-form-dialog"
export * from "./crud-search-bar"
export * from "./crud-table"
export * from "./schema-crud-page"
```

- [ ] **Step 3: 包 index 追加导出**

在 `packages/admin-ui/src/index.ts` 追加：
```ts
export * from './schema-crud';
```
（跟随该文件既有风格。）

- [ ] **Step 4: 验证**

Run: `pnpm --filter @questionnaire/admin-ui typecheck`
Expected: Done。

- [ ] **Step 5: Commit**

```bash
git add packages/admin-ui/src/schema-crud/schema-crud-page.tsx packages/admin-ui/src/schema-crud/index.ts packages/admin-ui/src/index.ts
git commit -m "feat: schema-crud 页面编排与导出"
```

---

## Task 10: 模型厂商管理页 + 路由 + 导航

**Files:**
- Create: `apps/admin/src/features/models/model-vendors-page.tsx`
- Modify: `apps/admin/src/router/index.tsx`
- Modify: `apps/admin/src/layouts/admin-layout.tsx`

**Interfaces:**
- Consumes: `SchemaCrudPage`/`defineCrudSchema`(admin-ui)；Task 4 的 `fetchVendors`/`createVendorApi`/`updateVendorApi`/`removeVendorApi`；`useToast`。
- Produces: 路由 `/models/vendors`；导航「管理员」分组。

> admin app 既有页面用**单引号+分号**，本任务跟随。

- [ ] **Step 1: 写厂商页**

`apps/admin/src/features/models/model-vendors-page.tsx`:
```tsx
import { defineCrudSchema, SchemaCrudPage } from '@questionnaire/admin-ui';
import type { ModelVendor } from '@questionnaire/mock-api';
import { useMemo } from 'react';
import { createVendorApi, fetchVendors, removeVendorApi, updateVendorApi } from '../../services/admin-api';

export function ModelVendorsPage() {
  const schema = useMemo(() => defineCrudSchema<ModelVendor>({
    rowKey: row => row.id,
    createTitle: '新建厂商',
    editTitle: '编辑厂商',
    emptyText: '暂无厂商',
    deleteConfirm: row => `确认删除厂商「${row.name}」？`,
    fields: [
      { name: 'name', label: '厂商名称', type: 'text', required: true, searchable: true },
      { name: 'slug', label: '标识', type: 'text', required: true },
      { name: 'description', label: '说明', type: 'textarea', hideInTable: true },
      { name: 'enabled', label: '状态', type: 'switch', searchable: true, format: { type: 'tag', map: { true: ['启用', 'success'], false: ['停用', 'muted'] } } },
      { name: 'sort', label: '排序', type: 'number' },
      { name: 'createdAt', label: '创建时间', type: 'date', hideInForm: true, format: { type: 'date' } }
    ],
    api: {
      list: (query, signal) => fetchVendors(query, { signal }),
      create: input => createVendorApi(input),
      update: (id, input) => updateVendorApi(id, input),
      remove: id => removeVendorApi(id)
    },
    rowActions: [
      {
        label: '切换状态',
        tone: 'muted',
        onClick: async (row, ctx) => { await updateVendorApi(row.id, { enabled: !row.enabled }); ctx.refetch(); }
      }
    ]
  }), []);

  return <SchemaCrudPage schema={schema} title="模型厂商管理" description="维护全局模型库的厂商；厂商下存在模型时不可删除。" />;
}
```

> `format: { type: 'tag', map: { true: ... } }` 的 key 是字符串 `'true'/'false'`，`renderCell` 用 `String(value)` 匹配，布尔可命中。

- [ ] **Step 2: 加路由**

修改 `apps/admin/src/router/index.tsx`：import 并在受保护 Route 区追加：
```tsx
import { ModelVendorsPage } from '../features/models/model-vendors-page';
// ...
<Route path="/models/vendors" element={<ModelVendorsPage />} />
```

- [ ] **Step 3: 加导航分组**

修改 `apps/admin/src/layouts/admin-layout.tsx`：import 图标 `Building2, Cpu`，在 `navGroups` 数组**前面**插入「管理员」分组：
```tsx
{
  title: '管理员',
  items: [
    { title: '模型厂商', href: '/models/vendors', icon: Building2, active: location.pathname === '/models/vendors', onSelect: () => navigate('/models/vendors') },
    { title: '模型管理', href: '/models', icon: Cpu, active: location.pathname === '/models', onSelect: () => navigate('/models') }
  ]
},
```
（`/models` 路由在 Task 11 添加；本任务先放导航项，点击暂跳 404 兜底到 dashboard，下个任务补全。）
同时扩展 `headerTitle` 推导：路径以 `/models` 开头时显示「模型管理」。

- [ ] **Step 4: 验证（含构建与手动走查）**

Run: `pnpm --filter @questionnaire/admin typecheck && pnpm lint`
Expected: Done，无 lint。
Run: `pnpm dev:admin`，浏览器开 `http://127.0.0.1:5173/models/vendors`，验证：列表加载、搜索厂商名、按状态筛选、新建厂商（填名称+标识→出现在列表）、编辑、切换状态、删除（被占用厂商报 toast/alert）。

- [ ] **Step 5: Commit**

```bash
git add apps/admin/src/features/models/model-vendors-page.tsx apps/admin/src/router/index.tsx apps/admin/src/layouts/admin-layout.tsx
git commit -m "feat: 模型厂商管理页"
```

---

## Task 11: 模型管理页 + 路由

**Files:**
- Create: `apps/admin/src/features/models/models-page.tsx`
- Modify: `apps/admin/src/router/index.tsx`

**Interfaces:**
- Consumes: `SchemaCrudPage`/`defineCrudSchema`；Task 4 的 `fetchLibraryModels`/`createModelApi`/`updateModelApi`/`removeModelApi`/`fetchVendors`；`LibraryModelRow`。
- Produces: 路由 `/models`。

- [ ] **Step 1: 写模型页（厂商 select 选项异步取厂商列表）**

`apps/admin/src/features/models/models-page.tsx`:
```tsx
import { defineCrudSchema, SchemaCrudPage } from '@questionnaire/admin-ui';
import type { LibraryModelRow } from '@questionnaire/mock-api';
import { useMemo } from 'react';
import { createModelApi, fetchLibraryModels, fetchVendors, removeModelApi, updateModelApi } from '../../services/admin-api';

export function ModelsPage() {
  const schema = useMemo(() => defineCrudSchema<LibraryModelRow>({
    rowKey: row => row.id,
    createTitle: '新建模型',
    editTitle: '编辑模型',
    emptyText: '暂无模型',
    deleteConfirm: row => `确认删除模型「${row.name}」？`,
    fields: [
      { name: 'name', label: '模型名称', type: 'text', required: true, searchable: true },
      {
        name: 'vendorId', label: '厂商', type: 'select', required: true, searchable: true,
        options: async signal => {
          const page = await fetchVendors({ pageSize: 100 }, { signal });
          return page.records.map(vendor => ({ label: vendor.name, value: vendor.id }));
        },
        cell: row => row.vendorName
      },
      { name: 'enabled', label: '状态', type: 'switch', searchable: true, format: { type: 'tag', map: { true: ['启用', 'success'], false: ['停用', 'muted'] } } },
      { name: 'sort', label: '排序', type: 'number' },
      { name: 'createdAt', label: '创建时间', type: 'date', hideInForm: true, format: { type: 'date' } }
    ],
    api: {
      list: (query, signal) => fetchLibraryModels(query, { signal }),
      create: input => createModelApi(input),
      update: (id, input) => updateModelApi(id, input),
      remove: id => removeModelApi(id)
    },
    rowActions: [
      { label: '切换状态', tone: 'muted', onClick: async (row, ctx) => { await updateModelApi(row.id, { enabled: !row.enabled }); ctx.refetch(); } }
    ]
  }), []);

  return <SchemaCrudPage schema={schema} title="模型管理" description="维护全局模型库；模型归属厂商，配置问卷时从这里勾选候选模型。" />;
}
```

> `vendorId` 字段 `cell` 渲染 `vendorName`（表格展示厂商名），表单/搜索用 select（值是 vendorId）。

- [ ] **Step 2: 加路由**

修改 `apps/admin/src/router/index.tsx`：
```tsx
import { ModelsPage } from '../features/models/models-page';
// ...
<Route path="/models" element={<ModelsPage />} />
```

- [ ] **Step 3: 验证**

Run: `pnpm --filter @questionnaire/admin typecheck && pnpm lint`
Expected: Done。
手动（`pnpm dev:admin` → `/models`）：列表加载、关键字搜索、按厂商筛选、按状态筛选、新建模型（选厂商）、编辑、切换状态、删除；表格"厂商"列显示厂商名。

- [ ] **Step 4: Commit**

```bash
git add apps/admin/src/features/models/models-page.tsx apps/admin/src/router/index.tsx
git commit -m "feat: 模型管理页"
```

---

## Task 12: 问卷列表页改为引擎驱动

**Files:**
- Modify: `apps/admin/src/features/surveys/surveys-page.tsx`

**Interfaces:**
- Consumes: `SchemaCrudPage`/`defineCrudSchema`；Task 4 的 `fetchSurveyPage`/`createSurveyApi`/`updateSurveyApi`/`removeSurveyApi`/`publishSurveyApi`/`duplicateSurveyApi`；`useNavigate`；`useToast`；`SurveyRecord`。
- Produces: `/surveys` 由引擎驱动，含 配置/发布/复制/删除 行操作。

- [ ] **Step 1: 重写问卷列表页**

`apps/admin/src/features/surveys/surveys-page.tsx`（整文件替换）:
```tsx
import { defineCrudSchema, SchemaCrudPage } from '@questionnaire/admin-ui';
import type { SurveyRecord } from '@questionnaire/mock-api';
import { useToast } from '@questionnaire/ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createSurveyApi, duplicateSurveyApi, fetchSurveyPage, publishSurveyApi, removeSurveyApi, updateSurveyApi
} from '../../services/admin-api';

export function SurveysPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const schema = useMemo(() => defineCrudSchema<SurveyRecord>({
    rowKey: row => row.id,
    createTitle: '新建问卷',
    editTitle: '编辑问卷',
    emptyText: '没有匹配的问卷',
    deleteConfirm: row => `确认删除问卷「${row.name}」？此操作不可恢复。`,
    fields: [
      { name: 'name', label: '问卷名称', type: 'text', required: true, searchable: true, cell: row => row.name },
      { name: 'period', label: '调研周期', type: 'dateRange', rangeKeys: ['start', 'end'], cell: row => row.period },
      {
        name: 'status', label: '状态', type: 'select', searchable: true, hideInForm: true,
        format: { type: 'tag', map: { running: ['进行中', 'success'], ended: ['已结束', 'muted'], draft: ['草稿', 'warning'] } }
      },
      { name: 'participants', label: '参与数', type: 'number', hideInForm: true },
      { name: 'createdAt', label: '创建时间', type: 'date', hideInForm: true, format: { type: 'date' } }
    ],
    api: {
      list: (query, signal) => fetchSurveyPage(query, { signal }),
      create: input => createSurveyApi(input as { name: string; start?: string; end?: string }),
      update: (id, input) => updateSurveyApi(id, input),
      remove: id => removeSurveyApi(id)
    },
    rowActions: [
      { label: '配置', tone: 'primary', onClick: row => navigate(`/surveys/${row.id}/config`) },
      {
        label: '发布', tone: 'primary', visible: row => row.status === 'draft',
        onClick: async (row, ctx) => {
          try { await publishSurveyApi(row.id); toast('问卷已发布'); ctx.refetch(); }
          catch (error) { toast(error instanceof Error ? error.message : '发布失败'); }
        }
      },
      { label: '复制', tone: 'primary', onClick: async (row, ctx) => { await duplicateSurveyApi(row.id); toast('已复制为草稿'); ctx.refetch(); } }
    ]
  }), [navigate, toast]);

  return <SchemaCrudPage schema={schema} title="问卷列表" description="管理所有调研问卷；点击「配置」进入该问卷的配置页。" />;
}
```

> 状态 `status` `hideInForm`，新建表单只剩 名称 + 周期（dateRange），符合原型"创建草稿"。

- [ ] **Step 2: 验证（typecheck + lint + 全量 build）**

Run: `pnpm --filter @questionnaire/admin typecheck && pnpm lint && pnpm build`
Expected: 全部 Done / 绿；admin build 产出无类型错误（chunk 大小警告可忽略，沿用现状）。
手动（`pnpm dev:admin` → `/surveys`）：列表分页、按名称搜索、按状态筛选；新建问卷（名称+周期→草稿出现在列表）；草稿行有「发布」，周期为 `— ~ —` 时发布报错 toast；复制生成副本；删除二次确认；点「配置」跳到 `/surveys/:id/config`。

- [ ] **Step 3: Commit**

```bash
git add apps/admin/src/features/surveys/surveys-page.tsx
git commit -m "feat: 问卷列表改为 schema-crud 引擎驱动"
```

---

## Self-Review 记录（作者已核对）

- **Spec 覆盖**：引擎(§2)→Task 6-9；mock-api 写操作(§3.1)→Task 1-3；handlers/admin-api(§3.2/3.3)→Task 4；toast(§2.4)→Task 5；三页(§4)→Task 10-12；路由/导航(§5)→Task 10-11；验证门槛(§6)→各任务 typecheck/lint + Task 12 build。
- **占位扫描**：无 TBD/TODO；表单/表格/编排均给出完整代码。Task 7 Step 1 与 Task 8 留有"若 ui 未导出 X 则补导出"的条件分支——属真实兼容性核对，非占位。
- **类型一致性**：`CrudApi.list` 签名 `(query, signal)` 在引擎(Task 9)与三页(Task 10-12) `api.list` 一致；`fetch*` 函数签名 `(query, { signal })` 与之吻合；`renderCell`/`StatusBadge` tone 收敛一致；`rowKey` 全程 `row => row.id`。
- **已知后续债务**：mock-api `SurveyStatus` 与 survey-core 未统一（spec 已记）；问卷配置构建器、answer 端消费模型库为下一轮。

## 风险与注意

1. **admin-ui 不得依赖 app**：引擎自带查询逻辑（Task 9），不 import `apps/admin` 的 `useAdminQuery`。
2. **ui 无 Dialog**：已核对 `@questionnaire/ui` 只有 `Sheet`（右侧抽屉），表单弹窗用 Sheet 实现，不新增 Dialog；`switch` 字段用原生 `<select>`（ui 无 Switch）。
3. **风格分裂**：`packages/*` 新文件双引号无分号；`apps/admin/*` 既有文件单引号+分号——逐文件跟随。lint 是最终裁判（`pnpm lint` 须绿）。
4. **MSW method**：确认 `request.ts` 的 `request()` 已支持 `method`/`body`（Task 4 依赖）——spec §3.3 已确认支持。
