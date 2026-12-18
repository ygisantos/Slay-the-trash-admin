import {
  Box,
  Stack,
  Typography,
} from '@mui/material';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { EmptyState } from '../QueryStates';
import { useChartTheme } from '../../lib/chartColors';
import { formatNumber, formatPercent } from '../../lib/dates';

export interface DonutDatum {
  label: string;
  value: number;
  color: string;
}

interface DonutBreakdownProps {
  data: DonutDatum[];
  centerLabel: string;
  height?: number;
}

export function DonutBreakdown({
  data,
  centerLabel,
  height = 220,
}: DonutBreakdownProps) {
  const chart = useChartTheme();
  const items = data.filter((item) => item.value > 0);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (items.length === 0 || total === 0) {
    return (
      <EmptyState
        title="Nothing to chart yet"
        description="This breakdown will appear once the relevant records exist."
      />
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'minmax(150px, 0.85fr) minmax(0, 1.15fr)',
        },
        gap: 2,
        alignItems: 'center',
      }}
    >
      <Box sx={{ position: 'relative', width: '100%', height }}>
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={items}
              dataKey="value"
              nameKey="label"
              innerRadius="66%"
              outerRadius="92%"
              paddingAngle={2}
              cornerRadius={4}
              stroke={chart.surface}
              strokeWidth={2}
            >
              {items.map((item) => (
                <Cell key={item.label} fill={item.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={chart.tooltipStyle}
              labelStyle={chart.tooltipLabelStyle}
              itemStyle={chart.tooltipItemStyle}
              formatter={(value, name) => [
                `${formatNumber(Number(value))} · ${formatPercent(Number(value), total)}`,
                String(name),
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            pointerEvents: 'none',
            textAlign: 'center',
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ lineHeight: 1.1, fontWeight: 600 }}
            >
              {formatNumber(total)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {centerLabel}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Stack spacing={1.25}>
        {items.map((item) => (
          <Stack
            key={item.label}
            direction="row"
            spacing={1.25}
            sx={{ alignItems: 'center' }}
          >
            <Box
              sx={{
                width: 9,
                height: 9,
                flexShrink: 0,
                borderRadius: '50%',
                bgcolor: item.color,
              }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, lineHeight: 1.3 }}
              >
                {item.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatNumber(item.value)} · {formatPercent(item.value, total)}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
