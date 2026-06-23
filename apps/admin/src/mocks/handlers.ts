import {
  getDashboardFilters,
  getDashboardOverview,
  getResponseRecord,
  listModelItems,
  listResponseRecords,
  listSurveys
} from '@questionnaire/mock-api';
import { delay, http, HttpResponse } from 'msw';
import type { ResponseQuery } from '@questionnaire/mock-api';
import { ADMIN_ENDPOINTS } from '../services/admin-api';
import { API_BASE_URL } from '../services/request';

const MOCK_LATENCY_MS = 180;

/**
 * 后台本地 mock 接口。
 * 这里模拟真实 HTTP 响应，页面层只能通过 fetch 访问这些接口。
 */
export const handlers = [
  http.get(apiPath(ADMIN_ENDPOINTS.dashboardBootstrap), async () => {
    await delay(MOCK_LATENCY_MS);

    return ok({
      surveys: listSurveys(),
      filters: getDashboardFilters()
    });
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.dashboardOverview), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);

    return ok(getDashboardOverview(url.searchParams.get('surveyId') ?? undefined));
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.responseRecords), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);

    return ok(listResponseRecords(toResponseQuery(url.searchParams)));
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.responseRecordDetail), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);

    return ok(getResponseRecord(url.searchParams.get('id') ?? ''));
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.surveys), async () => {
    await delay(MOCK_LATENCY_MS);

    return ok(listSurveys());
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.modelItems), async () => {
    await delay(MOCK_LATENCY_MS);

    return ok(listModelItems());
  })
];

function apiPath(path: string): string {
  return `${API_BASE_URL}${path}`;
}

function ok<T>(data: T) {
  return HttpResponse.json({
    code: 0,
    message: 'ok',
    data
  });
}

function toResponseQuery(searchParams: URLSearchParams): ResponseQuery {
  return {
    surveyId: searchParams.get('surveyId') ?? undefined,
    keyword: searchParams.get('keyword') ?? undefined,
    modelSeries: searchParams.get('modelSeries') ?? undefined,
    channel: searchParams.get('channel') ?? undefined,
    page: toNumber(searchParams.get('page')),
    pageSize: toNumber(searchParams.get('pageSize'))
  };
}

function toNumber(value: string | null): number | undefined {
  if (!value) return undefined;

  const numberValue = Number(value);

  return Number.isFinite(numberValue) ? numberValue : undefined;
}
