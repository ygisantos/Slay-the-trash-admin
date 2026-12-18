import type {
  DailyQuestSet,
  DailyQuestUserProgress,
} from '../../types/models';

export interface DailyQuestProgressRow {
  username: string;
  questNumber: number;
  title: string;
  wasteType: string | null;
  progress: number;
  target: number;
  completed: boolean;
  rewarded: boolean;
}

export interface DailyQuestProgressSummary {
  totalRows: number;
  completedQuests: number;
  rewardedQuests: number;
  users: number;
}

export interface DailyQuestDefinitionSummary {
  questNumber: number;
  title: string;
  target: number;
  minAmount: number;
  maxAmount: number;
  wasteType: string | null;
  players: number;
  completed: number;
  rewarded: number;
  totalProgress: number;
}

export function buildQuestProgressRows(
  questSet: DailyQuestSet | null | undefined,
  progressDocuments: DailyQuestUserProgress[],
): DailyQuestProgressRow[] {
  if (!questSet) {
    return [];
  }

  const definitions = new Map(
    questSet.quests.map((definition) => [definition.number, definition]),
  );
  const rows: DailyQuestProgressRow[] = [];

  for (const progress of progressDocuments) {
    for (const quest of progress.quests) {
      const definition = definitions.get(quest.number);

      rows.push({
        username: progress.username,
        questNumber: quest.number,
        title: definition?.title ?? `Quest ${quest.number}`,
        wasteType: definition?.wasteType ?? null,
        progress: quest.progress,
        target: definition?.targetAmount ?? 0,
        completed: quest.completed,
        rewarded: quest.rewarded,
      });
    }
  }

  return rows.sort(
    (left, right) =>
      left.username.localeCompare(right.username, undefined, {
        sensitivity: 'base',
        numeric: true,
      }) || left.questNumber - right.questNumber,
  );
}

export function summarizeQuestProgress(
  rows: DailyQuestProgressRow[],
): DailyQuestProgressSummary {
  return {
    totalRows: rows.length,
    completedQuests: rows.filter((row) => row.completed).length,
    rewardedQuests: rows.filter((row) => row.rewarded).length,
    users: new Set(rows.map((row) => row.username)).size,
  };
}

export function summarizeQuestDefinitions(
  questSet: DailyQuestSet | null | undefined,
  rows: DailyQuestProgressRow[],
): DailyQuestDefinitionSummary[] {
  if (!questSet) {
    return [];
  }

  return questSet.quests.map((definition) => {
    const questRows = rows.filter(
      (row) => row.questNumber === definition.number,
    );

    return {
      questNumber: definition.number,
      title: definition.title,
      target: definition.targetAmount,
      minAmount: definition.minAmount,
      maxAmount: definition.maxAmount,
      wasteType: definition.wasteType,
      players: questRows.length,
      completed: questRows.filter((row) => row.completed).length,
      rewarded: questRows.filter((row) => row.rewarded).length,
      totalProgress: questRows.reduce((total, row) => total + row.progress, 0),
    };
  });
}
