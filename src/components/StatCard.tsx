import type { ReactNode } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { lighten, useTheme } from '@mui/material/styles';

interface StatCardProps {
  label: string;
  value: string;
  helper?: string;
  icon?: ReactNode;
  accent?: string;
}

export function StatCard({
  label,
  value,
  helper,
  icon,
  accent = '#1B3B2C',
}: StatCardProps) {
  const theme = useTheme();
  const iconColor =
    theme.palette.mode === 'dark' ? lighten(accent, 0.42) : accent;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="div"
              sx={{
                fontSize: '0.65625rem',
                fontWeight: 600,
                letterSpacing: '0.05em',
                lineHeight: 1.35,
                textTransform: 'uppercase',
                color: 'text.secondary',
              }}
            >
              {label}
            </Typography>
            <Typography
              component="div"
              sx={{
                mt: 0.55,
                fontSize: { xs: '1.4rem', md: '1.5rem' },
                lineHeight: 1.05,
                fontWeight: 600,
                letterSpacing: '-0.025em',
                fontVariantNumeric: 'tabular-nums',
                color: 'text.primary',
              }}
            >
              {value}
            </Typography>
          </Box>
          {icon ? (
            <Box sx={{ color: iconColor, flexShrink: 0, mt: 0.15, opacity: 0.9 }}>
              {icon}
            </Box>
          ) : null}
        </Box>
        {helper ? (
          <Typography
            sx={{
              mt: 0.75,
              fontSize: '0.75rem',
              lineHeight: 1.45,
              color: 'text.secondary',
            }}
          >
            {helper}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}
