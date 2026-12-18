import { alpha, createTheme } from '@mui/material/styles';

export type ThemeMode = 'light' | 'dark';

export interface AppColors {
  primaryDark: string;
  secondaryDark: string;
  accentLime: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  borderSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  tableHover: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  overlayShadow: string;
}

export const brandColors = {
  primaryDark: '#10291F',
  secondaryDark: '#1B3B2C',
  accentLime: '#B9E64B',
};

const lightColors: AppColors = {
  ...brandColors,
  background: '#F6F8F3',
  surface: '#FFFFFF',
  surfaceMuted: '#FAFBF9',
  border: '#DDE5DC',
  borderSoft: '#E7ECE5',
  textPrimary: '#17241C',
  textSecondary: '#718078',
  textMuted: '#94A39A',
  tableHover: '#F7FAF3',
  success: '#2F7A58',
  warning: '#BF8E35',
  danger: '#C45744',
  info: '#4A7893',
  overlayShadow: 'rgba(16, 41, 31, 0.12)',
};

const darkColors: AppColors = {
  primaryDark: '#0A1D15',
  secondaryDark: '#1B3B2C',
  accentLime: '#B9E64B',
  background: '#0B1712',
  surface: '#10221A',
  surfaceMuted: '#0D1C15',
  border: '#1F3A2C',
  borderSoft: '#183024',
  textPrimary: '#E8F0E9',
  textSecondary: '#93A89B',
  textMuted: '#6B8073',
  tableHover: '#12281D',
  success: '#5FB78A',
  warning: '#D3A64D',
  danger: '#D97966',
  info: '#75A9C7',
  overlayShadow: 'rgba(0, 0, 0, 0.42)',
};

export function getAppColors(mode: ThemeMode): AppColors {
  return mode === 'dark' ? darkColors : lightColors;
}

