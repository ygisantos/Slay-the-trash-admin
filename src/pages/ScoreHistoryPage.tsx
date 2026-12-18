import {
  Autocomplete,
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

import { ActivityFeed } from '../components/ActivityFeed';
import { DungeonRadarChart } from '../components/charts/DungeonRadarChart';
import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { UserAvatar } from '../components/UserAvatar';
import {
  DUNGEON_LABELS,
  SCORE_HISTORY_ACTIONS,
  SCORE_HISTORY_LIMITATION,
} from '../firebase/schema';
import {
  useActivityLogs,
  usePlayerPoints,
  useUsers,
} from '../hooks/queries';
import { useChartTheme } from '../lib/chartColors';
import { formatDate, formatDateTime, formatNumber } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import {
  buildScoreboardRows,
  getBestDungeon,
  totalBestScore,
} from '../services/analytics/pointsAnalytics';
import { brandColors } from '../theme';
import { DUNGEON_NUMBERS, type DungeonNumber } from '../types/models';

const DUNGEON_ATTEMPT_PATTERN = /^User played Dungeon \d+$/;

function HeroMetric({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <Box>
      <Typography
        sx={{
          color: 'rgba(244, 250, 240, 0.48)',
          fontSize: '0.625rem',
          fontWeight: 600,
          letterSpacing: '0.05em',
          lineHeight: 1.35,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          mt: 0.35,
          color: '#F7FBF3',
          fontSize: { xs: '1.25rem', md: '1.4rem' },
          fontWeight: 600,
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </Typography>
      {helper ? (
        <Typography
          sx={{
            display: 'block',
            mt: 0.25,
            fontSize: '0.6875rem',
            color: 'rgba(244, 250, 240, 0.48)',
          }}
        >
          {helper}
        </Typography>
      ) : null}
    </Box>
  );
}

function DungeonScoreList({
  scores,
}: {
  scores: Record<DungeonNumber, number>;
}) {
  const chart = useChartTheme();
  const maxScore = Math.max(1, ...Object.values(scores));

  return (
    <Stack spacing={1.35}>
      {DUNGEON_NUMBERS.map((dungeon) => {
        const score = scores[dungeon];

        return (
          <Box key={dungeon}>
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
            >
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: chart.dungeonColor(dungeon),
                  }}
                />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 500 }}>
                  {DUNGEON_LABELS[dungeon]}
                </Typography>
              </Stack>
              <Typography
                sx={{
                  fontSize: '0.78125rem',
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatNumber(score)}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={(score / maxScore) * 100}
              sx={{
                mt: 0.5,
                '& .MuiLinearProgress-bar': {
                  backgroundColor: chart.dungeonColor(dungeon),
                },
              }}
            />
          </Box>
        );
      })}
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'baseline',
          pt: 0.75,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
          Sum of bests
        </Typography>
        <Typography
          sx={{
            fontSize: '0.84375rem',
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatNumber(totalBestScore(scores))}
        </Typography>
      </Stack>
    </Stack>
  );
}

function SnapshotRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        py: 0.75,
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
      <Box sx={{ textAlign: 'right', minWidth: 0 }}>{children}</Box>
    </Stack>
  );
}

