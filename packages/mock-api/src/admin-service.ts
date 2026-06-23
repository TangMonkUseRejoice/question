import {
  cacheSeries,
  cacheSummary,
  channelOptions,
  dashboardMetrics,
  heatRows,
  industries,
  modelItems,
  modelSeriesOptions,
  quotaRows,
  responseRecords,
  suppliers,
  surveys,
  teamSizes,
} from './data';
import type { ResponseQuery } from './types';

/**
 * 获取调研问卷列表。
 */
export const listSurveys = () => surveys;

/**
 * 获取调研看板统计数据。
 */
export const getDashboardOverview = (_surveyId?: string) => ({
  metrics: dashboardMetrics,
  tabs: {
    heatRows,
    quotaRows,
    cacheSummary,
    cacheSeries,
    industries,
    teamSizes,
    suppliers,
  },
  responseRecords,
});

/**
 * 获取问卷模型项配置。
 */
export const listModelItems = () => modelItems;

/**
 * 获取看板筛选项。
 */
export const getDashboardFilters = () => ({
  modelSeriesOptions,
  channelOptions,
});

/**
 * 分页查询提交明细。
 */
export const listResponseRecords = (query: ResponseQuery = {}) => {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 5;
  const keyword = query.keyword?.trim() ?? '';
  const filtered = responseRecords.filter(record => {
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
    pageSize,
  };
};

/**
 * 获取提交详情。
 */
export const getResponseRecord = (id: string) => responseRecords.find(record => record.id === id);
