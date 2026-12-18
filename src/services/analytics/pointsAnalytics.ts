import {
  DUNGEON_LABELS,
  SCAN_COUNT_FIELDS,
} from '../../firebase/schema';
import {
  DUNGEON_NUMBERS,
  type AdminUser,
  type DungeonNumber,
  type PlayerPoints,
} from '../../types/models';

export interface DungeonLeaderboardRow {
  rank: number;
  username: string;
  score: number;
}

export interface ScoreboardRow {
  username: string;
  userId: string;
  dungeonBestScores: Record<DungeonNumber, number>;
  totalBestScore: number;
  pointsDocumentId: string | null;
  hasPoints: boolean;
  hasAccount: boolean;
  disabled: boolean;
  lastLoginAt: Date | null;
}

export interface ScanSummary {
  totalTrashScans: number;
  recycledTrash: number;
  nonBioTrash: number;
  bioTrash: number;
  dailyRewards: number;
  plastic: number;
  paper: number;
  foodWaste: number;
  metal: number;
  ewaste: number;
}

function normalizedUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function emptyDungeonScores(): Record<DungeonNumber, number> {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

export function getBestDungeon(
  dungeonBestScores: Record<DungeonNumber, number>,
): { dungeon: DungeonNumber; score: number } | null {
  let best: { dungeon: DungeonNumber; score: number } | null = null;

  for (const dungeon of DUNGEON_NUMBERS) {
    const score = dungeonBestScores[dungeon];

    if (score > 0 && (!best || score > best.score)) {
      best = { dungeon, score };
    }
  }

  return best;
}

export function totalBestScore(
  dungeonBestScores: Record<DungeonNumber, number>,
): number {
  return DUNGEON_NUMBERS.reduce(
    (total, dungeon) => total + dungeonBestScores[dungeon],
    0,
  );
}

export function rankPointsByDungeon(
  points: PlayerPoints[],
  dungeon: DungeonNumber,
  limit?: number,
): DungeonLeaderboardRow[] {
  const rows = points
    .filter((player) => player.dungeonBestScores[dungeon] > 0)
    .slice()
    .sort(
      (left, right) =>
        right.dungeonBestScores[dungeon] - left.dungeonBestScores[dungeon] ||
        left.username.localeCompare(right.username, undefined, {
          sensitivity: 'base',
          numeric: true,
        }),
    )
    .map((player, index) => ({
      rank: index + 1,
      username: player.username,
      score: player.dungeonBestScores[dungeon],
    }));

  return limit === undefined ? rows : rows.slice(0, Math.max(0, limit));
}

export function buildScoreboardRows(
  points: PlayerPoints[],
  users: AdminUser[],
): ScoreboardRow[] {
  const rows = new Map<string, ScoreboardRow>();

  for (const user of users) {
    const key = normalizedUsername(user.username);

    rows.set(key, {
      username: user.username,
      userId: user.userId,
      dungeonBestScores: emptyDungeonScores(),
      totalBestScore: 0,
      pointsDocumentId: null,
      hasPoints: false,
      hasAccount: true,
      disabled: user.disabled,
      lastLoginAt: user.loggedInAt,
    });
  }

  for (const player of points) {
    const key = normalizedUsername(player.username);
    const existing = rows.get(key);
    const dungeonBestScores = { ...player.dungeonBestScores };

    if (existing) {
      existing.dungeonBestScores = dungeonBestScores;
      existing.totalBestScore = totalBestScore(dungeonBestScores);
      existing.pointsDocumentId = player.id;
      existing.hasPoints = true;
      existing.userId = existing.userId || player.userId;
    } else {
      rows.set(key, {
        username: player.username,
        userId: player.userId,
        dungeonBestScores,
        totalBestScore: totalBestScore(dungeonBestScores),
        pointsDocumentId: player.id,
        hasPoints: true,
        hasAccount: false,
        disabled: false,
        lastLoginAt: null,
      });
    }
  }

  return [...rows.values()].sort(
    (left, right) =>
      right.totalBestScore - left.totalBestScore ||
      left.username.localeCompare(right.username, undefined, {
        sensitivity: 'base',
        numeric: true,
      }),
  );
}

export function summarizeScanStats(points: PlayerPoints[]): ScanSummary {
  return points.reduce<ScanSummary>(
    (summary, player) => ({
      totalTrashScans: summary.totalTrashScans + player.totalTrash,
      recycledTrash: summary.recycledTrash + player.recycledTrash,
      nonBioTrash: summary.nonBioTrash + player.nonBioTrash,
      bioTrash: summary.bioTrash + player.bioTrash,
      dailyRewards: summary.dailyRewards + player.dailies,
      plastic: summary.plastic + player.scanCounts.plastic,
      paper: summary.paper + player.scanCounts.paper,
      foodWaste: summary.foodWaste + player.scanCounts.foodWaste,
      metal: summary.metal + player.scanCounts.metal,
      ewaste: summary.ewaste + player.scanCounts.ewaste,
    }),
    {
      totalTrashScans: 0,
      recycledTrash: 0,
      nonBioTrash: 0,
      bioTrash: 0,
      dailyRewards: 0,
      plastic: 0,
      paper: 0,
      foodWaste: 0,
      metal: 0,
      ewaste: 0,
    },
  );
}

export function dungeonLabel(dungeon: DungeonNumber): string {
  return DUNGEON_LABELS[dungeon];
}

export function scanFieldLabels(): Record<
  (typeof SCAN_COUNT_FIELDS)[number],
  string
> {
  return {
    plastic_scan_count: 'Plastic',
    paper_scan_count: 'Paper',
    food_waste_scan_count: 'Food waste',
    metal_scan_count: 'Metal',
    e_waste_scan_count: 'E-waste',
  };
}
