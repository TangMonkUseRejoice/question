# 模型调研问卷数据库字段表设计

本文根据当前 `packages/mock-api`、`apps/admin`、`apps/answer`、`apps/miniapp` 以及原型页整理。设计目标不是简单复刻 mock 字段，而是支撑：

- 后台问卷列表、问卷配置、模型管理、数据看板。
- H5/小程序按配置动态渲染。
- 提交明细、分模型作答、配额测算、缓存需求、客户画像统计。
- 专属链接识别存量客户、公开二维码/社群转发等渠道追踪。

## 设计取舍

- 问卷配置拆成「问卷、分组、通用题目、题目选项、模型系列配置、模型字段配置、字段选项」，避免把配置塞成一坨 JSON，方便后台查询、排序、启停和复制。
- 用户提交拆成「提交主表、通用题答案、分模型需求答案、综合意向」，方便看板统计和导出。
- 看板指标默认实时聚合或离线聚合，不建议把 mock 里的 `dashboardMetrics` 直接落主表；如后续数据量大，再加日粒度汇总表。
- 答案表保留 `answer_json`，但核心可统计字段独立列化，兼顾灵活题型和统计效率。
- 全局模型库与问卷候选模型分离：模型库维护真实模型，问卷里配置展示哪些系列、哪些模型、哪些字段。

## 枚举建议

| 枚举 | 值 | 说明 |
| --- | --- | --- |
| `survey_status` | `draft`, `running`, `ended`, `paused` | mock 中 `draft/running/ended`；H5 core 中有 `paused/closed`，这里用 `paused` 兼容暂停 |
| `question_type` | `single`, `multiple`, `text`, `rating` | admin 当前三种，H5 core 已支持评分 |
| `channel_type` | `invite_link`, `public_qr`, `community`, `manual`, `other` | 专属链接、公开二维码、社群转发等 |
| `customer_identity` | `existing`, `potential`, `unknown` | 存量客户、潜在客户 |
| `cache_need` | `needed`, `not_needed`, `unknown` | 需要、不需要、不确定 |
| `submission_status` | `submitted`, `invalid`, `archived` | 提交状态 |

## 核心表

### 1. `survey` 问卷主表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto | 内部主键 |
| `public_id` | varchar(64) unique | 是 |  | 对外 ID，如 `model-intent`，用于 URL/API |
| `name` | varchar(120) | 是 |  | 问卷名称 |
| `description` | varchar(1000) | 否 |  | H5 首页说明 |
| `status` | varchar(20) | 是 | `draft` | `draft/running/ended/paused` |
| `is_default` | boolean | 是 | false | 默认问卷标记 |
| `start_at` | datetime | 否 |  | 调研开始时间 |
| `end_at` | datetime | 否 |  | 调研截止时间 |
| `published_at` | datetime | 否 |  | 发布时间 |
| `created_by` | bigint unsigned | 否 |  | 管理员 ID |
| `created_at` | datetime | 是 | current | 创建时间 |
| `updated_at` | datetime | 是 | current | 更新时间 |
| `deleted_at` | datetime | 否 |  | 软删除 |

索引：`idx_survey_status(status)`、`idx_survey_period(start_at, end_at)`、`idx_survey_created(created_at)`。

### 2. `survey_group` 问卷分组表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  | 关联 `survey.id` |
| `public_id` | varchar(64) | 是 |  | 如 `group-base` |
| `name` | varchar(80) | 是 |  | 基础信息、综合意向、联系方式 |
| `sort_no` | int | 是 | 0 | 展示顺序 |
| `enabled` | boolean | 是 | true | 是否展示 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

约束：`uk_survey_group_public(survey_id, public_id)`。

