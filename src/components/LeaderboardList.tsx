import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

import { EmptyState } from './QueryStates';
import { UserAvatar } from './UserAvatar';
import { useChartTheme } from '../lib/chartColors';
import { formatNumber } from '../lib/dates';
import type { ScoreboardRow } from '../services/analytics/pointsAnalytics';

interface LeaderboardListProps {
  rows: ScoreboardRow[];
  maxItems?: number;
}

export function LeaderboardList({
  rows,
  maxItems = 5,
}: LeaderboardListProps) {
  const chart = useChartTheme();
  const items = rows.slice(0, maxItems);
  const maxScore = Math.max(1, ...items.map((row) => row.totalBestScore));

  if (items.length === 0) {
    return (
      <EmptyState
        title="No scores recorded"
        description="Players will appear once the game saves a dungeon best score."
      />
    );
  }

  return (
    <Stack spacing={1.35}>
      {items.map((row, index) => {
        const accent = index < 3 ? chart.rarityColor(2 - index) : chart.fallback;

        return (
          <Box key={row.username}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography
                sx={{
                  width: 18,
                  flexShrink: 0,
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  color: index < 3 ? accent : 'text.secondary',
                }}
              >
                {String(index + 1).padStart(2, '0')}
              </Typography>
              <UserAvatar username={row.username} size={26} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
                >
                  <Typography
                    sx={{
                      fontSize: '0.78125rem',
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.username}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.78125rem',
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatNumber(row.totalBestScore)}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={(row.totalBestScore / maxScore) * 100}
                  sx={{
                    mt: 0.5,
                    height: 4,
                    bgcolor: alpha(accent, 0.08),
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: accent,
                    },
                  }}
                />
              </Box>
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}
