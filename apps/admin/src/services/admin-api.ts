import type {
  DashboardOverview,
  ModelItem,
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
  modelItems: '/surveys/model-items'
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

export type {
  DashboardBootstrap,
  DashboardFilters,
  DashboardOverview,
  ModelItem,
  PageResult,
  ResponseQuery,
  ResponseRecord,
  SelectOption,
  SurveyRecord
};
