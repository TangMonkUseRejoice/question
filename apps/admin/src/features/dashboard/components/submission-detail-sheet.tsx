import type { ResponseRecord } from '../../../services/admin-api';
import {
  Badge,
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@questionnaire/ui';

type SubmissionDetailSheetProps = {
  record?: ResponseRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
};

/**
 * 提交详情抽屉，按原型展示基础信息、分模型作答、用量对比和综合意向。
 */
export function SubmissionDetailSheet({
  record,
  open,
  onOpenChange,
  loading
}: SubmissionDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="max-w-2xl">
        <SheetHeader>
          <SheetTitle>提交详情</SheetTitle>
        </SheetHeader>
        <SubmissionDetailContent record={record} loading={loading} onClose={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}

function SubmissionDetailContent({
  record,
  loading,
  onClose
}: {
  record?: ResponseRecord;
  loading: boolean;
  onClose: () => void;
}) {
  if (loading) {
    return <div className="p-5 text-sm text-muted-foreground">正在加载提交详情...</div>;
  }

  if (!record) return null;

  return (
    <>
      <div className="flex-1 overflow-y-auto">
        <BasicInfo record={record} />
        <ModelAnswers record={record} />
        <UsageCompare record={record} />
        <IntentSummary record={record} />
      </div>
      <div className="flex justify-end border-t px-5 py-3">
        <Button variant="outline" onClick={onClose}>关闭</Button>
      </div>
    </>
  );
}

function BasicInfo({ record }: { record: ResponseRecord }) {
  return (
    <section className="px-5 py-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="text-lg font-semibold">{record.contact}</div>
        <IdentityBadge identity={record.identity} />
      </div>
      <div className="grid grid-cols-2 gap-y-2 text-sm">
        <InfoLine label="企业/团队" value={record.company} />
        <InfoLine label="行业" value={record.industry} />
        <InfoLine label="提交时间" value={record.submittedAt} />
        <InfoLine label="来源渠道" value={record.channel} />
        <InfoLine label="愿意演示" value={record.willingDemo} />
        <InfoLine label="月预算" value={record.monthlyBudget} />
      </div>
    </section>
  );
}

function ModelAnswers({ record }: { record: ResponseRecord }) {
  return (
    <section className="border-t px-5 py-4">
      <div className="mb-3 text-sm font-semibold">分模型作答</div>
      {record.modelAnswers.map(answer => (
        <div key={answer.model} className="mb-2 rounded-lg border p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[13px] font-medium">{answer.model}</span>
            <Badge className="bg-muted text-muted-foreground">{answer.needStatus}</Badge>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>日Token：<b className="text-foreground">{answer.dailyToken}</b></span>
            <span>TPM：<b className="text-foreground">{answer.tpm}</b></span>
            <span>RPM：<b className="text-foreground">{answer.rpm}</b></span>
            <span>缓存能力：<b className="text-foreground">{answer.cacheCapability}</b></span>
          </div>
        </div>
      ))}
    </section>
  );
}

function UsageCompare({ record }: { record: ResponseRecord }) {
  const isExisting = record.identity.includes('存量');

  if (!isExisting) {
    return (
      <section className="border-t px-5 py-4">
        <div className="mb-1 text-sm font-semibold">潜在客户</div>
        <p className="text-xs text-muted-foreground">
          {record.potentialCustomerTip}
        </p>
      </section>
    );
  }

  return (
    <section className="border-t px-5 py-4">
      <div className="mb-1 text-sm font-semibold">意向 vs 实际用量（存量客户专属）</div>
      <p className="mb-3 text-xs text-muted-foreground">
        关联该账号控制台真实消费，校准填报水分、辅助判断真实转化概率
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            {['维度', '本次填报', '近30天实际', '判断'].map(title => (
              <TableHead key={title}>{title}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {record.usageComparison.map(row => (
            <CompareRow
              key={row.dimension}
              dimension={row.dimension}
              intent={row.intent}
              actual={row.actual}
              judgement={row.judgement}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

function IntentSummary({ record }: { record: ResponseRecord }) {
  return (
    <section className="border-t px-5 py-4">
      <div className="mb-2 text-sm font-semibold">综合意向</div>
      <div className="space-y-1 text-sm text-muted-foreground">
        <div>
          优先上线排序：
          <b className="font-mono text-foreground">{record.models.slice(0, 3).join(' / ')}</b>
        </div>
        <div>偏好：<b className="text-foreground">{record.preference}</b></div>
        <div>建议：{record.advice}</div>
      </div>
    </section>
  );
}

function CompareRow({
  dimension,
  intent,
  actual,
  judgement
}: {
  dimension: string;
  intent: string;
  actual: string;
  judgement: string;
}) {
  return (
    <TableRow>
      <TableCell>{dimension}</TableCell>
      <TableCell>{intent}</TableCell>
      <TableCell>{actual}</TableCell>
      <TableCell>
        <Badge className={judgement === '高转化' ? 'bg-muted text-muted-foreground' : 'bg-green-100 text-green-700'}>
          {judgement}
        </Badge>
      </TableCell>
    </TableRow>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-muted-foreground">{label}：</span>
      {value}
    </div>
  );
}

function IdentityBadge({ identity }: { identity: string }) {
  const isExisting = identity.includes('存量');

  return (
    <Badge className={isExisting ? 'bg-violet-100 text-violet-700' : 'bg-cyan-100 text-cyan-700'}>
      {isExisting ? '存量客户' : '潜在客户'}
    </Badge>
  );
}
