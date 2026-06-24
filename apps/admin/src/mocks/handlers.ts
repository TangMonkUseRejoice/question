import {
  createLibraryModel,
  createModelItem,
  createQuestionConfig,
  createSurvey,
  createVendor,
  duplicateSurvey,
  getDashboardFilters,
  getDashboardOverview,
  getResponseRecord,
  getSurveySettings,
  listSurveyGroups,
  listLibraryModels,
  listResponseRecords,
  listSurveys,
  listVendors,
  publishSurvey,
  queryModelItems,
  queryQuestionConfigs,
  querySurveys,
  removeLibraryModel,
  removeModelItem,
  removeQuestionConfig,
  removeSurvey,
  removeVendor,
  updateLibraryModel,
  updateModelItem,
  updateQuestionConfig,
  updateSurveySettings,
  updateSurvey,
  updateVendor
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

  http.get(apiPath(ADMIN_ENDPOINTS.modelItems), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);

    return ok(queryModelItems({
      surveyId: url.searchParams.get('surveyId') ?? undefined,
      keyword: url.searchParams.get('keyword') ?? undefined,
      enabled: url.searchParams.get('enabled') ?? undefined,
      page: toNumber(url.searchParams.get('page')),
      pageSize: toNumber(url.searchParams.get('pageSize'))
    }));
  }),
  http.post(apiPath(ADMIN_ENDPOINTS.modelItems), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);

    return ok(createModelItem(await readBody(request)));
  }),
  http.put(apiPath(`${ADMIN_ENDPOINTS.modelItems}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);

    return ok(updateModelItem(idFromUrl(request, 'model-items'), await readBody(request)));
  }),
  http.delete(apiPath(`${ADMIN_ENDPOINTS.modelItems}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    removeModelItem(idFromUrl(request, 'model-items'));

    return ok(null);
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.questions), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);

    return ok(queryQuestionConfigs({
      surveyId: url.searchParams.get('surveyId') ?? undefined,
      keyword: url.searchParams.get('keyword') ?? undefined,
      groupId: url.searchParams.get('groupId') ?? undefined,
      enabled: url.searchParams.get('enabled') ?? undefined,
      page: toNumber(url.searchParams.get('page')),
      pageSize: toNumber(url.searchParams.get('pageSize'))
    }));
  }),
  http.post(apiPath(ADMIN_ENDPOINTS.questions), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);

    return ok(createQuestionConfig(await readBody(request)));
  }),
  http.put(apiPath(`${ADMIN_ENDPOINTS.questions}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);

    return ok(updateQuestionConfig(idFromUrl(request, 'questions'), await readBody(request)));
  }),
  http.delete(apiPath(`${ADMIN_ENDPOINTS.questions}/:id`), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    removeQuestionConfig(idFromUrl(request, 'questions'));

    return ok(null);
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.surveySettings), async () => {
    await delay(MOCK_LATENCY_MS);

    return ok(getSurveySettings());
  }),
  http.put(apiPath(ADMIN_ENDPOINTS.surveySettings), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);

    return ok(updateSurveySettings(await readBody(request)));
  }),

  http.get(apiPath(ADMIN_ENDPOINTS.surveyGroups), async ({ request }) => {
    await delay(MOCK_LATENCY_MS);
    const url = new URL(request.url);

    return ok(listSurveyGroups(url.searchParams.get('surveyId') ?? undefined));
  }),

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

  // 问卷写操作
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