const fontFamily = '"Inter Variable", "Inter", "Segoe UI", sans-serif';
const monoFont = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export function createAppTheme(mode: ThemeMode) {
  const colors = getAppColors(mode);
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: isDark
        ? {
            main: colors.accentLime,
            dark: '#9BC33D',
            light: '#D0F274',
            contrastText: colors.primaryDark,
          }
        : {
            main: colors.secondaryDark,
            dark: colors.primaryDark,
            light: '#2B5A43',
            contrastText: '#FFFFFF',
          },
      secondary: {
        main: colors.accentLime,
        contrastText: colors.primaryDark,
      },
      warning: { main: colors.warning },
      error: { main: colors.danger },
      info: { main: colors.info },
      success: { main: colors.success },
      background: {
        default: colors.background,
        paper: colors.surface,
      },
      text: {
        primary: colors.textPrimary,
        secondary: colors.textSecondary,
        disabled: colors.textMuted,
      },
      divider: colors.border,
    },
    shape: {
      borderRadius: 8,
    },
    typography: {
      fontFamily,
      fontSize: 14,
      h1: { fontWeight: 600, letterSpacing: '-0.025em' },
      h2: { fontWeight: 600, letterSpacing: '-0.02em' },
      h3: { fontWeight: 600, letterSpacing: '-0.02em' },
      h4: { fontWeight: 600, letterSpacing: '-0.02em' },
      h5: { fontWeight: 600, letterSpacing: '-0.015em' },
      h6: { fontWeight: 600, letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      body1: { fontSize: '0.875rem', lineHeight: 1.55 },
      body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
      button: {
        fontWeight: 600,
        letterSpacing: 0,
        textTransform: 'none',
      },
      overline: {
        fontWeight: 600,
        letterSpacing: '0.08em',
      },
      caption: {
        fontSize: '0.75rem',
        letterSpacing: 0,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: colors.background,
            color: colors.textPrimary,
            fontFamily,
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
          },
          '::selection': {
            backgroundColor: colors.accentLime,
            color: colors.primaryDark,
          },
          code: {
            fontFamily: monoFont,
            fontSize: '0.92em',
            color: colors.textPrimary,
          },
        },
      },
      MuiCard: {
        defaultProps: {
          variant: 'outlined',
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            backgroundImage: 'none',
            boxShadow: 'none',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: 16,
            '&:last-child': {
              paddingBottom: 16,
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            minHeight: 34,
            borderRadius: 6,
            padding: '6px 12px',
            fontSize: '0.8125rem',
            lineHeight: 1.2,
          },
          sizeSmall: {
            minHeight: 28,
            padding: '4px 9px',
            fontSize: '0.75rem',
          },
          outlined: {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            '&:hover': {
              borderColor: isDark ? '#365644' : '#C4D0C3',
              backgroundColor: colors.surfaceMuted,
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: 7,
          },
          sizeSmall: {
            padding: 5,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            height: 22,
            borderRadius: 6,
            fontSize: '0.6875rem',
            fontWeight: 600,
          },
          label: {
            paddingLeft: 8,
            paddingRight: 8,
          },
          icon: {
            fontSize: 14,
            marginLeft: 6,
            marginRight: -2,
          },
          outlined: {
            borderColor: colors.border,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: colors.surface,
            fontSize: '0.8125rem',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.border,
            },
            '&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#365644' : '#C4D0C3',
            },
            '&.Mui-focused': {
              boxShadow: `0 0 0 3px ${alpha(colors.accentLime, isDark ? 0.16 : 0.22)}`,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? colors.accentLime : colors.secondaryDark,
              borderWidth: 1,
            },
            '& input::placeholder': {
              color: colors.textMuted,
              opacity: 1,
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            fontSize: '0.8125rem',
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            marginLeft: 2,
            fontSize: '0.6875rem',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            marginTop: 4,
            borderRadius: 8,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 8px 24px ${colors.overlayShadow}`,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            minHeight: 32,
            padding: '6px 12px',
            fontSize: '0.8125rem',
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          paper: {
            marginTop: 4,
            borderRadius: 8,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 8px 24px ${colors.overlayShadow}`,
          },
          option: {
            minHeight: 32,
            padding: '6px 12px',
            fontSize: '0.8125rem',
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            borderCollapse: 'separate',
            borderSpacing: 0,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottomColor: colors.borderSoft,
            padding: '9px 12px',
            fontSize: '0.8125rem',
          },
          head: {
            fontSize: '0.6875rem',
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: colors.textSecondary,
            backgroundColor: colors.surfaceMuted,
            whiteSpace: 'nowrap',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            '&:last-child td': {
              borderBottom: 0,
            },
            '&.MuiTableRow-hover:hover': {
              backgroundColor: colors.tableHover,
            },
          },
        },
      },
      MuiTablePagination: {
        styleOverrides: {
          root: {
            borderTop: `1px solid ${colors.borderSoft}`,
          },
          toolbar: {
            minHeight: 42,
          },
          selectLabel: {
            fontSize: '0.75rem',
          },
          displayedRows: {
            fontSize: '0.75rem',
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            height: 6,
            borderRadius: 3,
            backgroundColor: isDark ? '#1C3326' : '#E8EEE7',
          },
          bar: {
            borderRadius: 3,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? '#07130D' : colors.primaryDark,
            border: `1px solid ${isDark ? '#244533' : 'transparent'}`,
            borderRadius: 6,
            padding: '6px 8px',
            fontSize: '0.6875rem',
            maxWidth: 280,
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            border: `1px solid ${colors.border}`,
            boxShadow: 'none',
            backgroundImage: 'none',
            '&:before': {
              display: 'none',
            },
            '&.Mui-expanded': {
              margin: 0,
            },
          },
        },
      },
      MuiAccordionSummary: {
        styleOverrides: {
          root: {
            minHeight: 48,
            padding: '0 16px',
          },
          content: {
            margin: '10px 0',
          },
        },
      },
      MuiAccordionDetails: {
        styleOverrides: {
          root: {
            padding: 16,
            borderTop: `1px solid ${colors.borderSoft}`,
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: colors.borderSoft,
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            fontFamily,
            fontWeight: 600,
            letterSpacing: 0,
          },
        },
      },
    },
  });
}
