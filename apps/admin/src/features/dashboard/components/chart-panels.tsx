import { useState } from 'react';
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
  YAxis
} from 'recharts';
import { CHART_COLORS } from '../constants';
import { useChartSize } from '../hooks/use-chart-size';

export type ChartRow = {
  name: string;
  value: number;
};

type BarPanelProps = {
  title: string;
  rows: ChartRow[];
  color?: string;
  className?: string;
};

type VerticalBarPanelProps = {
  title: string;
  rows: ChartRow[];
  color?: string;
  valueSuffix?: string;
};

type DonutPanelProps = {
  title: string;
  rows: ChartRow[];
  valueSuffix?: string;
  centered?: boolean;
};

/**
 * 横向柱状图，模拟原型 ECharts 的 axis tooltip 与 hover 高亮。
 */
export function BarPanel({
  title,
  rows,
  color = CHART_COLORS[0],
  className
}: BarPanelProps) {
  const [activeName, setActiveName] = useState(rows[0]?.name ?? '');
  const chartBox = useChartSize();
  const activeRow = rows.find(row => row.name === activeName) ?? rows[0];

  return (
    <div className={className}>
      <h3 className="mb-5 text-sm font-semibold">{title}</h3>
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

/**
 * 纵向柱状图，支持百分比和值后缀。
 */
export function VerticalBarPanel({
  title,
  rows,
  color = CHART_COLORS[1],
  valueSuffix = ''
}: VerticalBarPanelProps) {
  const [activeName, setActiveName] = useState(rows[0]?.name ?? '');
  const chartBox = useChartSize();
  const activeRow = rows.find(row => row.name === activeName) ?? rows[0];

  return (
    <div>
      <h3 className="mb-5 text-sm font-semibold">{title}</h3>
      <div ref={chartBox.ref} className="h-72 min-w-0">
        {chartBox.ready ? (
          <BarChart
            width={chartBox.width}
            height={chartBox.height}
            data={rows}
            margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
          >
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
                formatter: value => `${value ?? ''}${valueSuffix}`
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

/**
 * 圆环图，提供图例联动与中心当前值展示。
 */
export function DonutPanel({
  title,
  rows,
  valueSuffix = '',
  centered = false
}: DonutPanelProps) {
  const [activeName, setActiveName] = useState(rows[0]?.name ?? '');
  const chartBox = useChartSize();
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
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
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
                formatter={value => <span className="text-sm text-muted-foreground">{value}</span>}
                onMouseEnter={legend => setActiveName(String(legend.value))}
                onClick={legend => setActiveName(String(legend.value))}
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

type ChartTooltipProps = {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: ChartRow }>;
  label?: string;
  total?: number;
  valueSuffix?: string;
};

function ChartTooltip({
  active,
  payload,
  label,
  total,
  valueSuffix = ''
}: ChartTooltipProps) {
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
