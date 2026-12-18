import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Stack,
  Typography,
} from '@mui/material';
import {
  ChartLine,
  ChartNoAxesColumn,
  ChevronDown,
  Droplets,
  Layers3,
  Trash2,
  Users,
} from 'lucide-react';
import { useMemo } from 'react';

import { ActionBadge } from '../components/ActionBadge';
import { ActivityTrendChart } from '../components/charts/ActivityTrendChart';
import { DonutBreakdown } from '../components/charts/DonutBreakdown';
import { HorizontalBarChart } from '../components/charts/HorizontalBarChart';
import { HourlyActivityChart } from '../components/charts/HourlyActivityChart';
import { DataTable } from '../components/DataTable';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import {
  useActivityLogs,
  useCardCollections,
  usePlayerPoints,
} from '../hooks/queries';
import { useChartTheme } from '../lib/chartColors';
import { formatDateTime, formatNumber, formatPercent } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import { prettyAction } from '../lib/labels';
import { summarizeActivity } from '../services/analytics/activityAnalytics';
import { summarizeCardCollections } from '../services/analytics/cardAnalytics';
import { summarizeScanStats } from '../services/analytics/pointsAnalytics';

export function UsageFrequencyPage() {
  const chart = useChartTheme();
  const activityQuery = useActivityLogs();
  const pointsQuery = usePlayerPoints();
  const cardsQuery = useCardCollections();

  const activitySummary = useMemo(
    () => summarizeActivity(activityQuery.data?.items ?? []),
    [activityQuery.data],
  );
  const scanSummary = useMemo(
    () => summarizeScanStats(pointsQuery.data?.items ?? []),
    [pointsQuery.data],
  );
  const cardSummary = useMemo(
    () => summarizeCardCollections(cardsQuery.data?.items ?? []),
    [cardsQuery.data],
  );

  const error =
    activityQuery.error ?? pointsQuery.error ?? cardsQuery.error;
  const isLoading =
    activityQuery.isPending || pointsQuery.isPending || cardsQuery.isPending;
  const trackedEvents =
    activitySummary.totalEvents - activitySummary.guestEvents;
  const eventsPerTrackedUser =
    activitySummary.uniqueUsers > 0
      ? trackedEvents / activitySummary.uniqueUsers
      : 0;

  const actionMix = activitySummary.byAction.map((entry) => ({
    label: prettyAction(entry.label),
    value: entry.count,
    color: chart.actionColor(entry.label),
  }));
  const topUserBars = activitySummary.byUser
    .filter((entry) => entry.username !== 'guest')
    .slice(0, 8)
    .map((entry, index) => ({
      label: entry.username,
      value: entry.count,
      color: chart.colorFromPalette(index),
    }));
  const scanCategoryBars = [
    {
      label: 'Recyclable',
      value: scanSummary.recycledTrash,
      color: chart.scanCategoryColors.recycled,
    },
    {
      label: 'Non-bio',
      value: scanSummary.nonBioTrash,
      color: chart.scanCategoryColors.nonBio,
    },
    {
      label: 'Bio',
      value: scanSummary.bioTrash,
      color: chart.scanCategoryColors.bio,
    },
  ];
  const cardTypeData = Object.entries(cardSummary.byType).map(
    ([type, count]) => ({
      label:
        type === 'e-waste'
          ? 'E-waste'
          : type.charAt(0).toUpperCase() + type.slice(1),
      value: count,
      color: chart.cardTypeColor(type),
    }),
  );
  const scanRows = [
    { label: 'Total trash scans', value: scanSummary.totalTrashScans },
    { label: 'Recyclable scans', value: scanSummary.recycledTrash },
    { label: 'Non-biodegradable scans', value: scanSummary.nonBioTrash },
    { label: 'Biodegradable scans', value: scanSummary.bioTrash },
    { label: 'Daily rewards claimed', value: scanSummary.dailyRewards },
    { label: 'Plastic scans', value: scanSummary.plastic },
    { label: 'Paper scans', value: scanSummary.paper },
    { label: 'Food waste scans', value: scanSummary.foodWaste },
    { label: 'Metal scans', value: scanSummary.metal },
    { label: 'E-waste scans', value: scanSummary.ewaste },
  ];

  async function refresh() {
    await Promise.all([
      activityQuery.refetch(),
      pointsQuery.refetch(),
      cardsQuery.refetch(),
    ]);
  }

  async function handleExport() {
    await exportWorkbook(exportFileName('usage-frequency'), [
      {
        name: 'Overview',
        headers: ['Metric', 'Value'],
        rows: [
          ['Activity events', activitySummary.totalEvents],
          ['Tracked users', activitySummary.uniqueUsers],
          ['Guest opens', activitySummary.guestEvents],
          [
            'Events per tracked user',
            Number(eventsPerTrackedUser.toFixed(1)),
          ],
          ['Trash scans', scanSummary.totalTrashScans],
          ['Daily rewards claimed', scanSummary.dailyRewards],
          ['Card copies collected', cardSummary.totalCopies],
          ['Unique cards', cardSummary.uniqueCardEntries],
        ],
        widths: [30, 18],
      },
      {
        name: 'Activity by action',
        headers: ['Action', 'Events'],
        rows: activitySummary.byAction.map((entry) => [
          prettyAction(entry.label),
          entry.count,
        ]),
        widths: [24, 14],
      },
      {
        name: 'Activity by day',
        headers: ['UTC date', 'Events'],
        rows: activitySummary.byDay.map((entry) => [entry.date, entry.count]),
        widths: [16, 14],
      },
      {
        name: 'Activity by user',
        headers: ['User', 'Events', 'Last event'],
        rows: activitySummary.byUser.map((entry) => [
          entry.username,
          entry.count,
          formatDateTime(entry.lastOccurredAt),
        ]),
        widths: [24, 14, 22],
      },
      {
        name: 'Activity by hour',
        headers: ['UTC hour', 'Events'],
        rows: activitySummary.byHour.map((entry) => [
          `${String(entry.hour).padStart(2, '0')}:00–${String(entry.hour).padStart(2, '0')}:59`,
          entry.count,
        ]),
        widths: [18, 14],
      },
      {
        name: 'Scan counters',
        headers: ['Metric', 'Value'],
        rows: scanRows.map((row) => [row.label, row.value]),
        widths: [32, 16],
      },
      {
        name: 'Card copies',
        headers: ['Waste type', 'Card copies'],
        rows: Object.entries(cardSummary.byType).map(([type, count]) => [
          type,
          count,
        ]),
        widths: [20, 16],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Usage frequency"
        description="Event volume by action, UTC day/hour, and user; scan counters; card copies by waste type."
        actions={
          <ExportButton
            onExport={handleExport}
            disabled={activityQuery.isPending || pointsQuery.isPending || cardsQuery.isPending}
          />
        }
      />

      {error ? <ErrorState error={error} onRetry={() => void refresh()} /> : null}

      {activityQuery.data?.truncated ||
      pointsQuery.data?.truncated ||
      cardsQuery.data?.truncated ? (
        <InlineNotice tone="warning">
          Some records could not be loaded; usage figures may be incomplete.
        </InlineNotice>
      ) : null}

      {isLoading ? <LoadingState label="Loading usage data…" /> : null}

      {!isLoading && !error ? (
        <Stack spacing={1.5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <StatCard
              label="Activity events"
              value={formatNumber(activitySummary.totalEvents)}
              helper={`${formatNumber(activitySummary.guestEvents)} guest app opens`}
              icon={<ChartNoAxesColumn size={17} />}
              accent="#1B3B2C"
            />
            <StatCard
              label="Tracked users"
              value={formatNumber(activitySummary.uniqueUsers)}
              helper="Players with recorded activity"
              icon={<Users size={17} />}
              accent="#4A7893"
            />
            <StatCard
              label="Events per tracked user"
              value={eventsPerTrackedUser.toFixed(1)}
              helper="Average events per active player"
              icon={<ChartLine size={17} />}
              accent="#7461A3"
            />
            <StatCard
              label="Trash scans"
              value={formatNumber(scanSummary.totalTrashScans)}
              helper="Trash items scanned"
              icon={<Trash2 size={17} />}
              accent="#C15A46"
            />
            <StatCard
              label="Daily rewards claimed"
              value={formatNumber(scanSummary.dailyRewards)}
              helper="Daily rewards collected"
              icon={<Droplets size={17} />}
              accent="#BF8E35"
            />
            <StatCard
              label="Card copies collected"
              value={formatNumber(cardSummary.totalCopies)}
              helper={`${formatNumber(cardSummary.uniqueCardEntries)} unique cards`}
              icon={<Layers3 size={17} />}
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
              description="Last 14 observed UTC days."
              sx={{ height: '100%' }}
            >
              <ActivityTrendChart data={activitySummary.byDay} days={14} />
            </SectionCard>
            <SectionCard
              title="Action mix"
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
                lg: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <SectionCard
              title="Hourly rhythm"
              description="Events by UTC hour. The peak hour is highlighted."
              sx={{ height: '100%' }}
            >
              <HourlyActivityChart data={activitySummary.byHour} />
            </SectionCard>
            <SectionCard
              title="Top tracked users"
              description="Players ranked by event count."
              sx={{ height: '100%' }}
            >
              {topUserBars.length > 0 ? (
                <HorizontalBarChart
                  data={topUserBars}
                  valueLabel="Events"
                  fallbackColor={chart.fallback}
                />
              ) : (
                <EmptyState title="No tracked user activity" />
              )}
            </SectionCard>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <SectionCard
              title="Scan category counters"
              description="Scan totals by waste category."
              sx={{ height: '100%' }}
            >
              <HorizontalBarChart
                data={scanCategoryBars}
                valueLabel="Scans"
                fallbackColor={chart.fallback}
              />
            </SectionCard>
            <SectionCard
              title="Cards by waste type"
              description="Card copies owned by players, including duplicates."
              sx={{ height: '100%' }}
            >
              <DonutBreakdown data={cardTypeData} centerLabel="copies" />
            </SectionCard>
          </Box>

          <Accordion disableGutters>
            <AccordionSummary expandIcon={<ChevronDown size={16} />}>
              <Box>
                <Typography variant="subtitle1">Exact breakdown tables</Typography>
                <Typography variant="body2" color="text.secondary">
                  All grouped values used on this page, including hourly and
                  per-user counts.
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    lg: 'repeat(2, minmax(0, 1fr))',
                  },
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Activity by action
                  </Typography>
                  <DataTable
                    rows={activitySummary.byAction}
                    getRowKey={(row) => row.label}
                    columns={[
                      {
                        key: 'action',
                        label: 'Action',
                        render: (row) => <ActionBadge action={row.label} />,
                      },
                      {
                        key: 'events',
                        label: 'Events',
                        align: 'right',
                        render: (row) => formatNumber(row.count),
                      },
                      {
                        key: 'share',
                        label: 'Share',
                        align: 'right',
                        render: (row) =>
                          formatPercent(row.count, activitySummary.totalEvents),
                      },
                    ]}
                    emptyText="No activity events."
                  />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Activity by UTC day
                  </Typography>
                  <DataTable
                    rows={activitySummary.byDay}
                    getRowKey={(row) => row.date}
                    columns={[
                      {
                        key: 'date',
                        label: 'UTC date',
                        render: (row) => row.date,
                      },
                      {
                        key: 'events',
                        label: 'Events',
                        align: 'right',
                        render: (row) => formatNumber(row.count),
                      },
                    ]}
                    emptyText="No dated activity events."
                  />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Activity by user
                  </Typography>
                  <DataTable
                    rows={activitySummary.byUser}
                    getRowKey={(row) => row.username}
                    columns={[
                      {
                        key: 'user',
                        label: 'User',
                        render: (row) => row.username,
                      },
                      {
                        key: 'events',
                        label: 'Events',
                        align: 'right',
                        render: (row) => formatNumber(row.count),
                      },
                      {
                        key: 'last',
                        label: 'Last event',
                        render: (row) => formatDateTime(row.lastOccurredAt),
                        cellSx: { whiteSpace: 'nowrap' },
                      },
                    ]}
                    emptyText="No user activity."
                  />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Activity by UTC hour
                  </Typography>
                  <DataTable
                    rows={activitySummary.byHour}
                    getRowKey={(row) => String(row.hour)}
                    columns={[
                      {
                        key: 'hour',
                        label: 'UTC hour',
                        render: (row) =>
                          `${String(row.hour).padStart(2, '0')}:00–${String(row.hour).padStart(2, '0')}:59`,
                      },
                      {
                        key: 'events',
                        label: 'Events',
                        align: 'right',
                        render: (row) => formatNumber(row.count),
                      },
                    ]}
                    emptyText="No dated activity events."
                  />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Scan and reward counters
                  </Typography>
                  <DataTable
                    rows={scanRows}
                    getRowKey={(row) => row.label}
                    columns={[
                      {
                        key: 'label',
                        label: 'Metric',
                        render: (row) => row.label,
                      },
                      {
                        key: 'value',
                        label: 'Value',
                        align: 'right',
                        render: (row) => formatNumber(row.value),
                      },
                    ]}
                  />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Card copies by waste type
                  </Typography>
                  <DataTable
                    rows={Object.entries(cardSummary.byType).map(
                      ([type, count]) => ({ type, count }),
                    )}
                    getRowKey={(row) => row.type}
                    columns={[
                      {
                        key: 'type',
                        label: 'Waste type',
                        render: (row) => row.type,
                      },
                      {
                        key: 'count',
                        label: 'Card copies',
                        align: 'right',
                        render: (row) => formatNumber(row.count),
                      },
                    ]}
                    emptyText="No cards collected."
                  />
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>
        </Stack>
      ) : null}
    </>
  );
}
