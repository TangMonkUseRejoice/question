import type {
  DashboardOverview,
  LibraryModelRow,
  ModelItem,
  ModelVendor,
  PageResult,
  QuestionConfig,
  ResponseQuery,
  ResponseRecord,
  SelectOption,
  SurveyGroup,
  SurveySettings,
  SurveyRecord
} from '@questionnaire/mock-api';
import { request } from './request';

type RequestConfig = {
  signal?: AbortSignal;
};

type DashboardFilters = {
  modelSeriesOptions: SelectOption[];
  channelOptions: SelectOption[];
};

type DashboardBootstrap = {
  surveys: SurveyRecord[];
  filters: DashboardFilters;
};

export const ADMIN_ENDPOINTS = {
  dashboardBootstrap: '/dashboard/bootstrap',
  dashboardOverview: '/dashboard/overview',
  responseRecords: '/dashboard/responses',
  responseRecordDetail: '/dashboard/responses/detail',
  surveys: '/surveys',
  modelItems: '/surveys/model-items',
  questions: '/surveys/questions',
  surveyGroups: '/surveys/groups',
  surveySettings: '/surveys/settings',
  modelVendors: '/model-vendors',
  models: '/models'
} as const;

/**
 * 获取看板初始化数据。
 */
export function getDashboardBootstrap(config: RequestConfig = {}): Promise<DashboardBootstrap> {
  return request({
    url: ADMIN_ENDPOINTS.dashboardBootstrap,
    signal: config.signal
  });
}

/**
 * 获取数据看板概览。
 */
export function fetchDashboardOverview(
  surveyId: string,
  config: RequestConfig = {}
): Promise<DashboardOverview> {
  return request({
    url: ADMIN_ENDPOINTS.dashboardOverview,
    params: { surveyId },
    signal: config.signal
  });
}

/**
 * 分页查询提交明细。
 */
export function fetchResponseRecords(
  query: ResponseQuery,
  config: RequestConfig = {}
): Promise<PageResult<ResponseRecord>> {
  return request({
    url: ADMIN_ENDPOINTS.responseRecords,
    params: query,
    signal: config.signal
  });
}

/**
 * 获取提交详情。
 */
export function fetchResponseRecordDetail(
  id: string,
  config: RequestConfig = {}
): Promise<ResponseRecord | undefined> {
  return request({
    url: ADMIN_ENDPOINTS.responseRecordDetail,
    params: { id },
    signal: config.signal
  });
}

/**
 * 获取问卷列表。
 */
export async function fetchSurveys(config: RequestConfig = {}): Promise<SurveyRecord[]> {
  const page = await fetchSurveyPage({ pageSize: 100 }, config);
  return page.records;
}

/**
 * 获取问卷配置模型项。
 */
export function fetchModelItems(config: RequestConfig = {}): Promise<ModelItem[]> {
  return fetchModelItemPage({ pageSize: 100 }, config).then(page => page.records);
}

export function fetchModelItemPage(
  query: Record<string, unknown>,
  config: RequestConfig = {}
): Promise<PageResult<ModelItem>> {
  return request({ url: ADMIN_ENDPOINTS.modelItems, params: query, signal: config.signal });
}

export function createModelItemApi(input: Partial<ModelItem>): Promise<ModelItem> {
  return request({ url: ADMIN_ENDPOINTS.modelItems, method: 'POST', body: input });
}

export function updateModelItemApi(id: string, input: Partial<ModelItem>): Promise<ModelItem> {
  return request({ url: `${ADMIN_ENDPOINTS.modelItems}/${id}`, method: 'PUT', body: input });
}

export function removeModelItemApi(id: string): Promise<void> {
  return request({ url: `${ADMIN_ENDPOINTS.modelItems}/${id}`, method: 'DELETE' });
}

export function fetchQuestionConfigPage(
  query: Record<string, unknown>,
  config: RequestConfig = {}
): Promise<PageResult<QuestionConfig>> {
  return request({ url: ADMIN_ENDPOINTS.questions, params: query, signal: config.signal });
}

export function createQuestionConfigApi(input: Partial<QuestionConfig>): Promise<QuestionConfig> {
  return request({ url: ADMIN_ENDPOINTS.questions, method: 'POST', body: input });
}

export function updateQuestionConfigApi(
  id: string,
  input: Partial<QuestionConfig>
): Promise<QuestionConfig> {
  return request({ url: `${ADMIN_ENDPOINTS.questions}/${id}`, method: 'PUT', body: input });
}

export function removeQuestionConfigApi(id: string): Promise<void> {
  return request({ url: `${ADMIN_ENDPOINTS.questions}/${id}`, method: 'DELETE' });
}

export function fetchSurveySettings(config: RequestConfig = {}): Promise<SurveySettings> {
  return request({ url: ADMIN_ENDPOINTS.surveySettings, signal: config.signal });
}

export function updateSurveySettingsApi(input: Partial<SurveySettings>): Promise<SurveySettings> {
  return request({ url: ADMIN_ENDPOINTS.surveySettings, method: 'PUT', body: input });
}

export function fetchSurveyGroups(
  surveyId: string | undefined,
  config: RequestConfig = {}
): Promise<SurveyGroup[]> {
  return request({ url: ADMIN_ENDPOINTS.surveyGroups, params: { surveyId }, signal: config.signal });
}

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
export function createSurveyApi(
  input: { name: string; start?: string; end?: string; groups?: unknown }
): Promise<SurveyRecord> {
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

export type {
  DashboardBootstrap,
  DashboardFilters,
  DashboardOverview,
  LibraryModelRow,
  ModelItem,
  ModelVendor,
  PageResult,
  QuestionConfig,
  ResponseQuery,
  ResponseRecord,
  SelectOption,
  SurveyGroup,
  SurveySettings,
  SurveyRecord
};
