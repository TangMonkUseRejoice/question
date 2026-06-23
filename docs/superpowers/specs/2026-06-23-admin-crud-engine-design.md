# Admin CRUD 引擎 + 模型/问卷管理（本轮）设计

日期：2026-06-23
状态：待评审

## 1. 目标与范围

把 integration 仓库 `@integration/admin-ui` 的 **schema 驱动 CRUD** 理念，以**改造式移植**的方式引入本仓库：保留"一份 schema → 自动生成 搜索栏 + 表格 + 新建/编辑表单 + 行操作"的引擎红利，但**重定向到本仓库现有技术栈**（React 18 + `@questionnaire/ui` + 手写 `useAdminQuery` + MSW），不引入 `@integration/ui`、不升 React 19、不加 tanstack/react-query/zod 等重依赖。

本轮交付三个**列表型 CRUD** 页面，均建在适配版引擎之上：

1. **模型厂商管理**（`/models/vendors`）— 全局模型库的厂商层 CRUD。
2. **模型管理**（`/models`）— 全局模型库的模型层 CRUD，模型归属某厂商。
3. **问卷列表**（`/surveys`）— 问卷 CRUD，替换现有只读占位页。

> 全局模型库即"问卷配置页抽屉里『候选模型』要勾选的那个模型广场"。本轮只做它的后台维护；配置页消费它放到下一轮。

### 不在本轮范围（下一轮）
- 问卷配置构建器（模型项 Tab / 通用题目 Tab / 问卷设置 Tab、题目编辑器、模型项抽屉、分页）。
- PC/H5 答卷端消费模型库。
- 源引擎的高级能力：linkage 联动引擎、permission-tree、dict 字典、import-dialog、tree/cascader/richText/upload、zod resolver、tanstack-table、react-query、detail 面板、audit reason-dialog。一律 YAGNI 砍掉。

## 2. 适配版 schema-crud 引擎

### 2.1 落点
新增目录 `packages/admin-ui/src/schema-crud/`，并入 `@questionnaire/admin-ui` 导出。归属此包的理由：本包已承载 `ResourceTable` / `PageHeader` / `AdminCard` 等后台组合件，引擎天然属于同一层。引擎**不感知具体业务类型**，只吃 schema + api。

### 2.2 对外 API

```ts
// packages/admin-ui/src/schema-crud/index.ts
export function defineCrudSchema<T>(config: CrudSchema<T>): CrudSchema<T>  // 仅做类型固定 + 运行时校验
export function SchemaCrudPage<T>(props: { schema: CrudSchema<T> }): JSX.Element
```

```ts
type CrudSchema<T> = {
  rowKey: (row: T) => string
  fields: CrudField<T>[]
  api: CrudApi<T>
  search?: boolean                 // 是否渲染搜索栏（默认按 fields 中 searchable 推断）
  rowActions?: RowAction<T>[]      // 额外行操作（编辑/删除由引擎内置，可关）
  toolbarActions?: ToolbarAction[] // 工具行左侧按钮（默认含「新建」）
  createTitle?: string
  editTitle?: string
  emptyText?: string
}

type CrudField<T> = {
  name: keyof T & string
  label: string
  type?: 'text' | 'textarea' | 'select' | 'number' | 'switch' | 'date' | 'dateRange'
  required?: boolean
  searchable?: boolean             // 进搜索栏
  hideInTable?: boolean
  hideInForm?: boolean
  options?: SelectOption[] | ((signal: AbortSignal) => Promise<SelectOption[]>)  // select 用，支持异步
  rangeKeys?: [string, string]     // dateRange 拆成两个字段名，如 ['start','end']
  format?: TagFormat | EnumFormat | DateFormat   // 单元格展示（从源引擎蒸馏出的 3 种）
  width?: number | string
  placeholder?: string
}

type TagFormat  = { type: 'tag';  map: Record<string, [label: string, tone: 'success'|'warning'|'muted'|'info'|'danger']> }
type EnumFormat = { type: 'enum'; map: Record<string, string> }
type DateFormat = { type: 'date' }

type CrudApi<T> = {
  list: (query: Record<string, unknown>, signal: AbortSignal) => Promise<PageResult<T>>
  create: (input: Partial<T>) => Promise<T>
  update: (id: string, input: Partial<T>) => Promise<T>
  remove: (id: string) => Promise<void>
}

type RowAction<T> = {
  label: string
  tone?: 'primary' | 'danger' | 'muted'
  visible?: (row: T) => boolean
  confirm?: string | ((row: T) => string)   // 有则弹二次确认
  onClick: (row: T, ctx: { refetch: () => void }) => void | Promise<void>
}
```

