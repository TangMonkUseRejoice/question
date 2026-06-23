import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@questionnaire/ui';
import { useState } from 'react';
import { BarPanel, DonutPanel, VerticalBarPanel } from './chart-panels';
import type { DashboardOverview } from '../../../services/admin-api';

type DashboardTabsProps = {
  dashboardOverview: DashboardOverview;
};

/**
 * 数据看板四个业务 Tab。
 */
export function DashboardTabs({ dashboardOverview }: DashboardTabsProps) {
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
          <QuotaTable dashboardOverview={dashboardOverview} />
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
            <BarPanel title="当前在用供应商" rows={dashboardOverview.tabs.suppliers} color="#22c55e" />
          </div>
        ) : null}
      </TabsContent>
    </Tabs>
  );
}

function QuotaTable({ dashboardOverview }: DashboardTabsProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {['模型系列', '需求客户数', '预估日 Token 总量', '预估 TPM 总量', '预估 RPM 总量', '需缓存占比'].map(
            title => <TableHead key={title}>{title}</TableHead>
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
  );
}
