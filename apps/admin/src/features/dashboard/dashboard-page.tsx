import {
  getDashboardFilters,
  getDashboardOverview,
  getResponseRecord,
  listResponseRecords,
  listSurveys,
  type ResponseRecord,
} from '@questionnaire/mock-api';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@questionnaire/ui';
import { Download, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { exportCsv } from '../../lib/export-csv';

const PAGE_SIZE = 5;

const surveys = listSurveys();
const dashboardFilters = getDashboardFilters();
const chartColors = ['#1677ff', '#36cfc9', '#7c3aed', '#22c55e', '#f59e0b', '#ef4444', '#64748b'];

/**
 * 数据看板页。
 */
export function DashboardPage() {
  const [selectedSurveyId, setSelectedSurveyId] = useState(surveys[0].id);
  const [keyword, setKeyword] = useState('');
  const [modelSeries, setModelSeries] = useState('all');
  const [channel, setChannel] = useState('all');
  const [page, setPage] = useState(1);
  const [refreshText, setRefreshText] = useState('尚未刷新');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const selectedSurvey = surveys.find(survey => survey.id === selectedSurveyId) ?? surveys[0];
  const dashboardOverview = useMemo(() => getDashboardOverview(selectedSurveyId), [selectedSurveyId]);
  const responsePage = useMemo(() => {
    return listResponseRecords({
      surveyId: selectedSurveyId,
      keyword,
      modelSeries,
      channel,
      page,
      pageSize: PAGE_SIZE,
    });
  }, [channel, keyword, modelSeries, page, selectedSurveyId]);
  const activeRecord = activeRecordId ? getResponseRecord(activeRecordId) : undefined;
  const pageCount = Math.max(1, Math.ceil(responsePage.total / responsePage.pageSize));

  const refreshDashboard = () => {
    setRefreshText(`已刷新 ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}`);
  };

  const exportResponses = () => {
    const rows = [
      ['提交时间', '客户', '身份', '行业', '重点需求模型', '缓存', '来源渠道', '愿意演示'],
      ...dashboardOverview.responseRecords.map(record => [
        record.submittedAt,
        record.customer,
        record.identity,
        record.industry,
        record.models.join(' / '),
        record.cache,
        record.channel,
        record.willingDemo,
      ]),
    ];

    exportCsv('调研提交明细.csv', rows);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-1 text-sm text-primary">问卷列表 / {selectedSurvey.name}</div>
          <h1 className="text-2xl font-semibold tracking-normal">调研数据看板</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            当前问卷：{selectedSurvey.name} · {selectedSurvey.status === 'running' ? '进行中' : '非进行中'}
            <span className="ml-3">{refreshText}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={selectedSurveyId}
            onValueChange={(value) => {
              setSelectedSurveyId(value);
              setPage(1);
              setRefreshText('切换问卷后数据已从 mock API 重新读取');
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
          <Button variant="outline" onClick={refreshDashboard}>
            <RefreshCw className="mr-2 size-4" />
            刷新
          </Button>
          <Button onClick={exportResponses}>
            <Download className="mr-2 size-4" />
            导出 Excel
          </Button>
        </div>
      </div>

      <section className="grid gap-4 xl:grid-cols-4">
        {dashboardOverview.metrics.map(metric => (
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
        ))}
      </section>

      <Card>
        <CardContent className="p-5">
          <DashboardTabs dashboardOverview={dashboardOverview} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <CardTitle>提交明细</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              共 {responsePage.total} 条，当前第 {responsePage.page} / {pageCount} 页。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Input
              className="w-64"
              placeholder="搜索手机号/邮箱/企业"
              value={keyword}
              onChange={event => {
                setKeyword(event.target.value);
                setPage(1);
              }}
            />
            <Select value={modelSeries} onValueChange={value => {
              setModelSeries(value);
              setPage(1);
            }}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dashboardFilters.modelSeriesOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={channel} onValueChange={value => {
              setChannel(value);
              setPage(1);
            }}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dashboardFilters.channelOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => setPage(1)}>查询</Button>
            <Button
              variant="outline"
              onClick={() => {
                setKeyword('');
                setModelSeries('all');
                setChannel('all');
                setPage(1);
              }}
            >
              重置
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResponseTable records={responsePage.records} onView={setActiveRecordId} />
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage(current => current - 1)}>
              上一页
            </Button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(item => (
              <Button
                key={item}
                variant={item === page ? 'default' : 'outline'}
                className="size-9 px-0"
                onClick={() => setPage(item)}
              >
                {item}
              </Button>
            ))}
            <Button
              variant="outline"
              disabled={page >= pageCount}
              onClick={() => setPage(current => current + 1)}
            >
              下一页
            </Button>
          </div>
        </CardContent>
      </Card>

      <ResponseDetailSheet
        record={activeRecord}
        open={Boolean(activeRecord)}
        onOpenChange={open => {
          if (!open) setActiveRecordId(null);
        }}
      />
    </div>
  );
}

