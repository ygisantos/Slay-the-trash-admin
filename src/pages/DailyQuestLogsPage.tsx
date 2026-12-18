import {
  Box,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ScrollText,
  Trophy,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { ActivityFeed } from '../components/ActivityFeed';
import { DataTable } from '../components/DataTable';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { UserAvatar } from '../components/UserAvatar';
import { SCORE_HISTORY_ACTIONS } from '../firebase/schema';
import {
  useActivityLogs,
  useDailyQuestProgress,
  useDailyQuestSets,
} from '../hooks/queries';
import { useChartTheme } from '../lib/chartColors';
import { formatDateTime, formatNumber } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import {
  filterActivityLogs,
  filterActivityLogsByUtcDay,
} from '../services/analytics/activityAnalytics';
import {
  buildQuestProgressRows,
  summarizeQuestDefinitions,
  summarizeQuestProgress,
  type DailyQuestProgressRow,
} from '../services/analytics/dailyQuestAnalytics';
import type { DailyQuestSet } from '../types/models';

const EMPTY_DAILY_QUEST_SETS: DailyQuestSet[] = [];

export function DailyQuestLogsPage() {
  const chart = useChartTheme();
  const setsQuery = useDailyQuestSets();
  const logsQuery = useActivityLogs();
  const [selectedDate, setSelectedDate] = useState('');

  const sets = setsQuery.data?.items ?? EMPTY_DAILY_QUEST_SETS;
  const effectiveDate = selectedDate || sets[0]?.date || '';
  const selectedIndex = sets.findIndex((set) => set.date === effectiveDate);
  const selectedSet =
    sets.find((set) => set.date === effectiveDate) ?? sets[0] ?? null;
  const olderSet =
    selectedIndex >= 0 ? sets[selectedIndex + 1] ?? null : null;
  const newerSet = selectedIndex > 0 ? sets[selectedIndex - 1] ?? null : null;

  const progressQuery = useDailyQuestProgress(effectiveDate);
  const progressRows = useMemo(
    () => buildQuestProgressRows(selectedSet, progressQuery.data?.items ?? []),
    [progressQuery.data, selectedSet],
  );
  const progressSummary = useMemo(
    () => summarizeQuestProgress(progressRows),
    [progressRows],
  );
  const definitionSummaries = useMemo(
    () => summarizeQuestDefinitions(selectedSet, progressRows),
    [progressRows, selectedSet],
  );
  const seenTypesByUser = useMemo(
    () =>
      new Map(
        (progressQuery.data?.items ?? []).map((item) => [
          item.username,
          item.seenTypes,
        ]),
      ),
    [progressQuery.data],
  );

  const dailyActivity = useMemo(() => {
    if (!effectiveDate || !logsQuery.data) {
      return [];
    }

    const dailyLogs = filterActivityLogs(logsQuery.data.items, {
      action: SCORE_HISTORY_ACTIONS.dailyQuest,
    });

    return filterActivityLogsByUtcDay(dailyLogs, effectiveDate);
  }, [effectiveDate, logsQuery.data]);

  const error = setsQuery.error ?? progressQuery.error ?? logsQuery.error;

  async function refresh() {
    await Promise.all([
      setsQuery.refetch(),
      logsQuery.refetch(),
      effectiveDate ? progressQuery.refetch() : Promise.resolve(),
    ]);
  }

  async function handleExport() {
    if (!selectedSet) {
      return;
    }

    await exportWorkbook(exportFileName(`daily-quests-${effectiveDate}`), [
      {
        name: 'Quest definitions',
        headers: [
          'Quest',
          'Title',
          'Target',
          'Waste type',
          'Players',
          'Completed',
          'Rewarded',
          'Total progress',
        ],
        rows: definitionSummaries.map((summary) => [
          summary.questNumber,
          summary.title || `Quest ${summary.questNumber}`,
          summary.target,
          summary.wasteType ?? 'Any item',
          summary.players,
          summary.completed,
          summary.rewarded,
          summary.totalProgress,
        ]),
        widths: [8, 38, 10, 16, 10, 12, 12, 16],
      },
      {
        name: 'Player progress',
        headers: [
          'Player',
          'Quest',
          'Progress',
          'Target',
          'Completed',
          'Rewarded',
          'Types seen',
        ],
        rows: progressRows.map((row) => [
          row.username,
          `${row.questNumber}. ${row.title}`,
          row.progress,
          row.target,
          row.completed ? 'Yes' : 'No',
          row.rewarded ? 'Yes' : 'No',
          (seenTypesByUser.get(row.username) ?? []).join(', ') || '—',
        ]),
        widths: [22, 42, 10, 10, 12, 12, 24],
      },
      {
        name: 'Daily quest activity',
        headers: ['When', 'User', 'Description'],
        rows: dailyActivity.map((log) => [
          formatDateTime(log.occurredAt),
          log.username || '—',
          log.description || '—',
        ]),
        widths: [22, 18, 60],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Daily quests"
        description="Quest definitions, per-player progress, and activity. Dates use UTC."
        actions={
          <ExportButton onExport={handleExport} disabled={!selectedSet} />
        }
      />

      {error ? <ErrorState error={error} onRetry={() => void refresh()} /> : null}

      {setsQuery.data?.truncated ||
      progressQuery.data?.truncated ||
      logsQuery.data?.truncated ? (
        <InlineNotice tone="warning">
          Some records could not be loaded; this view may be incomplete.
        </InlineNotice>
      ) : null}

      {setsQuery.isPending ? (
        <LoadingState label="Loading daily quest dates…" />
      ) : null}

      {!setsQuery.isPending && sets.length === 0 && !error ? (
        <InlineNotice>No daily quests were found.</InlineNotice>
      ) : null}

      {sets.length > 0 ? (
        <Stack spacing={1.5}>
          <SectionCard
            title="Quest day"
            description={`${formatNumber(sets.length)} quest days available. Dates use UTC.`}
          >
            <Stack
              direction="row"
              spacing={0.75}
              sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.75 }}
            >
              <Tooltip title="Older quest day">
                <span>
                  <IconButton
                    aria-label="Older quest day"
                    onClick={() => olderSet && setSelectedDate(olderSet.date)}
                    disabled={!olderSet}
                    size="small"
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                    }}
                  >
                    <ChevronLeft size={16} />
                  </IconButton>
                </span>
              </Tooltip>
              <FormControl size="small" sx={{ minWidth: 190 }}>
                <InputLabel id="quest-date-label">Quest date (UTC)</InputLabel>
                <Select
                  labelId="quest-date-label"
                  label="Quest date (UTC)"
                  value={effectiveDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                >
                  {sets.map((set) => (
                    <MenuItem key={set.date} value={set.date}>
                      {set.date}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Tooltip title="Newer quest day">
                <span>
                  <IconButton
                    aria-label="Newer quest day"
                    onClick={() => newerSet && setSelectedDate(newerSet.date)}
                    disabled={!newerSet}
                    size="small"
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                    }}
                  >
                    <ChevronRight size={16} />
                  </IconButton>
                </span>
              </Tooltip>
              <Typography
                sx={{ ml: { sm: 0.75 }, fontSize: '0.75rem', color: 'text.secondary' }}
              >
                {definitionSummaries.length > 0
                  ? `${definitionSummaries.length} quest definitions`
                  : 'No quest definitions'}
              </Typography>
            </Stack>
          </SectionCard>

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
              label="Players with progress"
              value={formatNumber(progressSummary.users)}
              helper="Players with progress on this date"
              icon={<Users size={17} />}
              accent="#1B3B2C"
            />
            <StatCard
              label="Quest completions"
              value={formatNumber(progressSummary.completedQuests)}
              helper={`Out of ${formatNumber(progressSummary.totalRows)} player-quest combinations`}
              icon={<CircleCheck size={17} />}
              accent="#4A7893"
            />
            <StatCard
              label="Quests rewarded"
              value={formatNumber(progressSummary.rewardedQuests)}
              helper="Rewards collected"
              icon={<Trophy size={17} />}
              accent="#BF8E35"
            />
            <StatCard
              label="Daily quest events"
              value={formatNumber(dailyActivity.length)}
              helper="Activity entries for this UTC date"
              icon={<ScrollText size={17} />}
              accent="#7461A3"
            />
          </Box>

          <SectionCard
            title={`Quest definitions · ${effectiveDate}`}
            description="Daily objectives for the selected date."
          >
            {definitionSummaries.length === 0 ? (
              <EmptyState title="No quest definitions found for this date." />
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(3, minmax(0, 1fr))',
                    xl: 'repeat(5, minmax(0, 1fr))',
                  },
                  gap: 1,
                }}
              >
                {definitionSummaries.map((summary, index) => {
                  const accent = chart.colorFromPalette(index);
                  const completionRate =
                    summary.players > 0
                      ? (summary.completed / summary.players) * 100
                      : 0;

                  return (
                    <Box
                      key={summary.questNumber}
                      sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderLeft: `2px solid ${accent}`,
                        borderRadius: 1,
                        bgcolor: 'background.default',
                      }}
                    >
                      <Stack
                        direction="row"
                        sx={{
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'grid',
                            placeItems: 'center',
                            width: 24,
                            height: 24,
                            borderRadius: 1,
                            bgcolor: `${accent}14`,
                            color: accent,
                            fontSize: '0.6875rem',
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {summary.questNumber}
                        </Box>
                        <Chip
                          size="small"
                          label={
                            summary.players > 0
                              ? `${summary.completed}/${summary.players} complete`
                              : 'No players'
                          }
                          variant="outlined"
                        />
                      </Stack>
                      <Typography
                        sx={{
                          mt: 1.25,
                          minHeight: { md: 36 },
                          fontSize: '0.78125rem',
                          fontWeight: 600,
                          lineHeight: 1.4,
                        }}
                      >
                        {summary.title || `Quest ${summary.questNumber}`}
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}
                      >
                        <Chip
                          size="small"
                          label={`Target ${formatNumber(summary.target)}`}
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={summary.wasteType ?? 'Any item'}
                          sx={{
                            bgcolor: `${accent}10`,
                            color: accent,
                            border: `1px solid ${accent}2A`,
                          }}
                        />
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={completionRate}
                        sx={{
                          mt: 1.25,
                          '& .MuiLinearProgress-bar': { backgroundColor: accent },
                        }}
                      />
                      <Typography
                        sx={{
                          display: 'block',
                          mt: 0.5,
                          fontSize: '0.6875rem',
                          color: 'text.secondary',
                        }}
                      >
                        {summary.players === 0
                          ? 'No player progress yet'
                          : `${summary.completed} completed · ${summary.rewarded} rewarded`}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            )}
          </SectionCard>

          <SectionCard
            title="Player progress"
            description="One row per player per quest for the selected date."
          >
            {progressQuery.isPending ? (
              <LoadingState label="Loading player progress…" />
            ) : (
              <DataTable<DailyQuestProgressRow>
                rows={progressRows}
                getRowKey={(row) => `${row.username}-${row.questNumber}`}
                columns={[
                  {
                    key: 'user',
                    label: 'User',
                    render: (row) => {
                      const seenTypes = seenTypesByUser.get(row.username) ?? [];

                      return (
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: 'center' }}
                        >
                          <UserAvatar username={row.username} size={26} />
                          <Box>
                            <Typography
                              sx={{ fontSize: '0.78125rem', fontWeight: 600 }}
                            >
                              {row.username}
                            </Typography>
                            {seenTypes.length > 0 ? (
                              <Typography
                                sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}
                              >
                                Seen: {seenTypes.join(', ')}
                              </Typography>
                            ) : null}
                          </Box>
                        </Stack>
                      );
                    },
                  },
                  {
                    key: 'quest',
                    label: 'Quest',
                    render: (row) => `${row.questNumber}. ${row.title}`,
                    cellSx: { minWidth: 230, lineHeight: 1.45 },
                  },
                  {
                    key: 'progress',
                    label: 'Progress',
                    cellSx: { minWidth: 170 },
                    render: (row) => {
                      const percent =
                        row.target > 0
                          ? Math.min(100, (row.progress / row.target) * 100)
                          : 0;

                      return (
                        <Box>
                          <Typography
                            sx={{
                              fontSize: '0.78125rem',
                              fontWeight: 600,
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {formatNumber(row.progress)} / {formatNumber(row.target)}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={percent}
                            sx={{
                              mt: 0.5,
                              maxWidth: 150,
                              height: 4,
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: row.completed
                                  ? chart.palette[0]
                                  : chart.palette[4],
                              },
                            }}
                          />
                        </Box>
                      );
                    },
                  },
                  {
                    key: 'completed',
                    label: 'Completed',
                    render: (row) => (
                      <Chip
                        size="small"
                        label={row.completed ? 'Yes' : 'No'}
                        color={row.completed ? 'success' : 'default'}
                        variant="outlined"
                      />
                    ),
                  },
                  {
                    key: 'rewarded',
                    label: 'Rewarded',
                    render: (row) => (
                      <Chip
                        size="small"
                        label={row.rewarded ? 'Yes' : 'No'}
                        color={row.rewarded ? 'info' : 'default'}
                        variant="outlined"
                      />
                    ),
                  },
                ]}
                emptyText="No player progress for this date."
              />
            )}
          </SectionCard>

          <SectionCard
            title="Daily quest activity"
            description="Daily quest activity recorded on the selected UTC date."
          >
            {logsQuery.isPending ? (
              <LoadingState label="Loading activity logs…" />
            ) : (
              <ActivityFeed
                logs={dailyActivity}
                showAction={false}
                emptyText="No daily quest activity for this date."
              />
            )}
          </SectionCard>
        </Stack>
      ) : null}
    </>
  );
}
