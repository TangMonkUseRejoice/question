import type {
  CacheRow,
  DashboardMetric,
  HeatRow,
  ModelItem,
  QuestionConfig,
  ProfileRow,
  QuotaRow,
  ResponseRecord,
  SelectOption,
  SurveySettings,
  SurveyRecord
} from './types';

type ResponseRecordSeed = Omit<
  ResponseRecord,
  'advice' | 'modelAnswers' | 'monthlyBudget' | 'potentialCustomerTip' | 'preference' | 'usageComparison'
>;

const defaultUsageComparison = [
  { dimension: '日 Token', intent: '6000–10000mil', actual: '7200mil', judgement: '吻合' },
  { dimension: '峰值 TPM', intent: '2000–3000万', actual: '2380万', judgement: '吻合' },
  { dimension: '当前主用模型', intent: '—', actual: 'Claude / DeepSeek', judgement: '高转化' }
];

const toResponseRecord = (record: ResponseRecordSeed): ResponseRecord => ({
  ...record,
  monthlyBudget: record.identity.includes('存量') ? '2–10万' : '1–5万',
  modelAnswers: record.models.map(model => ({
    model,
    needStatus: '需要',
    dailyToken: '6000–10000mil/天',
    tpm: '2000–3000万',
    rpm: '500–800',
    cacheCapability: record.cache
  })),
  usageComparison: record.identity.includes('存量') ? defaultUsageComparison : [],
  preference: '稳定性优先',
  advice: '希望尽快上线，并提供并发弹性。',
  potentialCustomerTip: '无站内账号，暂无真实用量可关联；以填报意向 + 联系方式为准，建议销售优先触达。'
});

export const surveys: SurveyRecord[] = [
  {
    id: 'model-intent',
    name: '北京智算云途模型意向调研',
    isDefault: true,
    groups: [
      { id: 'group-base', name: '基础信息', sort: 1 },
      { id: 'group-intent', name: '综合意向', sort: 2 },
      { id: 'group-contact', name: '联系方式', sort: 3 }
    ],
    period: '2026-06-20 ~ 2026-07-10',
    status: 'running',
    participants: 248,
    createdAt: '2026-06-20'
  },
  {
    id: 'q1-satisfaction',
    name: '2026 Q1 模型满意度调研',
    groups: [
      { id: 'group-q1-base', name: '基础信息', sort: 1 },
      { id: 'group-q1-satisfaction', name: '满意度反馈', sort: 2 },
      { id: 'group-q1-contact', name: '联系方式', sort: 3 }
    ],
    period: '2026-03-01 ~ 2026-03-15',
    status: 'ended',
    participants: 512,
    createdAt: '2026-02-28'
  },
  {
    id: 'private-deploy',
    name: '企业版私有化部署需求调研',
    groups: [
      { id: 'group-private-base', name: '基础信息', sort: 1 },
      { id: 'group-private-demand', name: '私有化需求', sort: 2 },
      { id: 'group-private-contact', name: '联系方式', sort: 3 }
    ],
    period: '— ~ —',
    status: 'draft',
    participants: 0,
    createdAt: '2026-06-18'
  }
];

