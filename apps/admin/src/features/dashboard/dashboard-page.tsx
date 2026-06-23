import { Card, CardContent, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@questionnaire/ui';
import { useState } from 'react';
import { DashboardTabs } from './components/dashboard-tabs';
import { SubmissionDetailSheet } from './components/submission-detail-sheet';
import { SubmissionSection } from './components/submission-section';
import { PAGE_SIZE } from './constants';
import { useAdminQuery } from '../../hooks/use-admin-query';
import { exportCsv } from '../../lib/export-csv';
import {
  fetchDashboardOverview,
  fetchResponseRecordDetail,
  fetchResponseRecords,
  getDashboardBootstrap
} from '../../services/admin-api';
import type {
  DashboardBootstrap,
  DashboardOverview,
  PageResult,
  ResponseRecord
} from '../../services/admin-api';

const EMPTY_BOOTSTRAP: DashboardBootstrap = {
  surveys: [],
  filters: {
    modelSeriesOptions: [],
    channelOptions: []
  }
};

const EMPTY_DASHBOARD_OVERVIEW: DashboardOverview = {
  metrics: [],
  tabs: {
    heatRows: [],
    quotaRows: [],
    cacheSummary: [],
    cacheSeries: [],
    industries: [],
    teamSizes: [],
    suppliers: []
  },
  responseRecords: []
};

const EMPTY_RESPONSE_PAGE: PageResult<ResponseRecord> = {
  records: [],
  total: 0,
  page: 1,
  pageSize: PAGE_SIZE
};

const EMPTY_RESPONSE_RECORD = undefined as ResponseRecord | undefined;

/**
 * 数据看板页。
 */
export function DashboardPage() {
  const [selectedSurveyId, setSelectedSurveyId] = useState('');
  const [keyword, setKeyword] = useState('');
  const [modelSeries, setModelSeries] = useState('all');
  const [channel, setChannel] = useState('all');
  const [page, setPage] = useState(1);
  const [refreshText, setRefreshText] = useState('尚未刷新');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const bootstrapQuery = useAdminQuery({
    queryKey: ['dashboard-bootstrap'],
    queryFn: signal => getDashboardBootstrap({ signal }),
    initialData: EMPTY_BOOTSTRAP
  });
  const surveys = bootstrapQuery.data.surveys;
  const dashboardFilters = bootstrapQuery.data.filters;
  const effectiveSurveyId = selectedSurveyId || surveys[0]?.id || '';
  const selectedSurvey = surveys.find(survey => survey.id === effectiveSurveyId) ?? surveys[0];
  const overviewQuery = useAdminQuery({
    queryKey: ['dashboard-overview', effectiveSurveyId],
    queryFn: signal => fetchDashboardOverview(effectiveSurveyId, { signal }),
    initialData: EMPTY_DASHBOARD_OVERVIEW,
    enabled: Boolean(effectiveSurveyId)
  });
  const responseQuery = useAdminQuery({
    queryKey: ['response-records', effectiveSurveyId, keyword, modelSeries, channel, page],
    queryFn: signal => fetchResponseRecords({
      surveyId: effectiveSurveyId,
      keyword,
      modelSeries,
      channel,
      page,
      pageSize: PAGE_SIZE
    }, { signal }),
    initialData: EMPTY_RESPONSE_PAGE,
    enabled: Boolean(effectiveSurveyId)
  });
  const detailQuery = useAdminQuery({
    queryKey: ['response-record-detail', activeRecordId],
    queryFn: signal => fetchResponseRecordDetail(activeRecordId ?? '', { signal }),
    initialData: EMPTY_RESPONSE_RECORD,
    enabled: Boolean(activeRecordId),
    keepPreviousData: false
  });
  const dashboardOverview = overviewQuery.data;
  const responsePage = responseQuery.data;
  const activeRecord = detailQuery.data;
  const pageCount = Math.max(1, Math.ceil(responsePage.total / responsePage.pageSize));
  const pageError = bootstrapQuery.error ?? overviewQuery.error ?? responseQuery.error;
  const pageLoading = bootstrapQuery.loading || overviewQuery.loading || responseQuery.loading;

  const refreshDashboard = () => {
    bootstrapQuery.refetch();
    overviewQuery.refetch();
    responseQuery.refetch();
    setRefreshText(`已刷新 ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}`);
  };

  const exportResponses = () => {
    const rows = [
      ['提交时间', '客户', '身份', '行业', '重点需求模型', '缓存', '来源渠道', '愿意演示'],
      ...dashboardOverview.responseRecords.map(record => [
        record.submittedAt,
        `${record.contact} ${record.company}`,
        record.identity,
        record.industry,
        record.models.join(' / '),
        record.cache,
        record.channel,
        record.willingDemo
      ])
    ];

    exportCsv('调研提交明细.csv', rows);
  };

  const resetFilters = () => {
    setKeyword('');
    setModelSeries('all');
    setChannel('all');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {pageError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {pageError.message}
        </div>
      ) : null}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-1 text-sm text-primary">问卷列表 / {selectedSurvey?.name ?? '加载中'}</div>
          <h1 className="text-2xl font-semibold tracking-normal">调研数据看板</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            当前问卷：{selectedSurvey?.name ?? '加载中'} · {selectedSurvey?.status === 'running' ? '进行中' : '非进行中'}
            <span className="ml-3">{refreshText}</span>
          </p>
        </div>
        <Select
          value={effectiveSurveyId}
          onValueChange={value => {
            setSelectedSurveyId(value);
            setPage(1);
            setRefreshText('切换问卷后数据已从接口 mock 重新读取');
          }}
        >
          <SelectTrigger className="w-80">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {surveys.map(survey => (
              <SelectItem key={survey.id} value={survey.id}>
                {survey.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <section className="grid gap-4 xl:grid-cols-4">
        {dashboardOverview.metrics.length ? dashboardOverview.metrics.map(metric => (
          <Card key={metric.label}>
            <CardContent className="space-y-3 p-5">
              <p className="text-sm text-muted-foreground">{metric.label}</p>
              <div className="text-3xl font-semibold">{metric.value}</div>
              <div className="text-sm text-muted-foreground">
                {metric.subLabel}
                <span className="ml-2 font-medium text-foreground">{metric.subValue}</span>
              </div>
            </CardContent>
          </Card>
        )) : (
          <DashboardMetricSkeleton loading={pageLoading} />
        )}
      </section>

      <Card>
        <CardContent className="p-5">
          <DashboardTabs dashboardOverview={dashboardOverview} />
        </CardContent>
      </Card>

      <SubmissionSection
        responsePage={responsePage}
        pageCount={pageCount}
        loading={responseQuery.loading}
        refreshing={responseQuery.refreshing}
        keyword={keyword}
        modelSeries={modelSeries}
        channel={channel}
        modelSeriesOptions={dashboardFilters.modelSeriesOptions}
        channelOptions={dashboardFilters.channelOptions}
        onKeywordChange={value => {
          setKeyword(value);
          setPage(1);
        }}
        onModelSeriesChange={value => {
          setModelSeries(value);
          setPage(1);
        }}
        onChannelChange={value => {
          setChannel(value);
          setPage(1);
        }}
        onSearch={() => setPage(1)}
        onReset={resetFilters}
        onRefresh={refreshDashboard}
        onExport={exportResponses}
        onPageChange={setPage}
        onView={setActiveRecordId}
      />

      <SubmissionDetailSheet
        record={activeRecord}
        open={Boolean(activeRecordId)}
        onOpenChange={open => {
          if (!open) setActiveRecordId(null);
        }}
        loading={detailQuery.loading}
      />
    </div>
  );
}

function DashboardMetricSkeleton({ loading }: { loading: boolean }) {
  return Array.from({ length: 4 }, (_, index) => (
    <Card key={index}>
      <CardContent className="space-y-3 p-5">
        <p className="text-sm text-muted-foreground">{loading ? '加载中' : '暂无数据'}</p>
        <div className="h-9 rounded-md bg-muted" />
        <div className="h-5 rounded-md bg-muted/70" />
      </CardContent>
    </Card>
  ));
}
