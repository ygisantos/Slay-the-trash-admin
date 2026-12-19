import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import {
  ChartLine,
  ChartNoAxesColumn,
  ChevronRight,
  LayoutDashboard,
  Layers3,
  ListChecks,
  Menu,
  Moon,
  Recycle,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';

import { AdminAccountMenu } from './AdminAccountMenu';
import { brandColors } from '../theme';
import { useThemeMode } from '../themeModeContext';

interface NavigationItem {
  to: string;
  label: string;
  icon: ReactNode;
  group: string;
}

const NAVIGATION_GROUPS: Array<{
  label: string;
  items: Omit<NavigationItem, 'group'>[];
}> = [
  {
    label: 'Game management',
    items: [
      {
        to: '/game/dashboard',
        label: 'Dashboard',
        icon: <LayoutDashboard size={16} />,
      },
      {
        to: '/game/scores',
        label: 'Score history',
        icon: <ChartLine size={16} />,
      },
      {
        to: '/game/scores/all-users',
        label: "All users' scores",
        icon: <Trophy size={16} />,
      },
      {
        to: '/game/daily-quests',
        label: 'Daily quests',
        icon: <ListChecks size={16} />,
      },
      {
        to: '/game/usage',
        label: 'Usage frequency',
        icon: <ChartNoAxesColumn size={16} />,
      },
    ],
  },
  {
    label: 'Players',
    items: [
      {
        to: '/game/users',
        label: 'Users',
        icon: <Users size={16} />,
      },
      {
        to: '/game/collections',
        label: 'Card collections',
        icon: <Layers3 size={16} />,
      },
    ],
  },
  {
    label: 'Logs',
    items: [
      {
        to: '/activity-logs',
        label: 'Activity logs',
        icon: <ScrollText size={16} />,
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        to: '/admin/users',
        label: 'Admin users',
        icon: <ShieldCheck size={16} />,
      },
    ],
  },
];

const NAVIGATION_ITEMS: NavigationItem[] = NAVIGATION_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label })),
);

const DRAWER_WIDTH = 240;

