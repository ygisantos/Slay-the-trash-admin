import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { InlineNotice } from './InlineNotice';

export function LoadingState({ label = 'Loading data…' }: { label?: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        py: 5,
        justifyContent: 'center',
        color: 'text.secondary',
        fontSize: '0.8125rem',
      }}
    >
      <CircularProgress size={17} />
      <Box component="span">{label}</Box>
    </Box>
  );
}

function friendlyErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.message.startsWith('Could not')) {
      return error.message;
    }

    console.error(error);
  }

  return 'Could not load this data. Check the connection and try again.';
}

export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const message = friendlyErrorMessage(error);

  return (
    <InlineNotice
      tone="error"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    >
      {message}
    </InlineNotice>
  );
}

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        py: 4,
        px: 2,
        color: 'text.secondary',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 36,
          height: 36,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          bgcolor: 'background.default',
          color: 'text.secondary',
          mb: 1.25,
          '& svg': { width: 18, height: 18 },
        }}
      >
        {icon ?? <Inbox />}
      </Box>
      <Typography
        sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'text.primary' }}
      >
        {title}
      </Typography>
      {description ? (
        <Typography sx={{ mt: 0.5, maxWidth: 420, fontSize: '0.75rem' }}>
          {description}
        </Typography>
      ) : null}
    </Box>
  );
}