### 2.3 引擎内部构成（拆分）
每个文件单一职责，便于独立理解/测试：

- `schema-types.ts` — 上述类型契约 + `defineCrudSchema`。
- `schema-crud-page.tsx` — 编排：拉数据（`useAdminQuery`）、组合搜索栏/表格/表单/分页、维护"新建/编辑弹窗开关 + 当前编辑行"状态。
- `crud-search-bar.tsx` — 由 `searchable` 字段生成关键字输入 / 状态 select / 查询 / 重置。
- `crud-table.tsx` — 在 `ResourceTable` 之上，按 `fields` 自动建列 + `format` 渲染 + 内置编辑/删除 + `rowActions`。
- `crud-form-dialog.tsx` — 由非 `hideInForm` 字段自动渲染新建/编辑表单（`@questionnaire/ui` 的 Dialog/Input/Textarea/Select/Switch），含轻量必填校验（`required` 为空则拦截 + 字段下红字），无 zod。
- `format.tsx` — `tag` / `enum` / `date` 三种单元格渲染器（复用 `StatusBadge` 的 tone）。
- `use-crud-mutation.ts` — 包 create/update/remove：提交中禁用、成功 toast + `refetch`、失败 toast。
- `index.ts` — 公共导出。

### 2.4 数据查询/变更
- 查询：复用现有 `apps/admin/src/hooks/use-admin-query.ts`（已具备取消/防抖/refreshing）。引擎通过 props 注入的 `api.list` 调用，不在引擎内 import app 层——`SchemaCrudPage` 接收 `useAdminQuery` 适配后的状态由编排层处理。
- 变更：新增 `use-crud-mutation.ts`（admin app 内或引擎内通用版），统一 loading/toast/refetch。
- toast：当前 `@questionnaire/ui` 无 toast 组件 → **决定**：在 `@questionnaire/ui` 新增极简 `Toast`（固定底部居中，参照原型 `.toast`），三页与未来共用。

## 3. 数据层改造（mock-api / handlers / admin-api）

### 3.1 `packages/mock-api` 新增领域与写操作
新增类型与种子数据（种子取自配置原型 `config.html` 的 `LIB` 与 `MODELS`）：

```ts
type ModelVendor = { id: string; name: string; slug: string; description?: string; enabled: boolean; sort: number; createdAt: string }
type LibraryModel = { id: string; name: string; vendorId: string; enabled: boolean; sort: number; createdAt: string }
```

厂商种子：Anthropic / OpenAI / Google / DeepSeek / 智谱 / 阿里巴巴 / Moonshot / MiniMax。
模型种子：按 `LIB` 各厂商下的真实模型名展开，挂到对应 `vendorId`。

新增 service（纯内存数组 + 自增 id，模拟后端）：
- `vendor-service.ts`：`listVendors(query)` / `createVendor` / `updateVendor` / `removeVendor`（厂商下有模型时禁止删除，返回业务错误）。
- `model-service.ts`：`listLibraryModels(query)` / `createLibraryModel` / `updateLibraryModel` / `removeLibraryModel`。`list` 支持按 `vendorId`、关键字、`enabled` 过滤 + 分页；返回 `PageResult` 且每行带派生 `vendorName`。
- `survey-service.ts`：把现有只读 `listSurveys` 扩展为 `listSurveys(query)`（关键字 + 状态过滤 + 分页）并新增 `createSurvey` / `updateSurvey` / `removeSurvey` / `publishSurvey` / `duplicateSurvey`。新建默认 `status:'draft'`、`participants:0`、`createdAt=今天`。
- 既有 `admin-service.ts` 的看板逻辑不动。

> 注：`mock-api` 现有 `SurveyStatus = running|ended|draft` 与 survey-core 的不同，本轮沿用 mock-api 自己这套（admin 后台口径），不强行统一，避免牵动 answer 端——记入"已知后续债务"。

