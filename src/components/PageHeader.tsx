import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      sx={{
        alignItems: { xs: 'flex-start', md: 'flex-start' },
        justifyContent: 'space-between',
        mb: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: '1.4rem', md: '1.5rem' },
            lineHeight: 1.25,
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: 'text.primary',
          }}
        >
          {title}
        </Typography>
        {description ? (
          <Typography
            sx={{
              mt: 0.5,
              maxWidth: 780,
              fontSize: '0.8125rem',
              lineHeight: 1.55,
              color: 'text.secondary',
            }}
          >
            {description}
          </Typography>
        ) : null}
      </Box>
      {actions ? (
        <Box
          sx={{
            flexShrink: 0,
            pt: { md: 0.25 },
            width: { xs: '100%', md: 'auto' },
          }}
        >
          {actions}
        </Box>
      ) : null}
    </Stack>
  );
}
