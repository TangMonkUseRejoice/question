export type AdminPage = 'dashboard' | 'surveys' | 'config';

export type SurveyStatus = 'running' | 'ended' | 'draft';

export type SurveyRecord = {
  id: string;
  name: string;
  isDefault?: boolean;
  groups: SurveyGroup[];
  period: string;
  status: SurveyStatus;
  participants: number;
  createdAt: string;
};

export type SurveyGroup = {
  id: string;
  name: string;
  sort: number;
};

export type ResponseRecord = {
  id: string;
  surveyId: string;
  submittedAt: string;
  customer: string;
  contact: string;
  company: string;
  identity: string;
  industry: string;
  teamSize: string;
  currentSuppliers: string[];
  models: string[];
  modelSeries: string[];
  cache: string;
  channel: string;
  willingDemo: string;
  quotaRemark: string;
  scenario: string;
  monthlyBudget: string;
  modelAnswers: ResponseModelAnswer[];
  usageComparison: UsageComparisonRow[];
  preference: string;
  advice: string;
  potentialCustomerTip: string;
};

export type ResponseModelAnswer = {
  model: string;
  needStatus: string;
  dailyToken: string;
  tpm: string;
  rpm: string;
  cacheCapability: string;
};

export type UsageComparisonRow = {
  dimension: string;
  intent: string;
  actual: string;
  judgement: string;
};

export type ModelItem = {
  id: string;
  surveyId: string;
  sort: number;
  series: string;
  description?: string;
  models: string[];
  fields: string[];
  fieldConfigs: ModelFieldConfig[];
  enabled: boolean;
};

export type ModelFieldConfig = {
  name: string;
  enabled: boolean;
  required: boolean;
  options: string[];
};

export type QuestionType = 'single' | 'multiple' | 'text';

export type QuestionConfig = {
  id: string;
  surveyId: string;
  groupId: string;
  group: string;
  title: string;
  type: QuestionType;
  options: string[];
  required: boolean;
  enabled: boolean;
  sort: number;
};

export type SurveySettings = {
  requireContact: boolean;
  requireVerifyCode: boolean;
  identifyInviteLink: boolean;
};

export type DashboardMetric = {
  label: string;
  value: string;
  subLabel: string;
  subValue: string;
};

export type HeatRow = {
  name: string;
  value: number;
};

export type QuotaRow = {
  modelSeries: string;
  customerCount: number;
  dailyToken: string;
  tpm: string;
  rpm: string;
  cacheRatio: string;
};

export type CacheRow = {
  name: string;
  value: number;
};

export type ProfileRow = {
  name: string;
  value: number;
};

export type DashboardTabData = {
  heatRows: HeatRow[];
  quotaRows: QuotaRow[];
  cacheSummary: CacheRow[];
  cacheSeries: CacheRow[];
  industries: ProfileRow[];
  teamSizes: ProfileRow[];
  suppliers: ProfileRow[];
};

export type DashboardOverview = {
  metrics: DashboardMetric[];
  tabs: DashboardTabData;
  responseRecords: ResponseRecord[];
};

export type ResponseQuery = {
  surveyId?: string;
  keyword?: string;
  modelSeries?: string;
  channel?: string;
  page?: number;
  pageSize?: number;
};

export type PageResult<T> = {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type SelectOption = {
  label: string;
  value: string;
};
