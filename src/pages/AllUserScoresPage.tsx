import {
  Box,
  Button,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

import { DataTable } from '../components/DataTable';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { UserAvatar } from '../components/UserAvatar';
import {
  DUNGEON_LABELS,
  SCORE_HISTORY_LIMITATION,
} from '../firebase/schema';
import { usePlayerPoints, useUsers } from '../hooks/queries';
import { useChartTheme } from '../lib/chartColors';
import { formatNumber } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import {
  buildScoreboardRows,
  getBestDungeon,
  type ScoreboardRow,
} from '../services/analytics/pointsAnalytics';
import { DUNGEON_NUMBERS, type DungeonNumber } from '../types/models';

type ScoreSort = 'total' | DungeonNumber;
type SortDirection = 'asc' | 'desc';

function AccountStatus({ row }: { row: ScoreboardRow }) {
  const theme = useTheme();
  const color = !row.hasAccount
    ? theme.palette.text.disabled
    : row.disabled
      ? theme.palette.error.main
      : theme.palette.success.main;

  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: color,
          flexShrink: 0,
        }}
      />
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
        {!row.hasAccount
          ? 'No account'
          : row.disabled
            ? 'Disabled'
            : 'Active'}
      </Typography>
    </Stack>
  );
}

export function AllUserScoresPage() {
  const theme = useTheme();
  const chart = useChartTheme();
  const pointsQuery = usePlayerPoints();
  const usersQuery = useUsers();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<ScoreSort>('total');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const scoreboard = useMemo(() => {
    if (!pointsQuery.data || !usersQuery.data) {
      return [];
    }

    return buildScoreboardRows(pointsQuery.data.items, usersQuery.data);
  }, [pointsQuery.data, usersQuery.data]);

  const podium = useMemo(
    () => scoreboard.filter((row) => row.totalBestScore > 0).slice(0, 3),
    [scoreboard],
  );

  const sortedRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const direction = sortDirection === 'desc' ? -1 : 1;

    return scoreboard
      .filter((row) => row.username.toLowerCase().includes(query))
      .slice()
      .sort((left, right) => {
        const leftValue =
          sortBy === 'total' ? left.totalBestScore : left.dungeonBestScores[sortBy];
        const rightValue =
          sortBy === 'total' ? right.totalBestScore : right.dungeonBestScores[sortBy];

        return (
          (leftValue - rightValue) * direction ||
          left.username.localeCompare(right.username, undefined, {
            sensitivity: 'base',
            numeric: true,
          })
        );
      });
  }, [scoreboard, sortBy, sortDirection, search]);

  const rankByUsername = useMemo(
    () =>
      new Map(
        sortedRows.map((row, index) => [row.username, index + 1] as const),
      ),
    [sortedRows],
  );

  const error = pointsQuery.error ?? usersQuery.error;

  async function refresh() {
    await Promise.all([pointsQuery.refetch(), usersQuery.refetch()]);
  }

  async function handleExport() {
    await exportWorkbook(exportFileName('all-users-scores'), [
      {
        name: "All users' scores",
        headers: [
          'Rank',
          'Player',
          ...DUNGEON_NUMBERS.map((dungeon) => DUNGEON_LABELS[dungeon]),
          'Total best',
          'Account',
        ],
        rows: sortedRows.map((row, index) => [
          index + 1,
          row.username,
          ...DUNGEON_NUMBERS.map((dungeon) => row.dungeonBestScores[dungeon]),
          row.totalBestScore,
          !row.hasAccount ? 'No account' : row.disabled ? 'Disabled' : 'Active',
        ]),
        widths: [8, 24, 12, 12, 12, 12, 12, 14, 14],
      },
    ]);
  }

  const totalHeaderBg = alpha(
    theme.palette.primary.main,
    theme.palette.mode === 'dark' ? 0.08 : 0.06,
  );
  const totalCellBg = alpha(
    theme.palette.primary.main,
    theme.palette.mode === 'dark' ? 0.035 : 0.025,
  );

  return (
    <>
      <PageHeader
        title="All users' scores"
        description="Personal bests per dungeon for every player."
        actions={
          <ExportButton
            onExport={handleExport}
            disabled={sortedRows.length === 0}
          />
        }
      />

      <InlineNotice sx={{ mb: 1.5 }}>
        <strong>Best scores only.</strong> {SCORE_HISTORY_LIMITATION}
      </InlineNotice>

      {error ? <ErrorState error={error} onRetry={() => void refresh()} /> : null}

      {pointsQuery.data?.truncated ? (
        <InlineNotice tone="warning" sx={{ mb: 1.5 }}>
          Some score records could not be loaded; some players may be missing.
        </InlineNotice>
      ) : null}

      {pointsQuery.isPending || usersQuery.isPending ? (
        <LoadingState label="Loading score data…" />
      ) : null}

      {!pointsQuery.isPending &&
      !usersQuery.isPending &&
      scoreboard.length === 0 &&
      !error ? (
        <InlineNotice>No score records were found.</InlineNotice>
      ) : null}

      {scoreboard.length > 0 ? (
        <Stack spacing={1.5}>
          {podium.length > 0 ? (
            <SectionCard
              title="Top performers"
              description="The top three by the sum of personal bests across all five dungeons."
            >
              <Stack divider={<Divider flexItem />}>
                {podium.map((row, index) => {
                  const style = {
                    accent: chart.rarityColor(2 - index),
                    border: alpha(chart.rarityColor(2 - index), 0.38),
                    background:
                      index === 0
                        ? alpha(chart.rarityColor(2), 0.055)
                        : 'transparent',
                  };
                  const bestDungeon = getBestDungeon(row.dungeonBestScores);

                  return (
                    <Stack
                      key={row.username}
                      direction="row"
                      spacing={1.25}
                      sx={{
                        alignItems: 'center',
                        px: 1,
                        py: 1.1,
                        borderRadius: 1,
                        bgcolor: style.background,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'grid',
                          placeItems: 'center',
                          width: 22,
                          height: 22,
                          flexShrink: 0,
                          borderRadius: 1,
                          border: `1px solid ${style.border}`,
                          color: style.accent,
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {index + 1}
                      </Box>
                      <UserAvatar username={row.username} size={28} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          noWrap
                          sx={{ fontSize: '0.8125rem', fontWeight: 600 }}
                        >
                          {row.username}
                        </Typography>
                        <Typography
                          noWrap
                          sx={{ mt: 0.125, fontSize: '0.6875rem', color: 'text.secondary' }}
                        >
                          {bestDungeon
                            ? `Best in ${DUNGEON_LABELS[bestDungeon.dungeon]} · ${formatNumber(bestDungeon.score)}`
                            : 'No dungeon bests yet'}
                        </Typography>
                      </Box>
                      <Typography
                        sx={{
                          flexShrink: 0,
                          fontSize: '1rem',
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {formatNumber(row.totalBestScore)}
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </SectionCard>
          ) : null}

          <SectionCard
            title="Scoreboard"
            description={`${formatNumber(scoreboard.length)} player score records`}
          >
            <Stack
              direction={{ xs: 'column', lg: 'row' }}
              spacing={1}
              sx={{
                alignItems: { xs: 'stretch', lg: 'center' },
                justifyContent: 'space-between',
                mb: 1.5,
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
              >
                <TextField
                  size="small"
                  placeholder="Search players"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  sx={{ width: { xs: '100%', sm: 240 } }}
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
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: 'center',
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  <FormControl size="small" sx={{ flex: 1, minWidth: 150 }}>
                    <InputLabel id="score-sort-label">Sort by</InputLabel>
                    <Select
                      labelId="score-sort-label"
                      label="Sort by"
                      value={sortBy}
                      onChange={(event) =>
                        setSortBy(event.target.value as ScoreSort)
                      }
                    >
                      <MenuItem value="total">Total best</MenuItem>
                      {DUNGEON_NUMBERS.map((dungeon) => (
                        <MenuItem key={dungeon} value={dungeon}>
                          {DUNGEON_LABELS[dungeon]}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Tooltip
                    title={
                      sortDirection === 'desc'
                        ? 'Sorted highest first'
                        : 'Sorted lowest first'
                    }
                  >
                    <IconButton
                      aria-label="Toggle sort direction"
                      onClick={() =>
                        setSortDirection((direction) =>
                          direction === 'desc' ? 'asc' : 'desc',
                        )
                      }
                      sx={{
                        flexShrink: 0,
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                      }}
                    >
                      {sortDirection === 'desc' ? (
                        <ArrowDown size={15} />
                      ) : (
                        <ArrowUp size={15} />
                      )}
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>

              <Typography
                sx={{
                  fontSize: '0.75rem',
                  color: 'text.secondary',
                  whiteSpace: 'nowrap',
                }}
              >
                {formatNumber(sortedRows.length)} shown
              </Typography>
            </Stack>

            <DataTable<ScoreboardRow>
              rows={sortedRows}
              getRowKey={(row) => row.username}
              emptyText={
                search
                  ? 'No players match this search.'
                  : 'No score records found.'
              }
              columns={[
                {
                  key: 'rank',
                  label: '#',
                  render: (row) => (
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '0.6875rem',
                        color: 'text.secondary',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {String(rankByUsername.get(row.username) ?? 0).padStart(2, '0')}
                    </Typography>
                  ),
                  headerSx: { width: 42 },
                  cellSx: { width: 42 },
                },
                {
                  key: 'user',
                  label: 'User',
                  render: (row) => (
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <UserAvatar username={row.username} size={26} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          noWrap
                          sx={{ fontSize: '0.78125rem', fontWeight: 600 }}
                        >
                          {row.username}
                        </Typography>
                        {!row.hasPoints ? (
                          <Typography
                            sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}
                          >
                            No score record
                          </Typography>
                        ) : null}
                      </Box>
                    </Stack>
                  ),
                  cellSx: { minWidth: 160 },
                },
                ...DUNGEON_NUMBERS.map((dungeon) => ({
                  key: `dungeon-${dungeon}`,
                  label: `D${dungeon}`,
                  align: 'right' as const,
                  render: (row: ScoreboardRow) => (
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '0.78125rem',
                        color:
                          row.dungeonBestScores[dungeon] === 0
                            ? 'text.disabled'
                            : 'text.primary',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatNumber(row.dungeonBestScores[dungeon])}
                    </Typography>
                  ),
                })),
                {
                  key: 'total',
                  label: 'Total best',
                  align: 'right',
                  headerSx: {
                    borderLeft: '1px solid',
                    borderLeftColor: 'divider',
                    bgcolor: totalHeaderBg,
                  },
                  cellSx: {
                    borderLeft: '1px solid',
                    borderLeftColor: 'divider',
                    bgcolor: totalCellBg,
                  },
                  render: (row) => (
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: 'primary.main',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatNumber(row.totalBestScore)}
                    </Typography>
                  ),
                },
                {
                  key: 'account',
                  label: 'Account',
                  render: (row) => <AccountStatus row={row} />,
                },
                {
                  key: 'action',
                  label: '',
                  align: 'right',
                  render: (row) => (
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/game/scores?user=${encodeURIComponent(row.username)}`}
                      endIcon={<ArrowUpRight size={13} />}
                      sx={{ color: 'text.secondary' }}
                    >
                      View
                    </Button>
                  ),
                },
              ]}
            />
          </SectionCard>
        </Stack>
      ) : null}
    </>
  );
}
