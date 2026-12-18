import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { alpha, useTheme, type SxProps, type Theme } from '@mui/material/styles';
import { CircleAlert, Info, TriangleAlert } from 'lucide-react';

type NoticeTone = 'neutral' | 'info' | 'warning' | 'error';

interface InlineNoticeProps {
  tone?: NoticeTone;
  children: ReactNode;
  action?: ReactNode;
  sx?: SxProps<Theme>;
  role?: 'status' | 'alert';
}

const toneIcons: Record<NoticeTone, ReactNode> = {
  neutral: <Info size={15} />,
  info: <Info size={15} />,
  warning: <TriangleAlert size={15} />,
  error: <CircleAlert size={15} />,
};

export function InlineNotice({
  tone = 'neutral',
  children,
  action,
  sx,
  role,
}: InlineNoticeProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const toneColor =
    tone === 'info'
      ? theme.palette.info.main
      : tone === 'warning'
        ? theme.palette.warning.main
        : tone === 'error'
          ? theme.palette.error.main
          : theme.palette.text.secondary;
  const tinted = tone !== 'neutral';
  const extraSx =
    sx && typeof sx === 'object' && !Array.isArray(sx) ? sx : {};

  return (
    <Box
      role={role ?? (tone === 'error' || tone === 'warning' ? 'alert' : undefined)}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        px: 1.25,
        py: 1,
        mb: 1.5,
        border: '1px solid',
        borderColor: tinted ? alpha(toneColor, 0.32) : theme.palette.divider,
        borderRadius: 1,
        bgcolor: tinted
          ? alpha(toneColor, isDark ? 0.12 : 0.055)
          : theme.palette.background.paper,
        '& .notice-icon': {
          color: toneColor,
        },
        ...extraSx,
      }}
    >
      <Box
        className="notice-icon"
        sx={{
          display: 'flex',
          alignItems: 'center',
          mt: '2px',
          flexShrink: 0,
        }}
      >
        {toneIcons[tone]}
      </Box>
      <Typography
        component="div"
        sx={{
          flex: 1,
          minWidth: 0,
          color: 'text.primary',
          fontSize: '0.75rem',
          lineHeight: 1.55,
        }}
      >
        {children}
      </Typography>
      {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
    </Box>
  );
}
