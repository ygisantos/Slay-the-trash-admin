import { useMemo } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { EmptyState } from '../QueryStates';
import { useChartTheme } from '../../lib/chartColors';
import { formatNumber } from '../../lib/dates';
import { DUNGEON_LABELS } from '../../firebase/schema';
import { DUNGEON_NUMBERS, type DungeonNumber } from '../../types/models';

interface DungeonRadarChartProps {
  scores: Record<DungeonNumber, number>;
  height?: number;
}

export function DungeonRadarChart({
  scores,
  height = 280,
}: DungeonRadarChartProps) {
  const chart = useChartTheme();
  const data = useMemo(
    () =>
      DUNGEON_NUMBERS.map((dungeon) => ({
        dungeon: `D${dungeon}`,
        name: DUNGEON_LABELS[dungeon],
        score: scores[dungeon],
      })),
    [scores],
  );

  if (!data.some((entry) => entry.score > 0)) {
    return (
      <EmptyState
        title="No dungeon bests yet"
        description="A radar profile appears after a dungeon best score is recorded."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
        <PolarGrid stroke={chart.gridStroke} />
        <PolarAngleAxis
          dataKey="dungeon"
          tick={{ ...chart.axisTick, fontWeight: 700 }}
        />
        <PolarRadiusAxis tick={false} axisLine={false} />
        <Radar
          name="Best score"
          dataKey="score"
          stroke={chart.trendLine}
          fill={chart.trendLine}
          fillOpacity={0.14}
          strokeWidth={2.5}
        />
        <Tooltip
          contentStyle={chart.tooltipStyle}
          labelStyle={chart.tooltipLabelStyle}
          itemStyle={chart.tooltipItemStyle}
          formatter={(value) => [formatNumber(Number(value)), 'Best score']}
          labelFormatter={(_, payload) =>
            payload?.[0]?.payload?.name ?? 'Dungeon'
          }
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