export function ScoreHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pointsQuery = usePlayerPoints();
  const usersQuery = useUsers();
  const logsQuery = useActivityLogs();

  const scoreboard = useMemo(() => {
    if (!pointsQuery.data || !usersQuery.data) {
      return [];
    }

    return buildScoreboardRows(pointsQuery.data.items, usersQuery.data);
  }, [pointsQuery.data, usersQuery.data]);

  const requestedUsername = searchParams.get('user') ?? '';
  const selectedPlayer = useMemo(() => {
    const requested = requestedUsername.trim().toLowerCase();

    return (
      scoreboard.find(
        (row) => row.username.trim().toLowerCase() === requested,
      ) ?? scoreboard[0]
    );
  }, [requestedUsername, scoreboard]);

  const selectedUser = useMemo(() => {
    if (!selectedPlayer || !usersQuery.data) {
      return null;
    }

    const username = selectedPlayer.username.trim().toLowerCase();
    return (
      usersQuery.data.find(
        (user) => user.username.trim().toLowerCase() === username,
      ) ?? null
    );
  }, [selectedPlayer, usersQuery.data]);

  const attempts = useMemo(() => {
    if (!selectedPlayer) {
      return [];
    }

    const logs = logsQuery.data?.items ?? [];
    const username = selectedPlayer.username.toLowerCase();

    return logs
      .filter(
        (log) =>
          log.username.toLowerCase() === username &&
          log.action === SCORE_HISTORY_ACTIONS.game &&
          DUNGEON_ATTEMPT_PATTERN.test(log.description),
      )
      .slice(0, 10);
  }, [logsQuery.data, selectedPlayer]);

  const error = pointsQuery.error ?? usersQuery.error ?? logsQuery.error;
  const isLoadingPlayers = pointsQuery.isPending || usersQuery.isPending;

  async function refresh() {
    await Promise.all([
      pointsQuery.refetch(),
      usersQuery.refetch(),
      logsQuery.refetch(),
    ]);
  }

  const usernameOptions = scoreboard.map((row) => row.username);
  const bestDungeon = selectedPlayer
    ? getBestDungeon(selectedPlayer.dungeonBestScores)
    : null;
  const recordedBestCount = selectedPlayer
    ? Object.values(selectedPlayer.dungeonBestScores).filter((score) => score > 0)
        .length
    : 0;

  async function handleExport() {
    if (!selectedPlayer) {
      return;
    }

    await exportWorkbook(exportFileName(`score-history-${selectedPlayer.username}`), [
      {
        name: 'Player summary',
        headers: ['Metric', 'Value'],
        rows: [
          ['Player', selectedPlayer.username],
          [
            'Account status',
            !selectedPlayer.hasAccount
              ? 'No account'
              : selectedPlayer.disabled
                ? 'Disabled'
                : 'Active',
          ],
          ['Email', selectedUser?.email ?? '—'],
          ['Registered', formatDate(selectedUser?.registeredAt)],
          ['Last login', formatDate(selectedPlayer.lastLoginAt)],
          [
            'Water',
            selectedUser
              ? `${formatNumber(selectedUser.currencies.availableWater)} available / ${formatNumber(selectedUser.currencies.totalWater)} total`
              : '—',
          ],
          [
            'Unlocked skills',
            selectedUser?.unlockedSkills.join(', ') || '—',
          ],
          [
            'Total best',
            totalBestScore(selectedPlayer.dungeonBestScores),
          ],
          [
            'Best dungeon',
            bestDungeon ? DUNGEON_LABELS[bestDungeon.dungeon] : '—',
          ],
          ['Dungeons with a best score', recordedBestCount],
        ],
        widths: [28, 46],
      },
      {
        name: 'Dungeon bests',
        headers: ['Dungeon', 'Best score'],
        rows: DUNGEON_NUMBERS.map((dungeon) => [
          DUNGEON_LABELS[dungeon],
          selectedPlayer.dungeonBestScores[dungeon],
        ]),
        widths: [18, 16],
      },
      {
        name: 'Dungeon entries',
        headers: ['When', 'Description'],
        rows: attempts.map((log) => [
          formatDateTime(log.occurredAt),
          log.description || '—',
        ]),
        widths: [22, 50],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Score history"
        description="Personal bests by dungeon, account details, and recorded dungeon entries."
        actions={
          scoreboard.length > 0 ? (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{
                alignItems: { xs: 'stretch', sm: 'center' },
              }}
            >
              <Autocomplete
                options={usernameOptions}
                value={selectedPlayer?.username ?? null}
                onChange={(_, value) => {
                  if (value) {
                    setSearchParams({ user: value });
                  }
                }}
                disabled={isLoadingPlayers}
                size="small"
                sx={{ width: { xs: '100%', md: 260 } }}
                renderInput={(params) => (
                  <TextField {...params} label="Player" placeholder="Search player" />
                )}
              />
              <ExportButton
                onExport={handleExport}
                disabled={!selectedPlayer}
              />
            </Stack>
          ) : undefined
        }
      />

      <InlineNotice sx={{ mb: 1.5 }}>
        <strong>Best scores only.</strong> {SCORE_HISTORY_LIMITATION}
      </InlineNotice>

      {error ? <ErrorState error={error} onRetry={() => void refresh()} /> : null}

      {pointsQuery.data?.truncated || logsQuery.data?.truncated ? (
        <InlineNotice tone="warning">
          Some records could not be loaded, so this view may be incomplete.
        </InlineNotice>
      ) : null}

      {isLoadingPlayers ? <LoadingState label="Loading players…" /> : null}

      {!isLoadingPlayers && scoreboard.length === 0 && !error ? (
        <InlineNotice>No players were found.</InlineNotice>
      ) : null}

      {selectedPlayer ? (
        <Stack spacing={1.5}>
          <Card
            sx={{
              border: 'none',
              color: '#F7FBF3',
              backgroundColor: brandColors.primaryDark,
            }}
          >
            <CardContent sx={{ p: { xs: 2, md: 2.25 } }}>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2.25}
                sx={{ alignItems: { xs: 'flex-start', md: 'center' } }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: 'center' }}
                >
                  <UserAvatar username={selectedPlayer.username} size={52} />
                  <Box>
                    <Typography
                      sx={{
                        color: '#F7FBF3',
                        fontSize: { xs: '1.2rem', md: '1.3rem' },
                        fontWeight: 600,
                        lineHeight: 1.25,
                      }}
                    >
                      {selectedPlayer.username}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={0.75}
                      sx={{ mt: 0.75, flexWrap: 'wrap', gap: 0.5 }}
                    >
                      <Chip
                        size="small"
                        label={
                          selectedPlayer.hasAccount
                            ? selectedPlayer.disabled
                              ? 'Disabled account'
                              : 'Active account'
                            : 'No account'
                        }
                        sx={{
                          color: selectedPlayer.disabled ? '#FFD8CE' : '#DCEBD9',
                          bgcolor: selectedPlayer.disabled
                            ? 'rgba(196, 87, 68, 0.18)'
                            : 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255,255,255,0.1)',
                        }}
                      />
                      <Chip
                        size="small"
                        label={
                          selectedPlayer.hasPoints
                            ? 'Score record linked'
                            : 'No score record'
                        }
                        sx={{
                          color: '#CFE0EC',
                          bgcolor: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255,255,255,0.1)',
                        }}
                      />
                    </Stack>
                  </Box>
                </Stack>

                <Stack
                  direction="row"
                  spacing={{ xs: 2.5, md: 4 }}
                  sx={{ ml: { md: 'auto' }, flexWrap: 'wrap', rowGap: 1.5 }}
                >
                  <HeroMetric
                    label="Total best"
                    value={formatNumber(
                      totalBestScore(selectedPlayer.dungeonBestScores),
                    )}
                  />
                  <HeroMetric
                    label="Best dungeon"
                    value={bestDungeon ? `D${bestDungeon.dungeon}` : '—'}
                    helper={bestDungeon ? formatNumber(bestDungeon.score) : undefined}
                  />
                  <HeroMetric
                    label="Dungeons scored"
                    value={formatNumber(recordedBestCount)}
                    helper="Dungeons with a best"
                  />
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <SectionCard
            title="Score profile"
            description="A radar profile appears when at least three dungeons have a recorded best."
          >
            {recordedBestCount === 0 ? (
              <EmptyState
                title="No dungeon bests yet"
                description="This player has no recorded dungeon score."
              />
            ) : recordedBestCount >= 3 ? (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'minmax(0, 0.9fr) minmax(0, 1fr)',
                  },
                  gap: 2.5,
                  alignItems: 'center',
                }}
              >
                <DungeonRadarChart scores={selectedPlayer.dungeonBestScores} />
                <DungeonScoreList scores={selectedPlayer.dungeonBestScores} />
              </Box>
            ) : (
              <DungeonScoreList scores={selectedPlayer.dungeonBestScores} />
            )}
          </SectionCard>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: 'minmax(0, 0.9fr) minmax(0, 1.1fr)',
              },
              gap: 1.5,
            }}
          >
            <SectionCard
              title="Account snapshot"
              description="Account information linked to this player."
              sx={{ height: '100%' }}
            >
              {selectedUser ? (
                <Box>
                  <SnapshotRow label="Email">
                    <Typography sx={{ fontSize: '0.75rem', wordBreak: 'break-word' }}>
                      {selectedUser.email ?? '—'}
                    </Typography>
                  </SnapshotRow>
                  <SnapshotRow label="Registered">
                    <Typography sx={{ fontSize: '0.75rem' }}>
                      {formatDate(selectedUser.registeredAt ?? selectedUser.createdAt)}
                    </Typography>
                  </SnapshotRow>
                  <SnapshotRow label="Last login">
                    <Typography sx={{ fontSize: '0.75rem' }}>
                      {formatDate(selectedUser.loggedInAt)}
                    </Typography>
                  </SnapshotRow>
                  <SnapshotRow label="Water">
                    <Typography sx={{ fontSize: '0.75rem' }}>
                      {formatNumber(selectedUser.currencies.availableWater)} available
                      {' · '}
                      {formatNumber(selectedUser.currencies.totalWater)} total
                    </Typography>
                  </SnapshotRow>
                  <SnapshotRow label="Unlocked skills">
                    {selectedUser.unlockedSkills.length === 0 ? (
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                        None
                      </Typography>
                    ) : (
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ flexWrap: 'wrap', gap: 0.5, justifyContent: 'flex-end' }}
                      >
                        {selectedUser.unlockedSkills.map((skill) => (
                          <Chip key={skill} label={skill} size="small" variant="outlined" />
                        ))}
                      </Stack>
                    )}
                  </SnapshotRow>
                </Box>
              ) : (
                <EmptyState
                  title="No account"
                  description="This player only has a score record."
                />
              )}
            </SectionCard>

            <SectionCard
              title="Dungeon entries"
              description="Game activity entries show that a dungeon was entered. They do not contain run scores."
              sx={{ height: '100%' }}
            >
              {logsQuery.isPending ? (
                <LoadingState label="Loading dungeon entries…" />
              ) : (
                <ActivityFeed
                  logs={attempts}
                  showAction={false}
                  showUser={false}
                  emptyText="No dungeon entries were found."
                />
              )}
            </SectionCard>
          </Box>
        </Stack>
      ) : null}
    </>
  );
}