export const responseRecords: ResponseRecord[] = ([
  {
    id: 'r-1',
    surveyId: 'model-intent',
    submittedAt: '2026-06-22 09:14',
    customer: '138****6021 / 某AI客服SaaS',
    contact: '138****6021',
    company: '某AI客服SaaS',
    identity: '存量客户',
    industry: '企业服务SaaS',
    teamSize: '51-200人',
    currentSuppliers: ['OpenAI', 'DeepSeek'],
    models: ['claude-opus-4-8', 'deepseek-v4-pro', 'qwen3.7-max'],
    modelSeries: ['BCE 系列', 'DeepSeek 系列', 'Qwen 系列'],
    cache: '需要',
    channel: '专属链接',
    willingDemo: '是',
    quotaRemark: '客服高峰期需要更高 TPM，期望支持批量缓存。',
    scenario: 'AI 客服、多轮对话、知识库检索。'
  },
  {
    id: 'r-2',
    surveyId: 'model-intent',
    submittedAt: '2026-06-22 08:51',
    customer: 'zhang@acme.com / Acme 科技',
    contact: 'zhang@acme.com',
    company: 'Acme 科技',
    identity: '潜在客户',
    industry: '互联网/AI应用',
    teamSize: '201-500人',
    currentSuppliers: ['OpenAI', 'Claude'],
    models: ['deepseek-v4-pro', 'glm-5.1'],
    modelSeries: ['DeepSeek 系列', 'GLM 系列'],
    cache: '需要',
    channel: '公开二维码',
    willingDemo: '是',
    quotaRemark: '需要预估日调用量和私有化报价。',
    scenario: '智能体编排、代码生成、运营分析。'
  },
  {
    id: 'r-3',
    surveyId: 'model-intent',
    submittedAt: '2026-06-21 22:03',
    customer: '186****3380 / 灵犀教育',
    contact: '186****3380',
    company: '灵犀教育',
    identity: '存量客户',
    industry: '教育',
    teamSize: '11-50人',
    currentSuppliers: ['Qwen'],
    models: ['qwen3.7-max', 'kimi-k2.6'],
    modelSeries: ['Qwen 系列', 'Kimi 系列'],
    cache: '不需要',
    channel: '专属链接',
    willingDemo: '否',
    quotaRemark: '主要关注稳定输出和价格。',
    scenario: '题目生成、作文批改、教研素材。'
  },
  {
    id: 'r-4',
    surveyId: 'model-intent',
    submittedAt: '2026-06-21 19:40',
    customer: 'li@fintech.cn / 融智金融',
    contact: 'li@fintech.cn',
    company: '融智金融',
    identity: '潜在客户',
    industry: '金融',
    teamSize: '501-1000人',
    currentSuppliers: ['Claude', 'Gemini'],
    models: ['claude-opus-4-8', 'glm-5.1'],
    modelSeries: ['BCE 系列', 'GLM 系列'],
    cache: '需要',
    channel: '社群转发',
    willingDemo: '是',
    quotaRemark: '希望重点评估审计、数据隔离和并发能力。',
    scenario: '研报摘要、风控问答、投研助理。'
  },
  {
    id: 'r-5',
    surveyId: 'model-intent',
    submittedAt: '2026-06-21 16:22',
    customer: '139****7711 / —',
    contact: '139****7711',
    company: '—',
    identity: '存量客户',
    industry: '电商',
    teamSize: '51-200人',
    currentSuppliers: ['MiniMax'],
    models: ['MiniMax-M2.5', 'kimi-k2.5'],
    modelSeries: ['MiniMax 系列', 'Kimi 系列'],
    cache: '不确定',
    channel: '专属链接',
    willingDemo: '否',
    quotaRemark: '需要确认缓存是否适合商品素材批处理。',
    scenario: '商品文案、客服、直播脚本。'
  },
  {
    id: 'r-6',
    surveyId: 'model-intent',
    submittedAt: '2026-06-21 14:08',
    customer: 'wang@devtools.io / 码上工具',
    contact: 'wang@devtools.io',
    company: '码上工具',
    identity: '潜在客户',
    industry: '互联网/AI应用',
    teamSize: '11-50人',
    currentSuppliers: ['OpenAI', 'Qwen'],
    models: ['deepseek-v4-pro', 'qwen3.7-max', 'gpt-5.4'],
    modelSeries: ['DeepSeek 系列', 'Qwen 系列', 'BCE 系列'],
    cache: '需要',
    channel: '公开二维码',
    willingDemo: '是',
    quotaRemark: '关注代码生成模型的吞吐和上下文长度。',
    scenario: 'IDE 插件、自动修复、代码解释。'
  },
  {
    id: 'r-7',
    surveyId: 'model-intent',
    submittedAt: '2026-06-21 11:55',
    customer: '135****9006 / 政通数据',
    contact: '135****9006',
    company: '政通数据',
    identity: '存量客户',
    industry: '政企',
    teamSize: '1000人以上',
    currentSuppliers: ['GLM'],
    models: ['glm-5.1'],
    modelSeries: ['GLM 系列'],
    cache: '需要',
    channel: '专属链接',
    willingDemo: '否',
    quotaRemark: '重点关注国产化和私有部署。',
    scenario: '政策问答、公文处理、知识检索。'
  },
  {
    id: 'r-8',
    surveyId: 'model-intent',
    submittedAt: '2026-06-21 10:31',
    customer: 'chen@startup.com / 初新网络',
    contact: 'chen@startup.com',
    company: '初新网络',
    identity: '潜在客户',
    industry: '互联网/AI应用',
    teamSize: '1-10人',
    currentSuppliers: ['Kimi'],
    models: ['kimi-k2.6', 'mimo-v2.5-pro'],
    modelSeries: ['Kimi 系列', 'MiMo 系列'],
    cache: '不需要',
    channel: '社群转发',
    willingDemo: '否',
    quotaRemark: '先小规模试用，暂不需要缓存。',
    scenario: '内容生成、营销素材、客服辅助。'
  },
  {
    id: 'r-9',
    surveyId: 'q1-satisfaction',
    submittedAt: '2026-03-12 15:20',
    customer: 'ops@retail.cn / 远川零售',
    contact: 'ops@retail.cn',
    company: '远川零售',
    identity: '存量客户',
    industry: '电商',
    teamSize: '201-500人',
    currentSuppliers: ['Qwen', 'DeepSeek'],
    models: ['qwen3.7-plus', 'deepseek-v3.1'],
    modelSeries: ['Qwen 系列', 'DeepSeek 系列'],
    cache: '需要',
    channel: '专属链接',
    willingDemo: '是',
    quotaRemark: '满意度高，但希望降低高峰期排队。',
    scenario: '商品文案、客服工单、活动素材。'
  },
  {
    id: 'r-10',
    surveyId: 'q1-satisfaction',
    submittedAt: '2026-03-10 10:08',
    customer: 'ai@medic.example / 安和医疗',
    contact: 'ai@medic.example',
    company: '安和医疗',
    identity: '潜在客户',
    industry: '医疗',
    teamSize: '51-200人',
    currentSuppliers: ['Claude'],
    models: ['claude-sonnet-4-6', 'glm-5'],
    modelSeries: ['BCE 系列', 'GLM 系列'],
    cache: '不确定',
    channel: '公开二维码',
    willingDemo: '否',
    quotaRemark: '关注合规和数据隔离，暂不确定缓存策略。',
    scenario: '报告摘要、随访问答、知识库检索。'
  }
] satisfies ResponseRecordSeed[]).map(toResponseRecord);