### 3. `survey_setting` 问卷设置表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned unique FK | 是 |  | 每份问卷一条 |
| `require_contact` | boolean | 是 | true | 强制留资 |
| `require_verify_code` | boolean | 是 | true | 提交需短信/邮箱验证码 |
| `identify_invite_link` | boolean | 是 | true | 专属链接无感识别存量客户 |
| `allow_anonymous` | boolean | 是 | false | 是否允许匿名提交 |
| `allow_duplicate_contact` | boolean | 是 | false | 同一联系方式是否可重复提交 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

### 4. `question` 通用题目表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `group_id` | bigint unsigned FK | 是 |  | 所属分组 |
| `public_id` | varchar(64) | 是 |  | 如 `q-industry` |
| `title` | varchar(200) | 是 |  | 题目 |
| `description` | varchar(500) | 否 |  | 题目说明 |
| `type` | varchar(20) | 是 |  | `single/multiple/text/rating` |
| `required` | boolean | 是 | false | 必填 |
| `enabled` | boolean | 是 | true | 是否启用 |
| `sort_no` | int | 是 | 0 | 组内排序 |
| `placeholder` | varchar(200) | 否 |  | 文本题占位 |
| `max_length` | int | 否 |  | 文本题长度 |
| `rating_min` | int | 否 |  | 评分题最小值 |
| `rating_max` | int | 否 |  | 评分题最大值 |
| `rating_min_label` | varchar(80) | 否 |  | 评分低分文案 |
| `rating_max_label` | varchar(80) | 否 |  | 评分高分文案 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

索引：`idx_question_survey_group_sort(survey_id, group_id, sort_no)`。

### 5. `question_option` 通用题选项表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `question_id` | bigint unsigned FK | 是 |  |  |
| `label` | varchar(120) | 是 |  | 展示文案 |
| `value` | varchar(120) | 是 |  | 稳定值 |
| `sort_no` | int | 是 | 0 | 展示顺序 |
| `is_other` | boolean | 是 | false | 是否“其他”选项 |
| `enabled` | boolean | 是 | true | 是否启用 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

约束：`uk_question_option_value(question_id, value)`。

## 模型库与问卷模型配置

### 6. `model_vendor` 模型厂商表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `public_id` | varchar(64) unique | 是 |  | 如 `v-openai` |
| `name` | varchar(80) | 是 |  | OpenAI、DeepSeek |
| `slug` | varchar(80) unique | 是 |  | `openai` |
| `description` | varchar(300) | 否 |  | 说明 |
| `enabled` | boolean | 是 | true | 是否启用 |
| `sort_no` | int | 是 | 0 | 排序 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

### 7. `model_library` 全局模型表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `public_id` | varchar(80) unique | 是 |  | 如 `m-gpt-5-4` |
| `vendor_id` | bigint unsigned FK | 是 |  | 厂商 |
| `model_name` | varchar(120) | 是 |  | 真实模型名，如 `gpt-5.4` |
| `display_name` | varchar(120) | 否 |  | 可选展示名 |
| `enabled` | boolean | 是 | true | 是否启用 |
| `sort_no` | int | 是 | 0 | 排序 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

索引：`idx_model_vendor(vendor_id, enabled, sort_no)`。

### 8. `survey_model_series` 问卷模型系列配置表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `public_id` | varchar(64) | 是 |  | 如 `deepseek` |
| `series_name` | varchar(120) | 是 |  | BCE 系列、DeepSeek 系列 |
| `description` | varchar(500) | 否 |  | 展示给客户的系列说明 |
| `enabled` | boolean | 是 | true | 停用后 H5 不展示，历史数据保留 |
| `sort_no` | int | 是 | 0 | 展示顺序 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

约束：`uk_survey_series_public(survey_id, public_id)`。

### 9. `survey_model_series_model` 系列候选模型表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `series_id` | bigint unsigned FK | 是 |  | 关联 `survey_model_series.id` |
| `model_id` | bigint unsigned FK | 否 |  | 关联全局模型；手动录入时可空 |
| `model_name` | varchar(120) | 是 |  | 冗余真实模型名，保护历史展示 |
| `is_manual` | boolean | 是 | false | 是否模型库外手动录入 |
| `enabled` | boolean | 是 | true | 是否可选 |
| `sort_no` | int | 是 | 0 | 排序 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