### 3.2 `apps/admin/src/mocks/handlers.ts`
为上述每个资源补 REST 风格 MSW 处理器（沿用 `ok()` 包络 `{code,message,data}`）：
- 厂商：`GET /model-vendors`、`POST /model-vendors`、`PUT /model-vendors/:id`、`DELETE /model-vendors/:id`
- 模型：`GET /models`、`POST /models`、`PUT /models/:id`、`DELETE /models/:id`
- 问卷：`GET /surveys`(改造为分页查询)、`POST /surveys`、`PUT /surveys/:id`、`DELETE /surveys/:id`、`POST /surveys/:id/publish`、`POST /surveys/:id/duplicate`

MSW 写处理器读取 `await request.json()`，调用 mock-api service，删除/发布失败时返回非 0 `code` + message（被 `request.ts` 抛成 Error）。

### 3.3 `apps/admin/src/services/admin-api.ts` + `request.ts`
- `request.ts` 已只支持 GET 语义足够，但写操作需 `method`/`body`：`request` 函数已支持 `method`+`body` 字段，补充 admin-api 的 `createX/updateX/removeX` 调用即可。
- `ADMIN_ENDPOINTS` 补齐新端点；新增对应 `fetch*/create*/update*/remove*` 函数，返回类型引用 mock-api 导出的 `ModelVendor/LibraryModel/SurveyRecord`。

## 4. 页面设计

### 4.1 模型厂商管理 `/models/vendors`
- schema：`name`(text,必填,searchable)、`slug`(text,必填)、`description`(textarea)、`enabled`(switch, format=tag 启用/停用, searchable select)、`sort`(number)、`createdAt`(date, hideInForm)。
- 行操作：编辑（内置）、启用/停用（toggle）、删除（confirm；有模型则后端拦截并 toast）。
- 工具行：新建厂商（Dialog 表单）。

### 4.2 模型管理 `/models`
- schema：`name`(text,必填,searchable)、`vendorId`(select,必填,searchable; options 异步取厂商列表 → 演示引擎 async options)、`enabled`(switch, format=tag, searchable)、`sort`(number)、`createdAt`(date, hideInForm)。
- 表格 `vendorId` 列用 `enum`/异步名展示 `vendorName`。
- 行操作：编辑、启用/停用、删除（confirm）。
- 工具行：新建模型。

### 4.3 问卷列表 `/surveys`（替换现有占位）
- schema：`name`(text,必填,searchable)、`period`(dateRange→`start`/`end`, hideInTable=false 自定义"start ~ end"展示)、`status`(select; format=tag {running:[进行中,success], ended:[已结束,muted], draft:[草稿,warning]}; searchable; hideInForm—状态由发布动作驱动)、`participants`(number, hideInForm)、`createdAt`(date, hideInForm)。
- 新建弹窗：仅 `name`(必填) + `start` + `end`（对齐原型"创建草稿"），创建后 `status:'draft'`。
- 行操作（对齐 `list.html`）：配置（跳 `/surveys/:id/config`）、发布（仅 draft 可见；周期为空时 toast 拦截）、复制、删除（confirm）。
- 默认问卷行展示「默认」标签（沿用 `isDefault`）。

## 5. 路由与导航
- `router/index.tsx` 新增：`/models/vendors`、`/models`（懒加载与否沿用现状，现状未用 lazy，保持一致）。`/surveys` 仍指向问卷列表（现 `SurveysPage` 改为引擎驱动）。
- `admin-layout.tsx` 导航：在「调研管理」之外新增「管理员」分组（对齐原型），含「模型厂商」「模型管理」两项；图标用 lucide `Factory`/`Cpu`（或 `Building2`/`Cpu`）。`headerTitle` 按路径推导扩展。

## 6. 验证
- `pnpm typecheck`、`pnpm lint`、`pnpm build` 全绿（与现状一致的门槛）。
- 手动：三页可列表/搜索/分页；新建/编辑/删除走 MSW → mock-api，列表实时刷新；问卷发布/复制生效；厂商删除被占用时报错 toast。
- **决定**：本轮不引入 test runner（沿用仓库现状 "no test runner configured"）。验证门槛 = `typecheck` + `lint` + `build` 全绿 + 手动走查三页 CRUD。引擎设计保持纯函数/可测，待后续统一引入 vitest 时补测。

## 7. 已锁定的默认决策（评审可推翻）
1. **toast** 放 `@questionnaire/ui`（三页 + 未来共用）。
2. 本轮**不引入 vitest**，按 §6 门槛验证。
3. 模型管理无独立原型 → 厂商/模型两页 UI 沿用问卷列表的「列表 + 弹窗」范式。
4. 页面落地次序：模型厂商管理 → 模型管理 → 问卷列表。