const DEFAULT_FIELD_OPTIONS: Record<string, string[]> = {
  Token: ['0–1000mil/天', '1000–3000mil/天', '3000–6000mil/天', '6000–10000mil/天', '>10000mil/天'],
  TPM: ['0–500万', '500–1000万', '1000–2000万', '2000–3000万', '>3000万'],
  RPM: ['0–300', '300–500', '500–800', '>800'],
  缓存能力: ['需要', '不需要', '不确定'],
  场景: ['对话/客服', '代码', '内容生成', 'RAG/知识库', 'Agent', '数据处理', '其他']
};

export const modelItems: ModelItem[] = [
  {
    id: 'bce',
    surveyId: 'model-intent',
    sort: 1,
    series: 'BCE 系列',
    description: '高端旗舰 · Claude / GPT / Gemini 等',
    models: [
      'claude-opus-4-8',
      'claude-sonnet-4-6',
      'claude-haiku-4-5',
      'gpt-5.4',
      'gpt-5.2',
      'gemini-3-pro-preview',
      'gemini-2.5-pro'
    ],
    fields: ['模型', 'Token', 'TPM', 'RPM', '缓存能力', '场景'],
    fieldConfigs: buildDefaultFieldConfigs(['模型', 'Token', 'TPM', 'RPM', '缓存能力', '场景']),
    enabled: true
  },
  {
    id: 'deepseek',
    surveyId: 'model-intent',
    sort: 2,
    series: 'DeepSeek 系列',
    models: ['deepseek-v4-pro', 'deepseek-v4-flash', 'deepseek-v3.1', 'deepseek-r1'],
    fields: ['模型', 'Token', 'TPM', 'RPM', '缓存能力'],
    fieldConfigs: buildDefaultFieldConfigs(['模型', 'Token', 'TPM', 'RPM', '缓存能力']),
    enabled: true
  },
  {
    id: 'glm',
    surveyId: 'model-intent',
    sort: 3,
    series: 'GLM 系列（智谱）',
    models: ['glm-5.1', 'glm-5'],
    fields: ['模型', 'Token', 'TPM', 'RPM', '缓存能力', '场景'],
    fieldConfigs: buildDefaultFieldConfigs(['模型', 'Token', 'TPM', 'RPM', '缓存能力', '场景']),
    enabled: true
  },
  {
    id: 'qwen',
    surveyId: 'model-intent',
    sort: 4,
    series: 'Qwen 系列（阿里）',
    models: ['qwen3.7-max', 'qwen3.7-plus', 'qwen3.6-plus', 'qwen3.5-plus', 'qwen-plus'],
    fields: ['模型', 'Token', 'TPM', 'RPM', '缓存能力', '场景'],
    fieldConfigs: buildDefaultFieldConfigs(['模型', 'Token', 'TPM', 'RPM', '缓存能力', '场景']),
    enabled: true
  },
  {
    id: 'kimi',
    surveyId: 'model-intent',
    sort: 5,
    series: 'Kimi 系列（Moonshot）',
    models: ['kimi-k2.6', 'kimi-k2.5'],
    fields: ['模型', 'Token', 'TPM', 'RPM', '缓存能力'],
    fieldConfigs: buildDefaultFieldConfigs(['模型', 'Token', 'TPM', 'RPM', '缓存能力']),
    enabled: true
  }
];