索引：`idx_series_model(series_id, enabled, sort_no)`。

### 10. `survey_model_field` 模型需求字段配置表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `series_id` | bigint unsigned FK | 是 |  | 每个系列可配置不同字段 |
| `field_key` | varchar(64) | 是 |  | `model/token/tpm/rpm/cache/scene` |
| `field_label` | varchar(80) | 是 |  | 模型、Token、TPM、RPM、缓存能力、场景 |
| `field_type` | varchar(20) | 是 | `select` | `select/text/number` |
| `enabled` | boolean | 是 | true | 是否展示 |
| `required` | boolean | 是 | false | 是否必填 |
| `sort_no` | int | 是 | 0 | 字段顺序 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

约束：`uk_series_field(series_id, field_key)`。

### 11. `survey_model_field_option` 模型字段选项表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `field_id` | bigint unsigned FK | 是 |  |  |
| `label` | varchar(120) | 是 |  | 如 `6000–10000mil/天` |
| `value` | varchar(120) | 是 |  | 建议与 label 分离，方便国际化/统计 |
| `min_value` | decimal(20,4) | 否 |  | 档位下界，用于配额估算 |
| `max_value` | decimal(20,4) | 否 |  | 档位上界 |
| `mid_value` | decimal(20,4) | 否 |  | 档位中值，直接用于看板求和 |
| `unit` | varchar(32) | 否 |  | `mil/day`、`tpm`、`rpm` 等 |
| `sort_no` | int | 是 | 0 |  |
| `enabled` | boolean | 是 | true |  |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

## 链接、渠道与用户身份

### 12. `survey_channel` 渠道表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `channel_type` | varchar(30) | 是 |  | `invite_link/public_qr/community/manual/other` |
| `name` | varchar(100) | 是 |  | 专属链接、公开二维码、社群转发 |
| `code` | varchar(80) | 是 |  | URL 参数中的渠道码 |
| `enabled` | boolean | 是 | true |  |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

约束：`uk_survey_channel_code(survey_id, code)`。

### 13. `survey_invite` 专属邀请链接表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `channel_id` | bigint unsigned FK | 是 |  | 通常为专属链接渠道 |
| `invite_code` | varchar(120) unique | 是 |  | H5 URL `inv` 参数 |
| `invite_signature` | varchar(255) | 是 |  | 防篡改签名 |
| `customer_id` | bigint unsigned | 否 |  | 站内客户/账号 ID |
| `contact` | varchar(120) | 否 |  | 手机/邮箱，可用于预填 |
| `company` | varchar(160) | 否 |  | 企业/团队 |
| `expires_at` | datetime | 否 |  | 过期时间 |
| `max_submit_count` | int | 是 | 1 | 允许提交次数 |
| `used_count` | int | 是 | 0 | 已提交次数 |
| `enabled` | boolean | 是 | true |  |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

索引：`idx_invite_customer(customer_id)`。

### 14. `survey_login_session` 答题登录/注册会话表（可选）

如果登录体系已有用户中心，此表可以不建；只在调研系统需要独立记录 H5 登录态和验证码核验时使用。

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `user_id` | bigint unsigned | 否 |  | 用户中心 ID |
| `phone` | varchar(32) | 否 |  | 手机 |
| `email` | varchar(120) | 否 |  | 邮箱 |
| `display_name` | varchar(120) | 否 |  | H5 顶部展示 |
| `login_type` | varchar(30) | 是 |  | `phone/account/register/invite` |
| `verified` | boolean | 是 | false | 是否已核验 |
| `login_at` | datetime | 是 | current |  |
| `expired_at` | datetime | 否 |  |  |

## 提交与答案

