import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { EmptyState } from '../QueryStates';
import { useChartTheme } from '../../lib/chartColors';
import { formatNumber } from '../../lib/dates';
import { buildActivityTrend } from '../../services/analytics/activityAnalytics';
import type { ActivityDayCount } from '../../services/analytics/activityAnalytics';

interface ActivityTrendChartProps {
  data: ActivityDayCount[];
  days?: number;
  height?: number;
}

export function ActivityTrendChart({
  data,
  days = 14,
  height = 260,
}: ActivityTrendChartProps) {
  const chart = useChartTheme();
  const trend = useMemo(() => buildActivityTrend(data, days), [data, days]);

  if (trend.length === 0 || trend.every((point) => point.count === 0)) {
    return (
      <EmptyState
        title="No activity in this window"
        description="The chart will populate as the game records activity."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart
        data={trend}
        margin={{ top: 8, right: 10, left: -20, bottom: 0 }}
      >
        <CartesianGrid
          vertical={false}
          stroke={chart.gridStroke}
          strokeDasharray="0"
        />
        <XAxis
          dataKey="label"
          tick={chart.axisTick}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          minTickGap={18}
        />
        <YAxis
          allowDecimals={false}
          tick={chart.axisTick}
          tickLine={false}
          axisLine={false}
          width={42}
        />
        <Tooltip
          cursor={{ stroke: chart.cursor, strokeWidth: 1 }}
          contentStyle={chart.tooltipStyle}
          labelStyle={chart.tooltipLabelStyle}
          itemStyle={chart.tooltipItemStyle}
          formatter={(value) => [formatNumber(Number(value)), 'Events']}
          labelFormatter={(label) => `UTC day · ${label}`}
        />
        <Line
          type="monotone"
          dataKey="count"
          name="Events"
          stroke={chart.trendLine}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 3.5, strokeWidth: 2, stroke: chart.activeDotStroke }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
