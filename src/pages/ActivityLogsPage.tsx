import {
  Box,
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TablePagination,
  TextField,
} from '@mui/material';
import { ScrollText, Search, Users, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ActionBadge } from '../components/ActionBadge';
import { DataTable } from '../components/DataTable';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { UserAvatar } from '../components/UserAvatar';
import { SCORE_HISTORY_ACTIONS } from '../firebase/schema';
import { useActivityLogs } from '../hooks/queries';
import { formatDateTime, formatNumber, formatShortDate, utcDayRange } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import { prettyAction } from '../lib/labels';
import {
  filterActivityLogs,
  paginateItems,
  summarizeActivity,
} from '../services/analytics/activityAnalytics';
import type { ActivityLog } from '../types/models';

const KNOWN_ACTIONS = Object.values(SCORE_HISTORY_ACTIONS);
const EMPTY_ACTIVITY_LOGS: ActivityLog[] = [];

export function ActivityLogsPage() {
  const { data, error, refetch } = useActivityLogs();
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [username, setUsername] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const logs = data?.items ?? EMPTY_ACTIVITY_LOGS;
  const summary = useMemo(() => summarizeActivity(logs), [logs]);
  const actions = useMemo(
    () =>
      [
        ...new Set([
          ...KNOWN_ACTIONS,
          ...logs.map((log) => log.action).filter(Boolean),
        ]),
      ].sort((left, right) => left.localeCompare(right)),
    [logs],
  );
  const usernames = useMemo(
    () =>
      [...new Set(logs.map((log) => log.username).filter(Boolean))].sort(
        (left, right) => left.localeCompare(right),
      ),
    [logs],
  );
  const filteredLogs = useMemo(() => {
    const fromRange = from ? utcDayRange(from) : null;
    const toRange = to ? utcDayRange(to) : null;
    const toBoundary = toRange ? new Date(toRange.end.getTime() - 1) : null;

    return filterActivityLogs(logs, {
      action,
      username,
      search,
      from: fromRange?.start ?? null,
      to: toBoundary,
    });
  }, [action, from, logs, search, to, username]);
  const paginated = useMemo(
    () => paginateItems(filteredLogs, page, rowsPerPage),
    [filteredLogs, page, rowsPerPage],
  );
  const hasFilters = Boolean(search || action || username || from || to);
  const latestEvent = logs[0]?.occurredAt ?? null;

  function clearFilters() {
    setSearch('');
    setAction('');
    setUsername('');
    setFrom('');
    setTo('');
    setPage(0);
  }

  async function handleExport() {
    await exportWorkbook(exportFileName('activity-logs'), [
      {
        name: 'Activity logs',
        headers: ['When', 'User', 'Action', 'Description'],
        rows: filteredLogs.map((log) => [
          formatDateTime(log.occurredAt),
          log.username || '—',
          prettyAction(log.action) || '—',
          log.description || '—',
        ]),
        widths: [22, 18, 16, 60],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Activity logs"
        description="Activity trail from the game. Date filters use UTC; timestamps display in local time."
        actions={
          <ExportButton
            onExport={handleExport}
            disabled={!data || filteredLogs.length === 0}
          />
        }
      />

      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : null}

      {data?.truncated ? (
        <InlineNotice tone="warning">
          Some activity could not be loaded. Search and filters use the
          available records.
        </InlineNotice>
      ) : null}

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
            label="Total entries"
            value={formatNumber(logs.length)}
            helper="Newest entries first"
            icon={<ScrollText size={17} />}
            accent="#1B3B2C"
          />
          <StatCard
            label="Matching entries"
            value={formatNumber(filteredLogs.length)}
            helper="After current filters"
            icon={<Search size={17} />}
            accent="#4A7893"
          />
          <StatCard
            label="Tracked users"
            value={formatNumber(summary.uniqueUsers)}
            helper={`${formatNumber(summary.guestEvents)} guest app opens`}
            icon={<Users size={17} />}
            accent="#7461A3"
          />
          <StatCard
            label="Latest event"
            value={latestEvent ? formatShortDate(latestEvent) : '—'}
            helper={
              latestEvent
                ? `${latestEvent.getFullYear()} · newest recorded event`
                : 'No activity recorded yet'
            }
            icon={<Zap size={17} />}
            accent="#BF8E35"
          />
        </Box>

        <SectionCard
          title="Filters"
          description="Search descriptions or narrow by action, user, and UTC day."
          action={
            <Button size="small" onClick={clearFilters} disabled={!hasFilters}>
              Clear
            </Button>
          }
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: '2fr repeat(4, minmax(0, 1fr))',
              },
              gap: 1,
            }}
          >
            <TextField
              size="small"
              placeholder="Search user, action, or description"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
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
            <FormControl size="small">
              <InputLabel id="activity-action-label" shrink>
                Action
              </InputLabel>
              <Select
                labelId="activity-action-label"
                label="Action"
                value={action}
                displayEmpty
                renderValue={(selected) =>
                  selected ? prettyAction(String(selected)) : 'All actions'
                }
                onChange={(event) => {
                  setAction(event.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">All actions</MenuItem>
                {actions.map((name) => (
                  <MenuItem key={name} value={name}>
                    {prettyAction(name)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel id="activity-user-label" shrink>
                Username
              </InputLabel>
              <Select
                labelId="activity-user-label"
                label="Username"
                value={username}
                displayEmpty
                renderValue={(selected) =>
                  selected ? String(selected) : 'All usernames'
                }
                onChange={(event) => {
                  setUsername(event.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">All usernames</MenuItem>
                {usernames.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="From (UTC)"
              type="date"
              size="small"
              value={from}
              slotProps={{ inputLabel: { shrink: true } }}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(0);
              }}
            />
            <TextField
              label="To (UTC)"
              type="date"
              size="small"
              value={to}
              slotProps={{ inputLabel: { shrink: true } }}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(0);
              }}
            />
          </Box>
        </SectionCard>

        <SectionCard
          title="Log entries"
          description={`Showing ${formatNumber(paginated.items.length)} of ${formatNumber(filteredLogs.length)} filtered entries (${formatNumber(logs.length)} total).`}
          contentSx={{ pb: 0 }}
        >
          {!data && !error ? (
            <LoadingState label="Loading activity logs…" />
          ) : null}
          {data ? (
            <>
              <DataTable<ActivityLog>
                rows={paginated.items}
                getRowKey={(row) => row.id}
                columns={[
                  {
                    key: 'when',
                    label: 'When',
                    render: (row) => formatDateTime(row.occurredAt),
                    cellSx: { whiteSpace: 'nowrap' },
                  },
                  {
                    key: 'user',
                    label: 'User',
                    render: (row) => (
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ alignItems: 'center' }}
                      >
                        <UserAvatar username={row.username} size={24} />
                        <span>{row.username || '—'}</span>
                      </Stack>
                    ),
                  },
                  {
                    key: 'action',
                    label: 'Action',
                    render: (row) => <ActionBadge action={row.action} />,
                  },
                  {
                    key: 'description',
                    label: 'Description',
                    render: (row) => row.description || '—',
                    cellSx: { minWidth: 320, lineHeight: 1.5 },
                  },
                ]}
                emptyText={
                  hasFilters
                    ? 'No activity logs match the current filters.'
                    : 'No activity logs found.'
                }
              />
              <TablePagination
                component="div"
                count={filteredLogs.length}
                page={paginated.page}
                onPageChange={(_, nextPage) => setPage(nextPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50, 100]}
                sx={{ mx: -2 }}
              />
            </>
          ) : null}
        </SectionCard>
      </Stack>
    </>
  );
}
