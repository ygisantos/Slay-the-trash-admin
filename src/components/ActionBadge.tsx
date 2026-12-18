import { Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';

import { useChartTheme } from '../lib/chartColors';
import { prettyAction } from '../lib/labels';

interface ActionBadgeProps {
  action: string;
}

export function ActionBadge({ action }: ActionBadgeProps) {
  const chart = useChartTheme();
  const color = chart.actionColor(action || 'Unknown');
  const label = prettyAction(action) || 'Unknown';

  return (
    <Chip
      size="small"
      variant="outlined"
      label={label}
      sx={{
        color,
        borderColor: alpha(color, 0.42),
        bgcolor: 'transparent',
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
}
