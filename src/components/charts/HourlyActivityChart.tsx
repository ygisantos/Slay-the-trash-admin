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
import {
  fillHourlyActivity,
  type ActivityHourCount,
} from '../../services/analytics/activityAnalytics';

interface HourlyActivityChartProps {
  data: ActivityHourCount[];
  height?: number;
}

export function HourlyActivityChart({
  data,
  height = 260,
}: HourlyActivityChartProps) {
  const chart = useChartTheme();
  const buckets = useMemo(() => fillHourlyActivity(data), [data]);
  const peak = Math.max(...buckets.map((bucket) => bucket.count), 0);

  if (peak === 0) {
    return (
      <EmptyState
        title="No hourly activity"
        description="Hourly frequencies will appear when dated activity exists."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={buckets}
        margin={{ top: 10, right: 4, left: -18, bottom: 0 }}
      >
        <CartesianGrid
          vertical={false}
          stroke={chart.gridStroke}
          strokeDasharray="4 4"
        />
        <XAxis
          dataKey="hour"
          tick={chart.axisTick}
          tickLine={false}
          axisLine={false}
          interval={1}
          tickFormatter={(hour) => String(hour).padStart(2, '0')}
        />
        <YAxis
          allowDecimals={false}
          tick={chart.axisTick}
          tickLine={false}
          axisLine={false}
          width={42}
        />
        <Tooltip
          cursor={{ fill: chart.cursor, fillOpacity: 0.12 }}
          contentStyle={chart.tooltipStyle}
          labelStyle={chart.tooltipLabelStyle}
          itemStyle={chart.tooltipItemStyle}
          formatter={(value) => [formatNumber(Number(value)), 'Events']}
          labelFormatter={(hour) => {
            const padded = String(hour).padStart(2, '0');
            return `UTC hour · ${padded}:00–${padded}:59`;
          }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {buckets.map((bucket) => (
            <Cell
              key={bucket.hour}
              fill={bucket.count === peak ? chart.hourlyPeak : chart.hourly}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