export const questionConfigs: QuestionConfig[] = [
  {
    id: 'q-industry',
    surveyId: 'model-intent',
    groupId: 'group-base',
    group: '基础信息',
    title: '所属行业',
    type: 'single',
    options: ['互联网/AI应用', '企业服务SaaS', '金融', '教育', '政企', '其他'],
    required: true,
    enabled: true,
    sort: 1
  },
  {
    id: 'q-team-size',
    surveyId: 'model-intent',
    groupId: 'group-base',
    group: '基础信息',
    title: '团队规模',
    type: 'single',
    options: ['1-10人', '11-50人', '51-200人', '201-500人', '500人以上'],
    required: true,
    enabled: true,
    sort: 2
  },
  {
    id: 'q-suppliers',
    surveyId: 'model-intent',
    groupId: 'group-intent',
    group: '综合意向',
    title: '当前使用的模型供应商',
    type: 'multiple',
    options: ['OpenAI', 'Claude', 'Gemini', 'DeepSeek', '通义Qwen', '其他'],
    required: false,
    enabled: true,
    sort: 3
  },
  {
    id: 'q-scenario',
    surveyId: 'model-intent',
    groupId: 'group-intent',
    group: '综合意向',
    title: '主要使用场景',
    type: 'text',
    options: [],
    required: true,
    enabled: true,
    sort: 4
  },
  {
    id: 'q-contact',
    surveyId: 'model-intent',
    groupId: 'group-contact',
    group: '联系方式',
    title: '手机号或邮箱',
    type: 'text',
    options: [],
    required: true,
    enabled: true,
    sort: 5
  }
];

export const surveySettings: SurveySettings = {
  requireContact: true,
  requireVerifyCode: true,
  identifyInviteLink: true
};

function buildDefaultFieldConfigs(fields: string[]) {
  return fields.map(name => ({
    name,
    enabled: true,
    required: ['模型', 'Token', 'TPM', 'RPM'].includes(name),
    options: DEFAULT_FIELD_OPTIONS[name] ?? []
  }));
}

export const dashboardMetrics: DashboardMetric[] = [
  { label: '候选模型系列', value: '7', subLabel: '候选模型数', subValue: '23' },
  { label: '需求最高系列', value: 'DeepSeek', subLabel: '累计模型需求', subValue: '537 人次' },
  { label: '需要缓存占比', value: '58%', subLabel: '不确定缓存', subValue: '21%' },
  { label: '预估日 Token 总量', value: '3,222 亿mil/天', subLabel: '预估峰值 TPM', subValue: '102 亿' }
];