function DashboardTabs({ dashboardOverview }: { dashboardOverview: ReturnType<typeof getDashboardOverview> }) {
  const [activeTab, setActiveTab] = useState('heat');

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="heat">需求热度排行</TabsTrigger>
        <TabsTrigger value="quota">配额总量测算</TabsTrigger>
        <TabsTrigger value="cache">缓存需求</TabsTrigger>
        <TabsTrigger value="profile">客户画像</TabsTrigger>
      </TabsList>
      <TabsContent value="heat">
        {activeTab === 'heat' ? (
          <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_420px]">
            <BarPanel title="各模型系列需求热度（按需要客户数）" rows={dashboardOverview.tabs.heatRows} />
            <DonutPanel title="各系列需求客户数占比" rows={dashboardOverview.tabs.heatRows} valueSuffix="客户" />
          </div>
        ) : null}
      </TabsContent>
      <TabsContent value="quota">
        {activeTab === 'quota' ? (
          <Table>
            <TableHeader>
              <TableRow>
                {['模型系列', '需求客户数', '预估日 Token 总量', '预估 TPM 总量', '预估 RPM 总量', '需缓存占比'].map(
                  title => <TableHead key={title}>{title}</TableHead>,
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboardOverview.tabs.quotaRows.map(row => (
                <TableRow key={row.modelSeries}>
                  <TableCell className="font-medium">{row.modelSeries}</TableCell>
                  <TableCell>{row.customerCount}</TableCell>
                  <TableCell>{row.dailyToken}</TableCell>
                  <TableCell>{row.tpm}</TableCell>
                  <TableCell>{row.rpm}</TableCell>
                  <TableCell>{row.cacheRatio}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
      </TabsContent>
      <TabsContent value="cache">
        {activeTab === 'cache' ? (
          <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
            <DonutPanel title="是否需要缓存能力（汇总）" rows={dashboardOverview.tabs.cacheSummary} valueSuffix="%" centered />
            <VerticalBarPanel title="各系列「需要缓存能力」比例" rows={dashboardOverview.tabs.cacheSeries} valueSuffix="%" />
          </div>
        ) : null}
      </TabsContent>
      <TabsContent value="profile">
        {activeTab === 'profile' ? (
          <div className="grid grid-cols-3 gap-6">
            <DonutPanel title="行业分布" rows={dashboardOverview.tabs.industries} valueSuffix="%" />
            <VerticalBarPanel title="团队规模" rows={dashboardOverview.tabs.teamSizes} color="#8b5cf6" />
            <BarPanel
              title="当前在用供应商"
              rows={dashboardOverview.tabs.suppliers}
              color="#22c55e"
            />
          </div>
        ) : null}
      </TabsContent>
    </Tabs>
  );
}

type ChartRow = {
  name: string;
  value: number;
};

function BarPanel({
  title,
  rows,
  color = chartColors[0],
  className,
}: {
  title: string;
  rows: ChartRow[];
  color?: string;
  className?: string;
}) {
  const [activeName, setActiveName] = useState(rows[0]?.name ?? '');
  const chartBox = useChartReady();
  const activeRow = rows.find(row => row.name === activeName) ?? rows[0];

  return (
    <div className={className}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <div ref={chartBox.ref} className="h-72 min-w-0">
        {chartBox.ready ? (
            <BarChart
              width={chartBox.width}
              height={chartBox.height}
              data={rows}
              layout="vertical"
              margin={{ top: 4, right: 32, left: 0, bottom: 4 }}
              onMouseLeave={() => setActiveName(activeRow?.name ?? '')}
            >
              <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={76}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }} />
              <Bar
                dataKey="value"
                radius={[0, 4, 4, 0]}
                barSize={18}
                label={{ position: 'right', fill: '#334155', fontSize: 12 }}
                onMouseEnter={row => setActiveName(row.name ?? '')}
                onClick={row => setActiveName(row.name ?? '')}
              >
                {rows.map(row => (
                  <Cell key={row.name} fill={color} fillOpacity={activeRow?.name === row.name ? 1 : 0.62} />
                ))}
              </Bar>
            </BarChart>
        ) : null}
      </div>
    </div>
  );
}

function VerticalBarPanel({
  title,
  rows,
  color = chartColors[1],
  valueSuffix = '',
}: {
  title: string;
  rows: ChartRow[];
  color?: string;
  valueSuffix?: string;
}) {
  const [activeName, setActiveName] = useState(rows[0]?.name ?? '');
  const chartBox = useChartReady();
  const activeRow = rows.find(row => row.name === activeName) ?? rows[0];

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <div ref={chartBox.ref} className="h-72 min-w-0">
        {chartBox.ready ? (
            <BarChart width={chartBox.width} height={chartBox.height} data={rows} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                axisLine={false}
                interval={0}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip content={<ChartTooltip valueSuffix={valueSuffix} />} cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }} />
              <Bar
                dataKey="value"
                radius={[4, 4, 0, 0]}
                barSize={28}
                label={{
                  position: 'top',
                  fill: '#334155',
                  fontSize: 12,
                  formatter: value => `${value ?? ''}${valueSuffix}`,
                }}
                onMouseEnter={row => setActiveName(row.name ?? '')}
                onClick={row => setActiveName(row.name ?? '')}
              >
                {rows.map(row => (
                  <Cell key={row.name} fill={color} fillOpacity={activeRow?.name === row.name ? 1 : 0.62} />
                ))}
              </Bar>
            </BarChart>
        ) : null}
      </div>
    </div>
  );
}

