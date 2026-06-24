import type {
  DashboardOverview,
  LibraryModelRow,
  ModelItem,
  ModelVendor,
  PageResult,
  ResponseQuery,
  ResponseRecord,
  SelectOption,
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
  modelVendors: '/model-vendors',
  models: '/models',
  surveyCreate: '/surveys'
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
export function fetchSurveys(config: RequestConfig = {}): Promise<SurveyRecord[]> {
  return request({
    url: ADMIN_ENDPOINTS.surveys,
    signal: config.signal
  });
}

/**
 * 获取问卷配置模型项。
 */
export function fetchModelItems(config: RequestConfig = {}): Promise<ModelItem[]> {
  return request({
    url: ADMIN_ENDPOINTS.modelItems,
    signal: config.signal
  });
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

export type {
  DashboardBootstrap,
  DashboardFilters,
  DashboardOverview,
  LibraryModelRow,
  ModelItem,
  ModelVendor,
  PageResult,
  ResponseQuery,
  ResponseRecord,
  SelectOption,
  SurveyRecord
};