### 15. `survey_submission` 提交主表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `public_id` | varchar(64) unique | 是 |  | 对外提交 ID |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `channel_id` | bigint unsigned FK | 否 |  | 来源渠道 |
| `invite_id` | bigint unsigned FK | 否 |  | 专属链接 |
| `user_id` | bigint unsigned | 否 |  | 登录用户 ID |
| `customer_id` | bigint unsigned | 否 |  | 存量客户 ID |
| `identity` | varchar(20) | 是 | `unknown` | `existing/potential/unknown` |
| `status` | varchar(20) | 是 | `submitted` | `submitted/invalid/archived` |
| `submitted_at` | datetime | 是 | current | 提交时间 |
| `contact` | varchar(120) | 否 |  | 手机或邮箱，建议加密/脱敏展示 |
| `contact_hash` | char(64) | 否 |  | 去重和检索用 |
| `contact_verified` | boolean | 是 | false | 是否验证码核验 |
| `company` | varchar(160) | 否 |  | 企业/团队名称 |
| `industry` | varchar(80) | 否 |  | 所属行业 |
| `industry_other` | varchar(120) | 否 |  | 其他行业 |
| `team_size` | varchar(80) | 否 |  | 团队规模 |
| `monthly_budget` | varchar(80) | 否 |  | 当前月度 API 预算 |
| `current_suppliers_text` | varchar(500) | 否 |  | 当前在用供应商快照，便于列表展示 |
| `willing_demo` | boolean | 是 | false | 是否愿意演示/试用 |
| `preference` | varchar(80) | 否 |  | 价格优先/稳定性优先/均衡 |
| `advice` | text | 否 |  | 其他建议 |
| `ip` | varchar(64) | 否 |  | 风控 |
| `user_agent` | varchar(500) | 否 |  | 端信息 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

索引：`idx_submission_survey_time(survey_id, submitted_at)`、`idx_submission_contact_hash(contact_hash)`、`idx_submission_channel(channel_id)`、`idx_submission_identity(identity)`。

### 16. `submission_answer` 通用题答案表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `submission_id` | bigint unsigned FK | 是 |  |  |
| `question_id` | bigint unsigned FK | 是 |  |  |
| `question_public_id` | varchar(64) | 是 |  | 冗余快照 |
| `question_title` | varchar(200) | 是 |  | 冗余快照，防配置修改影响历史 |
| `question_type` | varchar(20) | 是 |  |  |
| `answer_text` | text | 否 |  | 文本答案或单选展示 |
| `answer_number` | decimal(20,4) | 否 |  | 评分/数值 |
| `answer_json` | json | 否 |  | 多选数组、复杂答案 |
| `created_at` | datetime | 是 | current |  |

约束：`uk_submission_question(submission_id, question_id)`。

### 17. `submission_answer_option` 通用题选中选项表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `answer_id` | bigint unsigned FK | 是 |  |  |
| `option_id` | bigint unsigned FK | 否 |  | 配置项 ID，历史兼容可空 |
| `option_label` | varchar(120) | 是 |  | 选项快照 |
| `option_value` | varchar(120) | 是 |  | 选项值快照 |
| `other_text` | varchar(200) | 否 |  | 选择“其他”时填写 |

### 18. `submission_supplier` 当前在用供应商答案表

供应商是高频统计维度，建议从多选答案中同步一份结构化表。

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `submission_id` | bigint unsigned FK | 是 |  |  |
| `supplier_name` | varchar(120) | 是 |  | OpenAI、Claude、其他 |
| `is_other` | boolean | 是 | false |  |
| `sort_no` | int | 是 | 0 |  |

索引：`idx_supplier_name(supplier_name)`。