function DonutPanel({
  title,
  rows,
  valueSuffix = '',
  centered = false,
}: {
  title: string;
  rows: ChartRow[];
  valueSuffix?: string;
  centered?: boolean;
}) {
  const [activeName, setActiveName] = useState(rows[0]?.name ?? '');
  const chartBox = useChartReady();
  const activeRow = rows.find(row => row.name === activeName) ?? rows[0];
  const total = Math.max(rows.reduce((sum, row) => sum + row.value, 0), 1);

  return (
    <div>
      <h3 className="mb-5 text-sm font-semibold">{title}</h3>
      <div ref={chartBox.ref} className={`relative h-72 min-w-0 ${centered ? 'pt-4' : ''}`}>
        {chartBox.ready ? (
          <>
            <PieChart width={chartBox.width} height={chartBox.height}>
                <Pie
                  data={rows}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="54%"
                  outerRadius="78%"
                  paddingAngle={1}
                  onMouseEnter={row => setActiveName(row.name ?? '')}
                  onClick={row => setActiveName(row.name ?? '')}
                >
                  {rows.map((row, index) => (
                    <Cell
                      key={row.name}
                      fill={chartColors[index % chartColors.length]}
                      fillOpacity={activeRow?.name === row.name ? 1 : 0.68}
                      stroke="#fff"
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip total={total} valueSuffix={valueSuffix} />} />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  iconType="circle"
                  formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                  onMouseEnter={(legend) => setActiveName(String(legend.value))}
                  onClick={(legend) => setActiveName(String(legend.value))}
                />
              </PieChart>
            <div className="pointer-events-none absolute left-[34%] top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
              <span className="max-w-24 text-xs leading-tight text-muted-foreground">{activeRow?.name}</span>
              <span className="text-lg font-semibold">
                {activeRow?.value}{valueSuffix}
              </span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

function useChartReady() {
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const checkSize = () => {
      const rect = element.getBoundingClientRect();
      const nextSize = {
        width: Math.floor(rect.width),
        height: Math.floor(rect.height),
      };

      setSize(nextSize);
      setReady(nextSize.width > 0 && nextSize.height > 0);
    };

    checkSize();

    const observer = new ResizeObserver(checkSize);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, ready, ...size };
}

function ChartTooltip({
  active,
  payload,
  label,
  total,
  valueSuffix = '',
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: ChartRow }>;
  label?: string;
  total?: number;
  valueSuffix?: string;
}) {
  if (!active || !payload?.length) return null;

  const item = payload[0];
  const name = item.payload?.name ?? label ?? item.name;
  const value = Number(item.value ?? 0);
  const ratio = total ? ` · ${Math.round((value / total) * 100)}%` : '';

  return (
    <div className="rounded-md border bg-white px-3 py-2 text-sm shadow-lg">
      <div className="font-medium text-foreground">{name}</div>
      <div className="mt-1 text-muted-foreground">
        数值：<span className="font-medium text-foreground">{value}{valueSuffix}</span>{ratio}
      </div>
    </div>
  );
}

function ResponseTable({
  records,
  onView,
}: {
  records: ResponseRecord[];
  onView: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {['提交时间', '客户', '身份', '行业', '重点需求模型', '缓存', '来源渠道', '愿意演示', '操作'].map(
            title => <TableHead key={title}>{title}</TableHead>,
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map(record => (
          <TableRow key={record.id}>
            <TableCell>{record.submittedAt}</TableCell>
            <TableCell>{record.customer}</TableCell>
            <TableCell>{record.identity}</TableCell>
            <TableCell>{record.industry}</TableCell>
            <TableCell><TagList values={record.models} /></TableCell>
            <TableCell>{record.cache}</TableCell>
            <TableCell>{record.channel}</TableCell>
            <TableCell>{record.willingDemo}</TableCell>
            <TableCell>
              <Button variant="ghost" className="h-8 px-2" onClick={() => onView(record.id)}>
                查看
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ResponseDetailSheet({
  record,
  open,
  onOpenChange,
}: {
  record?: ResponseRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>提交详情</SheetTitle>
          <SheetDescription>{record?.submittedAt}</SheetDescription>
        </SheetHeader>
        {record ? (
          <div className="space-y-5 overflow-y-auto p-5">
            <section className="rounded-lg border p-4">
              <div className="text-sm font-semibold">{record.customer}</div>
              <div className="mt-2 grid grid-cols-3 gap-3 text-sm">
                <DetailItem label="提交时间" value={record.submittedAt} />
                <DetailItem label="来源渠道" value={record.channel} />
                <DetailItem label="愿意演示" value={record.willingDemo} />
              </div>
            </section>

            <section className="rounded-lg border p-4">
              <div className="mb-4 text-sm font-semibold">客户画像</div>
              <div className="grid grid-cols-2 gap-4">
                <DetailItem label="客户身份" value={record.identity} />
                <DetailItem label="行业" value={record.industry} />
                <DetailItem label="团队规模" value={record.teamSize} />
                <DetailItem label="当前在用供应商" value={record.currentSuppliers.join(' / ')} />
              </div>
            </section>

            <section className="rounded-lg border p-4">
              <div className="mb-4 text-sm font-semibold">模型需求</div>
              <DetailItem label="重点需求模型" value={record.models.join(' / ')} />
              <div className="mt-4 grid grid-cols-2 gap-4">
                <DetailItem label="模型系列" value={record.modelSeries.join(' / ')} />
                <DetailItem label="缓存能力" value={record.cache} />
              </div>
            </section>

            <section className="rounded-lg border p-4">
              <div className="mb-4 text-sm font-semibold">场景与备注</div>
              <div className="space-y-4">
                <DetailItem label="应用场景" value={record.scenario} />
                <DetailItem label="配额备注" value={record.quotaRemark} />
              </div>
            </section>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-medium leading-6">{value}</div>
    </div>
  );
}

function TagList({ values }: { values: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map(value => (
        <Badge key={value} className="bg-muted text-muted-foreground">{value}</Badge>
      ))}
    </div>
  );
}
