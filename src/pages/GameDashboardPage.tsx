import { Box, Button, Stack } from '@mui/material';
import {
  ArrowUpRight,
  Droplets,
  Layers3,
  ListChecks,
  ScrollText,
  Trash2,
  Users,
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

import { ActivityFeed } from '../components/ActivityFeed';
import { ActivityTrendChart } from '../components/charts/ActivityTrendChart';
import { DonutBreakdown } from '../components/charts/DonutBreakdown';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { LeaderboardList } from '../components/LeaderboardList';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { useDashboardData } from '../hooks/queries';
import { useChartTheme } from '../lib/chartColors';
import { formatDateTime, formatNumber } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import { prettyAction } from '../lib/labels';

export function GameDashboardPage() {
  const { data, isLoading, error, truncated, refetch } = useDashboardData();
  const chart = useChartTheme();

  const actionMix = (data?.activitySummary.byAction ?? []).map((entry) => ({
    label: prettyAction(entry.label),
    value: entry.count,
    color: chart.actionColor(entry.label),
  }));

  async function handleExport() {
    if (!data) {
      return;
    }

    await exportWorkbook(exportFileName('game-dashboard'), [
      {
        name: 'Overview',
        headers: ['Metric', 'Value'],
        rows: [
          ['Registered players', data.stats.players],
          ['Disabled players', data.stats.disabledPlayers],
          ['Tracked activity users', data.stats.trackedPlayers],
          ['Guest opens', data.stats.guestEvents],
          ['Activity events', data.stats.activityEvents],
          ['Trash scans recorded', data.stats.totalTrashScans],
          ['Daily rewards claimed', data.stats.dailyRewards],
          ['Card copies collected', data.stats.cardCopies],
          ['Unique cards', data.stats.uniqueCardEntries],
          ['Daily quest days', data.stats.dailyQuestDays],
          ['Players with a best score', data.stats.playersWithScores],
        ],
        widths: [30, 18],
      },
      {
        name: 'Activity by day',
        headers: ['UTC date', 'Events'],
        rows: data.activitySummary.byDay.map((entry) => [
          entry.date,
          entry.count,
        ]),
        widths: [16, 14],
      },
      {
        name: 'Top scores',
        headers: ['Rank', 'Player', 'Total best'],
        rows: data.topScores.map((row, index) => [
          index + 1,
          row.username,
          row.totalBestScore,
        ]),
        widths: [8, 24, 14],
      },
      {
        name: 'Recent activity',
        headers: ['When', 'User', 'Action', 'Description'],
        rows: data.recentActivity.map((log) => [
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
        title="Game dashboard"
        description="Overview of players, activity, scans, rewards, cards, and personal-best scores."
        actions={<ExportButton onExport={handleExport} disabled={!data} />}
      />

      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : null}

      {truncated ? (
        <InlineNotice tone="warning">
          Some records could not be loaded. Figures below use the available
          data.
        </InlineNotice>
      ) : null}

      {isLoading && !data ? <LoadingState label="Loading dashboard…" /> : null}

      {data ? (
        <Stack spacing={1.5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <StatCard
              label="Registered players"
              value={formatNumber(data.stats.players)}
              helper={`${formatNumber(data.stats.disabledPlayers)} disabled`}
              icon={<Users size={17} />}
              accent="#1B3B2C"
            />
            <StatCard
              label="Activity events"
              value={formatNumber(data.stats.activityEvents)}
              helper={`${formatNumber(data.stats.trackedPlayers)} tracked users · ${formatNumber(data.stats.guestEvents)} guest opens`}
              icon={<ScrollText size={17} />}
              accent="#4A7893"
            />
            <StatCard
              label="Trash scans recorded"
              value={formatNumber(data.stats.totalTrashScans)}
              helper={`${formatNumber(data.stats.playersWithScores)} players have a best score`}
              icon={<Trash2 size={17} />}
              accent="#C15A46"
            />
            <StatCard
              label="Daily rewards claimed"
              value={formatNumber(data.stats.dailyRewards)}
              helper="Total daily rewards claimed"
              icon={<Droplets size={17} />}
              accent="#BF8E35"
            />
            <StatCard
              label="Card copies collected"
              value={formatNumber(data.stats.cardCopies)}
              helper={`${formatNumber(data.stats.uniqueCardEntries)} unique cards`}
              icon={<Layers3 size={17} />}
              accent="#7461A3"
            />
            <StatCard
              label="Daily quest days"
              value={formatNumber(data.stats.dailyQuestDays)}
              helper="Quest days available"
              icon={<ListChecks size={17} />}
              accent="#7E9F2C"
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: 'minmax(0, 1.55fr) minmax(0, 1fr)',
              },
              gap: 1.5,
            }}
          >
            <SectionCard
              title="Activity trend"
              description="Activity across the last 14 observed UTC days."
              sx={{ height: '100%' }}
            >
              <ActivityTrendChart data={data.activitySummary.byDay} days={14} />
            </SectionCard>

            <SectionCard
              title="Activity mix"
              description="Share of events by action."
              sx={{ height: '100%' }}
            >
              <DonutBreakdown data={actionMix} centerLabel="events" />
            </SectionCard>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: 'minmax(0, 1.05fr) minmax(0, 1fr)',
              },
              gap: 1.5,
            }}
          >
            <SectionCard
              title="Recent activity"
              description="Newest entries; timestamps use your local timezone."
              action={
                <Button
                  component={RouterLink}
                  to="/activity-logs"
                  size="small"
                  endIcon={<ArrowUpRight size={13} />}
                  sx={{ color: 'text.secondary' }}
                >
                  All logs
                </Button>
              }
              sx={{ height: '100%' }}
            >
              <ActivityFeed logs={data.recentActivity} maxItems={6} />
            </SectionCard>

            <SectionCard
              title="Top recorded scores"
              description="Ranked by the sum of personal bests across dungeons 1–5."
              action={
                <Button
                  component={RouterLink}
                  to="/game/scores/all-users"
                  size="small"
                  endIcon={<ArrowUpRight size={13} />}
                  sx={{ color: 'text.secondary' }}
                >
                  All scores
                </Button>
              }
              sx={{ height: '100%' }}
            >
              <LeaderboardList rows={data.topScores} maxItems={5} />
            </SectionCard>
          </Box>
        </Stack>
      ) : null}
    </>
  );
}
