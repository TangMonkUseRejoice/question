import {
  channelOptions,
  modelItems,
  modelSeriesOptions,
  responseRecords,
  surveys
} from './data';
import type { CacheRow, DashboardMetric, ProfileRow, QuotaRow, ResponseQuery, ResponseRecord } from './types';

/**
 * 获取调研问卷列表。
 */
export const listSurveys = () => surveys;

/**
 * 获取调研看板统计数据。
 */
export const getDashboardOverview = (surveyId?: string) => {
  const scopedRecords = getScopedResponseRecords(surveyId);

  return {
    metrics: buildDashboardMetrics(surveyId, scopedRecords),
    tabs: {
      heatRows: buildSeriesRows(scopedRecords),
      quotaRows: buildQuotaRows(scopedRecords),
      cacheSummary: buildCacheSummary(scopedRecords),
      cacheSeries: buildCacheSeries(scopedRecords),
      industries: buildProfileRows(scopedRecords, record => record.industry),
      teamSizes: buildProfileRows(scopedRecords, record => record.teamSize),
      suppliers: buildProfileRows(scopedRecords, record => record.currentSuppliers).slice(0, 8)
    },
    responseRecords: scopedRecords
  };
};

/**
 * 获取问卷模型项配置。
 */
export const listModelItems = () => modelItems;

/**
 * 获取看板筛选项。
 */
export const getDashboardFilters = () => ({
  modelSeriesOptions,
  channelOptions
});

/**
 * 分页查询提交明细。
 */
export const listResponseRecords = (query: ResponseQuery = {}) => {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 5;
  const keyword = query.keyword?.trim() ?? '';
  const filtered = getScopedResponseRecords(query.surveyId).filter(record => {
    const matchedKeyword = keyword.length === 0
      || record.contact.includes(keyword)
      || record.company.includes(keyword)
      || record.customer.includes(keyword);
    const matchedSeries = !query.modelSeries
      || query.modelSeries === 'all'
      || record.modelSeries.includes(query.modelSeries);
    const matchedChannel = !query.channel || query.channel === 'all' || record.channel === query.channel;

    return matchedKeyword && matchedSeries && matchedChannel;
  });
  const start = (page - 1) * pageSize;

  return {
    records: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize
  };
};

/**
 * 获取提交详情。
 */
export const getResponseRecord = (id: string) => responseRecords.find(record => record.id === id);

function getScopedResponseRecords(surveyId?: string): ResponseRecord[] {
  if (!surveyId) return responseRecords;

  return responseRecords.filter(record => record.surveyId === surveyId);
}

function buildDashboardMetrics(surveyId: string | undefined, records: ResponseRecord[]): DashboardMetric[] {
  const survey = surveys.find(item => item.id === surveyId);
  const seriesCount = new Set(records.flatMap(record => record.modelSeries)).size;
  const modelCount = new Set(records.flatMap(record => record.models)).size;
  const topSeries = buildSeriesRows(records)[0]?.name ?? '—';
  const cacheNeedCount = records.filter(record => record.cache === '需要').length;
  const uncertainCacheCount = records.filter(record => record.cache === '不确定').length;
  const cacheNeedRatio = toPercent(cacheNeedCount, records.length);
  const uncertainCacheRatio = toPercent(uncertainCacheCount, records.length);

  return [
    { label: '候选模型系列', value: String(seriesCount), subLabel: '候选模型数', subValue: String(modelCount) },
    { label: '需求最高系列', value: topSeries, subLabel: '累计提交', subValue: `${records.length} 条` },
    { label: '需要缓存占比', value: `${cacheNeedRatio}%`, subLabel: '不确定缓存', subValue: `${uncertainCacheRatio}%` },
    { label: '问卷参与数', value: String(survey?.participants ?? records.length), subLabel: '当前明细', subValue: `${records.length} 条` }
  ];
}

function buildSeriesRows(records: ResponseRecord[]): CacheRow[] {
  const seriesMap = new Map<string, number>();

  records.forEach(record => {
    record.modelSeries.forEach(series => {
      const name = series.replace(' 系列', '');
      seriesMap.set(name, (seriesMap.get(name) ?? 0) + 1);
    });
  });

  return Array.from(seriesMap, ([name, value]) => ({ name, value }))
    .sort((left, right) => right.value - left.value);
}

function buildQuotaRows(records: ResponseRecord[]): QuotaRow[] {
  return buildSeriesRows(records).map(row => ({
    modelSeries: `${row.name} 系列`,
    customerCount: row.value,
    dailyToken: `${row.value * 86}.0 亿 mil/天`,
    tpm: `${row.value * 2.4} 亿`,
    rpm: `${row.value * 3600}`,
    cacheRatio: `${toPercent(records.filter(record => record.cache === '需要' && record.modelSeries.some(series => series.includes(row.name))).length, row.value)}%`
  }));
}

function buildCacheSummary(records: ResponseRecord[]): CacheRow[] {
  return ['需要', '不需要', '不确定'].map(name => ({
    name: name === '需要' ? '需要缓存能力' : name,
    value: toPercent(records.filter(record => record.cache === name).length, records.length)
  }));
}

function buildCacheSeries(records: ResponseRecord[]): CacheRow[] {
  return buildSeriesRows(records).map(row => {
    const seriesRecords = records.filter(record => record.modelSeries.some(series => series.includes(row.name)));

    return {
      name: row.name,
      value: toPercent(seriesRecords.filter(record => record.cache === '需要').length, seriesRecords.length)
    };
  });
}

function buildProfileRows(
  records: ResponseRecord[],
  pickValue: (record: ResponseRecord) => string | string[]
): ProfileRow[] {
  const valueMap = new Map<string, number>();

  records.forEach(record => {
    const value = pickValue(record);
    const values = Array.isArray(value) ? value : [value];

    values.forEach(item => {
      valueMap.set(item, (valueMap.get(item) ?? 0) + 1);
    });
  });

  return Array.from(valueMap, ([name, value]) => ({ name, value }))
    .sort((left, right) => right.value - left.value);
}

function toPercent(value: number, total: number): number {
  if (total <= 0) return 0;

  return Math.round((value / total) * 100);
}
