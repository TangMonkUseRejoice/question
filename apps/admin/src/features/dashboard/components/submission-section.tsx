import type { PageResult, ResponseRecord, SelectOption } from '../../../services/admin-api';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@questionnaire/ui';
import { Download, RefreshCw } from 'lucide-react';

type SubmissionSectionProps = {
  responsePage: PageResult<ResponseRecord>;
  pageCount: number;
  loading: boolean;
  refreshing: boolean;
  keyword: string;
  modelSeries: string;
  channel: string;
  modelSeriesOptions: SelectOption[];
  channelOptions: SelectOption[];
  onKeywordChange: (value: string) => void;
  onModelSeriesChange: (value: string) => void;
  onChannelChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
  onRefresh: () => void;
  onExport: () => void;
  onPageChange: (page: number) => void;
  onView: (id: string) => void;
};

/**
 * 原型中的提交明细区域，包含工具栏、筛选、表格和分页。
 */
export function SubmissionSection({
  responsePage,
  pageCount,
  loading,
  refreshing,
  keyword,
  modelSeries,
  channel,
  modelSeriesOptions,
  channelOptions,
  onKeywordChange,
  onModelSeriesChange,
  onChannelChange,
  onSearch,
  onReset,
  onRefresh,
  onExport,
  onPageChange,
  onView
}: SubmissionSectionProps) {
  const start = responsePage.total === 0 ? 0 : (responsePage.page - 1) * responsePage.pageSize + 1;
  const end = Math.min(responsePage.page * responsePage.pageSize, responsePage.total);

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold">提交明细</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          共 {responsePage.total} 条提交 · 可筛选、查看单条作答、导出
        </p>
      </div>
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" disabled={loading || refreshing} onClick={onRefresh}>
                <RefreshCw className="mr-2 size-4" />
                {refreshing ? '刷新中' : '刷新'}
              </Button>
              <Button disabled={loading || responsePage.total === 0} onClick={onExport}>
                <Download className="mr-2 size-4" />
                导出 Excel
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                className="w-64"
                placeholder="搜索手机号/邮箱/企业"
                value={keyword}
                onChange={event => onKeywordChange(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') onSearch();
                }}
              />
              <Select value={modelSeries} onValueChange={onModelSeriesChange}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {modelSeriesOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={channel} onValueChange={onChannelChange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {channelOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={onSearch}>查询</Button>
              <Button variant="outline" onClick={onReset}>重置</Button>
            </div>
          </div>
          {loading || refreshing ? (
            <div className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
              {loading ? '正在加载提交明细...' : '正在刷新提交明细...'}
            </div>
          ) : null}
          <SubmissionTable records={responsePage.records} onView={onView} />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>显示第 {start} - {end} 条，共 {responsePage.total} 条</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                disabled={responsePage.page <= 1}
                className="size-8 px-0"
                onClick={() => onPageChange(responsePage.page - 1)}
              >
                ‹
              </Button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map(item => (
                <Button
                  key={item}
                  variant={item === responsePage.page ? 'default' : 'outline'}
                  className="size-8 px-0"
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </Button>
              ))}
              <Button
                variant="outline"
                disabled={responsePage.page >= pageCount}
                className="size-8 px-0"
                onClick={() => onPageChange(responsePage.page + 1)}
              >
                ›
              </Button>
              <span>每页 {responsePage.pageSize} 条</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function SubmissionTable({
  records,
  onView
}: {
  records: ResponseRecord[];
  onView: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="sticky left-0 z-20 w-10 bg-background shadow-[1px_0_0_0_hsl(var(--border))]">
              <input type="checkbox" className="accent-primary" aria-label="全选提交明细" />
            </TableHead>
            <TableHead className="min-w-40 whitespace-nowrap">提交时间</TableHead>
            <TableHead className="min-w-52 whitespace-nowrap">客户</TableHead>
            <TableHead className="min-w-28 whitespace-nowrap">身份</TableHead>
            <TableHead className="min-w-32 whitespace-nowrap">行业</TableHead>
            <TableHead className="min-w-80 whitespace-nowrap">重点需求模型</TableHead>
            <TableHead className="min-w-24 whitespace-nowrap">缓存</TableHead>
            <TableHead className="min-w-28 whitespace-nowrap">来源渠道</TableHead>
            <TableHead className="min-w-28 whitespace-nowrap">愿意演示</TableHead>
            <TableHead className="sticky right-0 z-20 min-w-20 whitespace-nowrap bg-background shadow-[-1px_0_0_0_hsl(var(--border))]">
              操作
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.length ? records.map(record => (
            <TableRow key={record.id}>
              <TableCell className="sticky left-0 z-10 bg-background shadow-[1px_0_0_0_hsl(var(--border))]">
                <input type="checkbox" className="accent-primary" aria-label={`选择 ${record.contact}`} />
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{record.submittedAt}</TableCell>
              <TableCell className="min-w-52">
                <div className="font-medium">{record.contact}</div>
                <div className="text-xs text-muted-foreground">{record.company}</div>
              </TableCell>
              <TableCell className="min-w-28 whitespace-nowrap">
                <IdentityBadge identity={record.identity} />
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{record.industry}</TableCell>
              <TableCell><TagList values={record.models} /></TableCell>
              <TableCell className="min-w-24 whitespace-nowrap"><CacheBadge cache={record.cache} /></TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{record.channel}</TableCell>
              <TableCell className="min-w-28 whitespace-nowrap"><DemoBadge value={record.willingDemo} /></TableCell>
              <TableCell className="sticky right-0 z-10 min-w-20 whitespace-nowrap bg-background shadow-[-1px_0_0_0_hsl(var(--border))]">
                <Button variant="ghost" className="h-8 px-2 text-primary" onClick={() => onView(record.id)}>
                  查看
                </Button>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={10} className="py-8 text-center text-muted-foreground">
                没有匹配的提交
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function IdentityBadge({ identity }: { identity: string }) {
  const isExisting = identity.includes('存量');

  return (
    <Badge className={`${isExisting ? 'bg-violet-100 text-violet-700' : 'bg-cyan-100 text-cyan-700'} whitespace-nowrap`}>
      {isExisting ? '存量客户' : '潜在客户'}
    </Badge>
  );
}

function CacheBadge({ cache }: { cache: string }) {
  if (cache === '需要') return <Badge className="bg-green-100 text-green-700">需要</Badge>;
  if (cache === '不确定') return <Badge className="bg-amber-100 text-amber-700">不确定</Badge>;

  return <span className="text-muted-foreground">不需要</span>;
}

function DemoBadge({ value }: { value: string }) {
  if (value === '是') return <Badge className="bg-green-100 text-green-700">是</Badge>;

  return <Badge className="bg-muted text-muted-foreground">否</Badge>;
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