export const heatRows: HeatRow[] = [
  { name: 'BCE', value: 102 },
  { name: 'DeepSeek', value: 109 },
  { name: 'GLM', value: 86 },
  { name: 'Qwen', value: 92 },
  { name: 'Kimi', value: 63 },
  { name: 'MiniMax', value: 50 },
  { name: 'MiMo', value: 35 }
];

export const quotaRows: QuotaRow[] = [
  { modelSeries: 'BCE 系列', customerCount: 102, dailyToken: '642.6 亿 mil/天', tpm: '21.42 亿', rpm: '53,040', cacheRatio: '72%' },
  { modelSeries: 'DeepSeek 系列', customerCount: 109, dailyToken: '1068.2 亿 mil/天', tpm: '29.98 亿', rpm: '75,210', cacheRatio: '55%' },
  { modelSeries: 'GLM 系列', customerCount: 86, dailyToken: '464.4 亿 mil/天', tpm: '16.34 亿', rpm: '41,280', cacheRatio: '61%' },
  { modelSeries: 'Qwen 系列', customerCount: 92, dailyToken: '542.8 亿 mil/天', tpm: '17.02 亿', rpm: '43,240', cacheRatio: '49%' },
  { modelSeries: 'Kimi 系列', customerCount: 63, dailyToken: '264.6 亿 mil/天', tpm: '9.45 亿', rpm: '25,830', cacheRatio: '40%' },
  { modelSeries: 'MiniMax 系列', customerCount: 50, dailyToken: '155.0 亿 mil/天', tpm: '4.90 亿', rpm: '18,000', cacheRatio: '38%' },
  { modelSeries: 'MiMo 系列', customerCount: 35, dailyToken: '84.0 亿 mil/天', tpm: '2.87 亿', rpm: '11,550', cacheRatio: '33%' }
];

export const cacheSummary: CacheRow[] = [
  { name: '需要缓存能力', value: 58 },
  { name: '不需要', value: 21 },
  { name: '不确定', value: 21 }
];

export const cacheSeries: CacheRow[] = [
  { name: 'BCE', value: 72 },
  { name: 'DeepSeek', value: 55 },
  { name: 'GLM', value: 61 },
  { name: 'Qwen', value: 49 },
  { name: 'Kimi', value: 40 },
  { name: 'MiniMax', value: 38 },
  { name: 'MiMo', value: 33 }
];

export const industries: ProfileRow[] = [
  { name: '互联网/AI应用', value: 34 },
  { name: '企业服务SaaS', value: 28 },
  { name: '金融', value: 16 },
  { name: '教育', value: 12 },
  { name: '政企', value: 10 }
];

export const teamSizes: ProfileRow[] = [
  { name: '1-10人', value: 32 },
  { name: '11-50人', value: 70 },
  { name: '51-200人', value: 86 },
  { name: '201-500人', value: 58 },
  { name: '500人以上', value: 42 }
];

export const suppliers: ProfileRow[] = [
  { name: 'OpenAI', value: 96 },
  { name: 'Claude', value: 62 },
  { name: 'Gemini', value: 45 },
  { name: 'DeepSeek', value: 84 },
  { name: '通义Qwen', value: 55 }
];

export const modelSeriesOptions: SelectOption[] = [
  { label: '全部模型系列', value: 'all' },
  { label: 'BCE 系列', value: 'BCE 系列' },
  { label: 'DeepSeek 系列', value: 'DeepSeek 系列' },
  { label: 'GLM 系列', value: 'GLM 系列' },
  { label: 'Qwen 系列', value: 'Qwen 系列' },
  { label: 'Kimi 系列', value: 'Kimi 系列' },
  { label: 'MiniMax 系列', value: 'MiniMax 系列' },
  { label: 'MiMo 系列', value: 'MiMo 系列' }
];

export const channelOptions: SelectOption[] = [
  { label: '全部渠道', value: 'all' },
  { label: '专属链接', value: '专属链接' },
  { label: '公开二维码', value: '公开二维码' },
  { label: '社群转发', value: '社群转发' }
];