### 19. `submission_model_answer` 分模型需求答案表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `submission_id` | bigint unsigned FK | 是 |  |  |
| `survey_id` | bigint unsigned FK | 是 |  | 冗余，便于统计 |
| `series_id` | bigint unsigned FK | 是 |  | 问卷模型系列 |
| `series_name` | varchar(120) | 是 |  | 系列快照 |
| `model_id` | bigint unsigned FK | 否 |  | 选中模型库 ID |
| `model_name` | varchar(120) | 是 |  | 真实模型名/手动录入 |
| `need_status` | varchar(30) | 是 | `needed` | 需要/观望/不需要，当前原型默认需要 |
| `daily_token_tier` | varchar(120) | 否 |  | 日 Token 档位原文 |
| `daily_token_mid` | decimal(20,4) | 否 |  | 估算中值 |
| `tpm_tier` | varchar(120) | 否 |  | TPM 档位原文 |
| `tpm_mid` | decimal(20,4) | 否 |  | 估算中值 |
| `rpm_tier` | varchar(120) | 否 |  | RPM 档位原文 |
| `rpm_mid` | decimal(20,4) | 否 |  | 估算中值 |
| `cache_need` | varchar(20) | 否 |  | `needed/not_needed/unknown` |
| `scenario` | varchar(120) | 否 |  | 场景选项 |
| `scenario_other` | varchar(200) | 否 |  | 其他场景 |
| `answer_json` | json | 否 |  | 动态字段完整快照 |
| `sort_no` | int | 是 | 0 | 同一系列多行排序 |
| `created_at` | datetime | 是 | current |  |

索引：`idx_model_answer_survey_model(survey_id, model_name)`、`idx_model_answer_series(series_id)`、`idx_model_answer_cache(cache_need)`。

### 20. `submission_priority_series` 优先上线意向表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `submission_id` | bigint unsigned FK | 是 |  |  |
| `series_id` | bigint unsigned FK | 否 |  |  |
| `series_name` | varchar(120) | 是 |  | 快照 |
| `rank_no` | int | 是 | 0 | 排序/勾选顺序 |

索引：`idx_priority_series(series_id)`。

### 21. `customer_usage_snapshot` 存量客户真实用量快照表

用于原型中的「意向 vs 近 30 天实际」对比。如果真实用量在外部计费系统，可用同步表或视图。

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `customer_id` | bigint unsigned | 是 |  | 存量客户 |
| `survey_id` | bigint unsigned FK | 否 |  | 可按问卷快照 |
| `period_start` | date | 是 |  | 统计开始 |
| `period_end` | date | 是 |  | 统计结束 |
| `primary_models` | varchar(500) | 否 |  | 当前主用模型快照 |
| `daily_token_avg` | decimal(20,4) | 否 |  | 日均 Token |
| `tpm_peak` | decimal(20,4) | 否 |  | 峰值 TPM |
| `rpm_peak` | decimal(20,4) | 否 |  | 峰值 RPM |
| `raw_json` | json | 否 |  | 真实用量明细快照 |
| `created_at` | datetime | 是 | current |  |

索引：`idx_usage_customer_period(customer_id, period_start, period_end)`。

### 22. `submission_usage_comparison` 意向与真实用量对比表（可选）

如果对比结果需要人工校准或持久化展示，建此表；否则可以实时计算。

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `submission_id` | bigint unsigned FK | 是 |  |  |
| `dimension` | varchar(80) | 是 |  | 日 Token、峰值 TPM、当前主用模型 |
| `intent_value` | varchar(120) | 否 |  | 本次填报 |
| `actual_value` | varchar(120) | 否 |  | 近 30 天实际 |
| `judgement` | varchar(80) | 否 |  | 吻合、高转化等 |
| `sort_no` | int | 是 | 0 |  |

## 看板汇总表（数据量大时再建）

### 23. `survey_daily_stats` 问卷日汇总表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `stat_date` | date | 是 |  | 日期 |
| `submission_count` | int | 是 | 0 | 提交数 |
| `existing_customer_count` | int | 是 | 0 | 存量客户数 |
| `potential_customer_count` | int | 是 | 0 | 潜客数 |
| `demo_willing_count` | int | 是 | 0 | 愿意演示数 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

