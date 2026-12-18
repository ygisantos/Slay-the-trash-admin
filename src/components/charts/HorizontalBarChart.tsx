import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { EmptyState } from '../QueryStates';
import { useChartTheme } from '../../lib/chartColors';
import { formatNumber } from '../../lib/dates';

export interface HorizontalBarDatum {
  label: string;
  value: number;
  color?: string;
}

interface HorizontalBarChartProps {
  data: HorizontalBarDatum[];
  valueLabel?: string;
  height?: number;
  fallbackColor?: string;
}

export function HorizontalBarChart({
  data,
  valueLabel = 'Events',
  height,
  fallbackColor,
}: HorizontalBarChartProps) {
  const chart = useChartTheme();
  const resolvedFallbackColor = fallbackColor ?? chart.fallback;
  const visible = useMemo(
    () => data.filter((item) => item.value > 0),
    [data],
  );
  const resolvedHeight = height ?? Math.max(180, visible.length * 40 + 36);

  if (visible.length === 0) {
    return (
      <EmptyState
        title="Nothing to chart yet"
        description="This chart will appear once there are positive values to show."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={resolvedHeight}>
      <BarChart
        data={visible}
        layout="vertical"
        margin={{ top: 4, right: 18, left: 4, bottom: 0 }}
      >
        <CartesianGrid
          horizontal={false}
          stroke={chart.gridStroke}
          strokeDasharray="4 4"
        />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={chart.axisTick}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={96}
          tick={chart.axisTick}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: chart.cursor, fillOpacity: 0.12 }}
          contentStyle={chart.tooltipStyle}
          labelStyle={chart.tooltipLabelStyle}
          itemStyle={chart.tooltipItemStyle}
          formatter={(value) => [formatNumber(Number(value)), valueLabel]}
        />
        <Bar dataKey="value" barSize={14} radius={[0, 8, 8, 0]}>
          {visible.map((item) => (
            <Cell
              key={item.label}
              fill={item.color ?? resolvedFallbackColor}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
