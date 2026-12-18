import type { ReactNode } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

interface SectionCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  sx?: SxProps<Theme>;
  contentSx?: SxProps<Theme>;
}

export function SectionCard({
  title,
  description,
  action,
  children,
  sx,
  contentSx,
}: SectionCardProps) {
  return (
    <Card sx={sx}>
      <CardContent sx={contentSx}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            mb: 1.25,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="h2"
              sx={{
                fontSize: '0.84375rem',
                lineHeight: 1.35,
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              {title}
            </Typography>
            {description ? (
              <Typography
                sx={{
                  mt: 0.25,
                  fontSize: '0.75rem',
                  lineHeight: 1.5,
                  color: 'text.secondary',
                }}
              >
                {description}
              </Typography>
            ) : null}
          </Box>
          {action}
        </Box>
        {children}
      </CardContent>
    </Card>
  );
}