约束：`uk_survey_daily(survey_id, stat_date)`。

### 24. `survey_model_daily_stats` 模型日汇总表

| 字段 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | bigint unsigned PK | 是 | auto |  |
| `survey_id` | bigint unsigned FK | 是 |  |  |
| `stat_date` | date | 是 |  | 日期 |
| `series_name` | varchar(120) | 是 |  | 系列快照 |
| `model_name` | varchar(120) | 否 |  | 可按模型或系列聚合 |
| `customer_count` | int | 是 | 0 | 需求客户数 |
| `daily_token_total_mid` | decimal(24,4) | 是 | 0 | Token 中值加总 |
| `tpm_total_mid` | decimal(24,4) | 是 | 0 | TPM 中值加总 |
| `rpm_total_mid` | decimal(24,4) | 是 | 0 | RPM 中值加总 |
| `cache_needed_count` | int | 是 | 0 | 需要缓存数 |
| `cache_unknown_count` | int | 是 | 0 | 不确定缓存数 |
| `created_at` | datetime | 是 | current |  |
| `updated_at` | datetime | 是 | current |  |

索引：`idx_model_daily(survey_id, stat_date, series_name)`。

## 推荐查询映射

| 页面/接口 | 主要表 | 说明 |
| --- | --- | --- |
| 问卷列表 | `survey` | 搜索名称、筛选状态、展示周期/参与数；参与数可从提交表聚合或冗余计数 |
| 问卷配置-模型项 | `survey_model_series`、`survey_model_series_model`、`survey_model_field`、`survey_model_field_option` | 支持添加、复制、启停、配置字段/选项 |
| 问卷配置-通用题目 | `survey_group`、`question`、`question_option` | 支持分组筛选、题型、必填、启停 |
| 问卷设置 | `survey_setting` | 留资、验证码、专属链接识别 |
| H5 问卷渲染 | 以上配置表 + `survey_channel/survey_invite` | 组装成前端 schema |
| 提交问卷 | `survey_submission`、`submission_answer`、`submission_model_answer`、`submission_priority_series` | 一次事务写入 |
| 数据看板 | `survey_submission`、`submission_model_answer`、`submission_supplier` | 小数据实时聚合，大数据读汇总表 |
| 提交详情 | `survey_submission`、答案表、`customer_usage_snapshot`、`submission_usage_comparison` | 存量客户显示实际用量对比，潜客显示触达提示 |

## 最小落库版本

如果第一阶段只做 MVP，建议先建这些表：

1. `survey`
2. `survey_group`
3. `survey_setting`
4. `question`
5. `question_option`
6. `model_vendor`
7. `model_library`
8. `survey_model_series`
9. `survey_model_series_model`
10. `survey_model_field`
11. `survey_model_field_option`
12. `survey_channel`
13. `survey_invite`
14. `survey_submission`
15. `submission_answer`
16. `submission_answer_option`
17. `submission_supplier`
18. `submission_model_answer`
19. `submission_priority_series`

`customer_usage_snapshot`、`submission_usage_comparison`、`survey_daily_stats`、`survey_model_daily_stats` 可以第二阶段再加。

## 一致性规则

- 发布问卷前必须有完整周期、至少一个启用分组、至少一个启用模型系列或通用题目。
- `survey.status = running` 时，H5 仅展示 `enabled = true` 的题目、系列、模型、字段、选项。
- 修改配置不应影响历史提交展示，所以提交答案必须保存题目标题、系列名、模型名、选项文案等快照字段。
- 专属链接识别存量客户时，`survey_submission.invite_id/customer_id/identity` 同步写入。
- 联系方式建议明文加密存储，同时维护 `contact_hash` 做检索和防重复。
- 配额测算用字段选项的 `mid_value`，不要从中文档位文案临时解析。
