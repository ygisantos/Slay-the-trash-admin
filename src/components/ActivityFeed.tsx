import { Box, Stack, Typography } from '@mui/material';
import { ScrollText } from 'lucide-react';

import { ActionBadge } from './ActionBadge';
import { EmptyState } from './QueryStates';
import { UserAvatar } from './UserAvatar';
import { useChartTheme } from '../lib/chartColors';
import { formatDateTime } from '../lib/dates';
import type { ActivityLog } from '../types/models';

interface ActivityFeedProps {
  logs: ActivityLog[];
  maxItems?: number;
  showAction?: boolean;
  showUser?: boolean;
  emptyText?: string;
}

export function ActivityFeed({
  logs,
  maxItems,
  showAction = true,
  showUser = true,
  emptyText = 'No activity recorded.',
}: ActivityFeedProps) {
  const chart = useChartTheme();
  const items = maxItems ? logs.slice(0, maxItems) : logs;

  if (items.length === 0) {
    return (
      <EmptyState
        title={emptyText}
        description="Events will appear here as the game records activity."
        icon={<ScrollText />}
      />
    );
  }

  return (
    <Box>
      {items.map((log, index) => {
        const color = chart.actionColor(log.action || 'Unknown');

        return (
          <Box
            key={log.id}
            sx={{ display: 'flex', gap: 1.25, alignItems: 'stretch' }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                pt: 1.1,
                width: 9,
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  bgcolor: color,
                }}
              />
              {index < items.length - 1 ? (
                <Box
                  sx={{
                    width: '1px',
                    flex: 1,
                    bgcolor: 'divider',
                    my: 0.5,
                  }}
                />
              ) : null}
            </Box>
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                pb: index < items.length - 1 ? 1.75 : 0,
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  justifyContent: showAction ? 'space-between' : 'flex-end',
                }}
              >
                {showAction ? <ActionBadge action={log.action} /> : null}
                <Typography
                  sx={{
                    fontSize: '0.6875rem',
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatDateTime(log.occurredAt)}
                </Typography>
              </Stack>
              <Typography
                sx={{
                  mt: 0.5,
                  fontSize: '0.78125rem',
                  lineHeight: 1.5,
                  color: 'text.primary',
                }}
              >
                {log.description || 'No description'}
              </Typography>
              {showUser ? (
                <Stack
                  direction="row"
                  spacing={0.625}
                  sx={{ mt: 0.5, alignItems: 'center' }}
                >
                  <UserAvatar username={log.username} size={18} />
                  <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
                    {log.username || 'unknown user'}
                  </Typography>
                </Stack>
              ) : null}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
