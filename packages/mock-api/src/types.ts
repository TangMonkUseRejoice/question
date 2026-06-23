export type AdminPage = 'dashboard' | 'surveys' | 'config';

export type SurveyStatus = 'running' | 'ended' | 'draft';

export type SurveyRecord = {
  id: string;
  name: string;
  isDefault?: boolean;
  period: string;
  status: SurveyStatus;
  participants: number;
  createdAt: string;
};

export type ResponseRecord = {
  id: string;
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
};

export type ModelItem = {
  id: string;
  series: string;
  description?: string;
  models: string[];
  fields: string[];
  enabled: boolean;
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
