import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  CheckCircle,
  ChevronRight,
  KeyRound,
  Mail,
  Lock,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '../components/DataTable';
import { ExportButton } from '../components/ExportButton';
import { PageHeader } from '../components/PageHeader';
import { PasswordResetDialog } from '../components/PasswordResetDialog';
import { ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { UserAvatar } from '../components/UserAvatar';
import { useUsers } from '../hooks/queries';
import { formatDate, formatDateTime, formatNumber } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import { brandColors } from '../theme';
import type { AdminUser } from '../types/models';

type AccountFilter = 'all' | 'active' | 'disabled';

const EMPTY_USERS: AdminUser[] = [];

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        py: 0.65,
        '&:not(:last-of-type)': {
          borderBottom: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <Typography
        sx={{ flexShrink: 0, fontSize: '0.75rem', color: 'text.secondary' }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          textAlign: 'right',
          wordBreak: 'break-word',
          fontSize: '0.75rem',
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

export function UsersPage() {
  const { data, error, isPending, refetch } = useUsers();
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<AccountFilter>('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);

  const users = data ?? EMPTY_USERS;
  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [selectedUserId, users],
  );
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      if (accountFilter === 'active' && user.disabled) {
        return false;
      }

      if (accountFilter === 'disabled' && !user.disabled) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        user.username,
        user.email ?? '',
        user.userId,
        user.unlockedSkills.join(' '),
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [accountFilter, search, users]);

  const disabledCount = users.filter((user) => user.disabled).length;
  const emailCount = users.filter((user) => user.email).length;
  const activeCount = users.length - disabledCount;

  async function handleExport() {
    await exportWorkbook(exportFileName('users'), [
      {
        name: 'Users',
        headers: [
          'Username',
          'Email',
          'Status',
          'Registered',
          'Last login',
          'Password last updated',
          'Water available',
          'Water total',
          'Water used',
          'Skills',
        ],
        rows: filteredUsers.map((user) => [
          user.username,
          user.email ?? '—',
          user.disabled ? 'Disabled' : 'Active',
          formatDate(user.registeredAt ?? user.createdAt),
          formatDate(user.loggedInAt),
          formatDateTime(user.passwordUpdatedAt),
          user.currencies.availableWater,
          user.currencies.totalWater,
          user.currencies.usedWater,
          user.unlockedSkills.join(', ') || '—',
        ]),
        widths: [22, 28, 12, 18, 18, 22, 15, 12, 12, 32],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Player accounts, profile details, and password resets."
        actions={
          <ExportButton
            onExport={handleExport}
            disabled={!data || filteredUsers.length === 0}
          />
        }
      />

      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : null}

      {isPending ? <LoadingState label="Loading users…" /> : null}

      {data ? (
        <Stack spacing={1.5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: 'repeat(4, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <StatCard
              label="Accounts"
              value={formatNumber(users.length)}
              helper="Registered accounts"
              icon={<Users size={17} />}
              accent="#1B3B2C"
            />
            <StatCard
              label="Active"
              value={formatNumber(activeCount)}
              helper="Accounts currently enabled"
              icon={<CheckCircle size={17} />}
              accent="#7E9F2C"
            />
            <StatCard
              label="Disabled"
              value={formatNumber(disabledCount)}
              helper="Accounts currently disabled"
              icon={<Lock size={17} />}
              accent="#C15A46"
            />
            <StatCard
              label="With email"
              value={formatNumber(emailCount)}
              helper="Accounts with an email address"
              icon={<Mail size={17} />}
              accent="#4A7893"
            />
          </Box>

          <SectionCard
            title="Account list"
            description={`${formatNumber(filteredUsers.length)} of ${formatNumber(users.length)} users shown. Select a row to view the account summary.`}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ mb: 1.5, alignItems: { xs: 'stretch', sm: 'center' } }}
            >
              <TextField
                size="small"
                value={search}
                placeholder="Username, email, or skill"
                onChange={(event) => setSearch(event.target.value)}
                sx={{ width: { xs: '100%', sm: 300 } }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={14} color="#94A39A" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel id="user-status-label">Status</InputLabel>
                <Select
                  labelId="user-status-label"
                  label="Status"
                  value={accountFilter}
                  onChange={(event) =>
                    setAccountFilter(event.target.value as AccountFilter)
                  }
                >
                  <MenuItem value="all">All accounts</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="disabled">Disabled</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <DataTable<AdminUser>
              rows={filteredUsers}
              getRowKey={(row) => row.id}
              selectedRowKey={selectedUserId}
              onRowClick={(row) => setSelectedUserId(row.id)}
              columns={[
                {
                  key: 'username',
                  label: 'User',
                  render: (row) => (
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <UserAvatar username={row.username} size={28} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: '0.78125rem', fontWeight: 600 }}
                        >
                          {row.username}
                        </Typography>
                        <Typography
                          sx={{
                            display: 'block',
                            maxWidth: 220,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontSize: '0.6875rem',
                            color: 'text.secondary',
                          }}
                        >
                          {row.email ?? 'No email'}
                        </Typography>
                      </Box>
                    </Stack>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (row) => (
                    <Chip
                      size="small"
                      label={row.disabled ? 'Disabled' : 'Active'}
                      color={row.disabled ? 'error' : 'success'}
                      variant="outlined"
                    />
                  ),
                },
                {
                  key: 'registered',
                  label: 'Registered',
                  render: (row) => formatDate(row.registeredAt ?? row.createdAt),
                  cellSx: { whiteSpace: 'nowrap' },
                },
                {
                  key: 'lastLogin',
                  label: 'Last login',
                  render: (row) => formatDate(row.loggedInAt),
                  cellSx: { whiteSpace: 'nowrap' },
                },
                {
                  key: 'water',
                  label: 'Water',
                  cellSx: { minWidth: 130 },
                  render: (row) => {
                    const total = row.currencies.totalWater;
                    const available = row.currencies.availableWater;

                    return (
                      <Box sx={{ minWidth: 110 }}>
                        <Typography
                          sx={{
                            fontSize: '0.78125rem',
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {formatNumber(available)} / {formatNumber(total)}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={total > 0 ? (available / total) * 100 : 0}
                          sx={{ mt: 0.5, maxWidth: 110, height: 4 }}
                        />
                      </Box>
                    );
                  },
                },
                {
                  key: 'skills',
                  label: 'Skills',
                  align: 'right',
                  render: (row) => formatNumber(row.unlockedSkills.length),
                },
                {
                  key: 'open',
                  label: '',
                  align: 'right',
                  render: () => <ChevronRight size={15} color="#94A39A" />,
                },
              ]}
              emptyText={
                search || accountFilter !== 'all'
                  ? 'No users match the filters.'
                  : 'No users found.'
              }
            />
          </SectionCard>
        </Stack>
      ) : null}

      <Drawer
        anchor="right"
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUserId(null)}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 400 },
            boxSizing: 'border-box',
            bgcolor: 'background.paper',
            borderLeft: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {selectedUser ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box
              sx={{
                p: 2.25,
                color: '#F7FBF3',
                backgroundColor: brandColors.primaryDark,
              }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Typography
                  sx={{
                    color: 'rgba(245, 250, 242, 0.55)',
                    fontSize: '0.625rem',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                  }}
                >
                  Account detail
                </Typography>
                <IconButton
                  aria-label="Close account detail"
                  onClick={() => setSelectedUserId(null)}
                  size="small"
                  sx={{ color: 'rgba(245, 250, 242, 0.75)' }}
                >
                  <X size={16} />
                </IconButton>
              </Stack>
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ mt: 1, alignItems: 'center' }}
              >
                <UserAvatar username={selectedUser.username} size={44} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    noWrap
                    sx={{ color: '#F7FBF3', fontSize: '1.1rem', fontWeight: 600 }}
                  >
                    {selectedUser.username}
                  </Typography>
                  <Typography
                    noWrap
                    sx={{
                      mt: 0.125,
                      color: 'rgba(245, 250, 242, 0.58)',
                      fontSize: '0.75rem',
                    }}
                  >
                    {selectedUser.email ?? 'No email'}
                  </Typography>
                </Box>
              </Stack>
              <Stack
                direction="row"
                spacing={0.75}
                sx={{ mt: 1.25, flexWrap: 'wrap', gap: 0.5 }}
              >
                <Chip
                  size="small"
                  label={selectedUser.disabled ? 'Disabled' : 'Active'}
                  sx={{
                    color: selectedUser.disabled ? '#FFD8CE' : '#DCEBD9',
                    bgcolor: selectedUser.disabled
                      ? 'rgba(196, 87, 68, 0.18)'
                      : 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                />
                <Chip
                  size="small"
                  label={selectedUser.email ? 'Email on file' : 'No email'}
                  sx={{
                    color: '#CFE0EC',
                    bgcolor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                />
              </Stack>
            </Box>

            <Box sx={{ p: 2.25, overflowY: 'auto', flex: 1 }}>
              <Typography
                sx={{
                  fontSize: '0.625rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                }}
              >
                Water balance
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 1,
                  mt: 0.75,
                  mb: 2,
                }}
              >
                {[
                  { label: 'Available', value: selectedUser.currencies.availableWater },
                  { label: 'Total', value: selectedUser.currencies.totalWater },
                  { label: 'Used', value: selectedUser.currencies.usedWater },
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{
                      p: 1.25,
                      borderRadius: 1,
                      bgcolor: 'background.default',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography
                      sx={{ fontSize: '0.65625rem', color: 'text.secondary' }}
                    >
                      {item.label}
                    </Typography>
                    <Typography
                      sx={{
                        mt: 0.25,
                        fontSize: '1rem',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatNumber(item.value)}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Typography
                sx={{
                  fontSize: '0.625rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                }}
              >
                Identity and timeline
              </Typography>
              <Box sx={{ mt: 0.25 }}>
                <DetailRow label="Registered" value={formatDateTime(selectedUser.registeredAt)} />
                <DetailRow label="Created" value={formatDateTime(selectedUser.createdAt)} />
                <DetailRow label="Last login" value={formatDateTime(selectedUser.loggedInAt)} />
                <DetailRow label="Email updated" value={formatDateTime(selectedUser.emailUpdatedAt)} />
                <DetailRow
                  label="Password updated"
                  value={formatDateTime(selectedUser.passwordUpdatedAt)}
                />
                <DetailRow label="Disabled at" value={formatDateTime(selectedUser.disabledAt)} />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography
                sx={{
                  fontSize: '0.625rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                }}
              >
                Unlocked skills ({selectedUser.unlockedSkills.length})
              </Typography>
              <Stack
                direction="row"
                spacing={0.5}
                sx={{ mt: 0.75, flexWrap: 'wrap', gap: 0.5 }}
              >
                {selectedUser.unlockedSkills.length === 0 ? (
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                    No skills unlocked.
                  </Typography>
                ) : (
                  selectedUser.unlockedSkills.map((skill) => (
                    <Chip key={skill} label={skill} size="small" variant="outlined" />
                  ))
                )}
              </Stack>

              <Box
                sx={{
                  mt: 2.5,
                  p: 1.5,
                  borderRadius: 1,
                  bgcolor: 'background.default',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <Box>
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
                      Password
                    </Typography>
                    <Typography
                      sx={{
                        mt: 0.25,
                        fontSize: '0.6875rem',
                        color: 'text.secondary',
                        lineHeight: 1.45,
                      }}
                    >
                      Generate a new random password and save it to this account.
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    color="warning"
                    startIcon={<KeyRound size={14} />}
                    onClick={() => setResetTarget(selectedUser)}
                    sx={{ flexShrink: 0 }}
                  >
                    Reset
                  </Button>
                </Stack>
              </Box>
            </Box>
          </Box>
        ) : null}
      </Drawer>

      {resetTarget ? (
        <PasswordResetDialog
          user={resetTarget}
          open
          onClose={() => setResetTarget(null)}
        />
      ) : null}
    </>
  );
}