function SidebarContent({
  onNavigate,
  onClose,
}: {
  onNavigate: () => void;
  onClose?: () => void;
}) {
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ px: 2, pt: 2, pb: 1.75 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Box
            component={RouterLink}
            to="/game/dashboard"
            onClick={onNavigate}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              minWidth: 0,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 30,
                height: 30,
                flexShrink: 0,
                borderRadius: 1,
                color: brandColors.primaryDark,
                backgroundColor: brandColors.accentLime,
              }}
            >
              <Recycle size={18} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  lineHeight: 1.2,
                  color: '#F4F9F1',
                }}
              >
                Slay the Trash
              </Typography>
              <Typography
                sx={{
                  mt: 0.25,
                  fontSize: '0.59375rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  lineHeight: 1.2,
                  textTransform: 'uppercase',
                  color: 'rgba(241, 248, 237, 0.46)',
                }}
              >
                Admin Console
              </Typography>
            </Box>
          </Box>
          {onClose ? (
            <IconButton
              aria-label="Close navigation"
              onClick={onClose}
              size="small"
              sx={{ color: 'rgba(241, 248, 237, 0.7)' }}
            >
              <X size={17} />
            </IconButton>
          ) : null}
        </Stack>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', pt: 0.5 }}>
        {NAVIGATION_GROUPS.map((group) => (
          <List key={group.label} disablePadding sx={{ mb: 1 }}>
            <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
              <Typography
                sx={{
                  fontSize: '0.59375rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  lineHeight: 1.2,
                  textTransform: 'uppercase',
                  color: 'rgba(241, 248, 237, 0.38)',
                }}
              >
                {group.label}
              </Typography>
            </Box>
            {group.items.map((item) => {
              const selected = location.pathname === item.to;

              return (
                <ListItem key={item.to} disablePadding>
                  <ListItemButton
                    component={RouterLink}
                    to={item.to}
                    selected={selected}
                    onClick={onNavigate}
                    sx={{
                      mx: 1,
                      mb: 0.125,
                      px: 1,
                      minHeight: 32,
                      py: 0.5,
                      borderRadius: 1,
                      color: 'rgba(241, 248, 237, 0.66)',
                      '& .MuiListItemIcon-root': {
                        minWidth: 28,
                        color: 'rgba(241, 248, 237, 0.5)',
                      },
                      '&.Mui-selected': {
                        color: '#F5FAF2',
                        bgcolor: '#1B3B2C',
                        boxShadow: `inset 2px 0 0 ${brandColors.accentLime}`,
                        '& .MuiListItemIcon-root': {
                          color: brandColors.accentLime,
                        },
                      },
                      '&.Mui-selected:hover': {
                        bgcolor: '#1F432F',
                      },
                      '&:hover': {
                        color: '#F5FAF2',
                        bgcolor: 'rgba(255, 255, 255, 0.04)',
                      },
                    }}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography
                          component="span"
                          sx={{ fontSize: '0.78125rem', fontWeight: 500 }}
                        >
                          {item.label}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        ))}
      </Box>

    </Box>
  );
}

export function AppShell() {
  const theme = useTheme();
  const { mode, toggleMode } = useThemeMode();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const queryClient = useQueryClient();
  const fetchingCount = useIsFetching();

  const activeItem =
    NAVIGATION_ITEMS.find((item) => location.pathname === item.to) ?? null;

  function handleRefresh() {
    void queryClient.invalidateQueries();
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant={isDesktop ? 'permanent' : 'temporary'}
        open={isDesktop ? true : mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: isDesktop ? DRAWER_WIDTH : undefined,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            border: 0,
            borderRight: `1px solid ${theme.palette.mode === 'dark' ? '#1B3527' : 'transparent'}`,
            color: '#F1F8ED',
            backgroundColor: brandColors.primaryDark,
          },
        }}
      >
        <SidebarContent
          onNavigate={() => setMobileOpen(false)}
          onClose={isDesktop ? undefined : () => setMobileOpen(false)}
        />
      </Drawer>

      <Box
        sx={{
          display: 'flex',
          flexGrow: 1,
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <AppBar
          position="sticky"
          sx={{
            color: 'text.primary',
            bgcolor: 'background.default',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar
            sx={{
              minHeight: 64,
              px: { xs: 2, sm: 3, lg: 4 },
              gap: 1,
            }}
          >
            <IconButton
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              size="small"
              edge="start"
              sx={{
                display: { md: 'none' },
                mr: 0.25,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              <Menu size={17} />
            </IconButton>

            <Stack
              direction="row"
              spacing={0.75}
              sx={{ alignItems: 'center', flexGrow: 1, minWidth: 0 }}
            >
              <Typography
                noWrap
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  color: 'text.secondary',
                }}
              >
                {activeItem?.group ?? 'Admin'}
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  alignItems: 'center',
                  color: 'text.disabled',
                }}
              >
                <ChevronRight size={14} />
              </Box>
              <Typography
                noWrap
                sx={{
                  fontSize: '0.78125rem',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                {activeItem?.label ?? 'Console'}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={0.75}
              sx={{ alignItems: 'center', flexShrink: 0 }}
            >
              <AdminAccountMenu />
              <Tooltip
                title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                <IconButton
                  aria-label="Toggle color mode"
                  onClick={toggleMode}
                  size="small"
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    '&:hover': { bgcolor: 'background.default' },
                  }}
                >
                  {mode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                </IconButton>
              </Tooltip>
              <Tooltip
                title={
                  fetchingCount > 0 ? 'Refreshing live data…' : 'Refresh active data'
                }
              >
                <span>
                  <IconButton
                    aria-label="Refresh active data"
                    onClick={handleRefresh}
                    disabled={fetchingCount > 0}
                    size="small"
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      '&:hover': { bgcolor: 'background.default' },
                    }}
                  >
                    {fetchingCount > 0 ? (
                      <Box
                        component="span"
                        sx={{ display: 'inline-flex', animation: 'spin 1s linear infinite' }}
                      >
                        <RefreshCw size={15} />
                      </Box>
                    ) : (
                      <RefreshCw size={15} />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: '100%',
            maxWidth: 1480,
            mx: 'auto',
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 2, md: 2.5 },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
