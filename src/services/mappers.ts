import { DUNGEON_FIELDS } from '../firebase/schema';
import {
  isRecord,
  readArray,
  readBoolean,
  readDate,
  readMap,
  readNullableString,
  readNumber,
  readOptionalNumber,
  readString,
  readStringArray,
} from '../lib/firestoreValues';
import {
  DUNGEON_NUMBERS,
  type ActivityLog,
  type AdminUser,
  type CardCollection,
  type DailyQuestDefinition,
  type DailyQuestItemProgress,
  type DailyQuestSet,
  type DailyQuestUserProgress,
  type OwnedCard,
  type PlayerPoints,
} from '../types/models';

function nonEmptyOr(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed || fallback;
}

export function mapActivityLog(id: string, data: unknown): ActivityLog {
  return {
    id,
    username: readString(data, 'username'),
    action: readString(data, 'action'),
    description: readString(data, 'description'),
    occurredAt: readDate(data, 'date_time'),
  };
}

export function mapAdminUser(id: string, data: unknown): AdminUser {
  const currencies = readMap(data, 'currencies');
  const totalWater = readNumber(currencies, 'total_water');
  const usedWater = readNumber(currencies, 'used_water');

  return {
    id,
    userId: nonEmptyOr(readString(data, 'userId'), id),
    username: nonEmptyOr(readString(data, 'username'), id),
    email: readNullableString(data, 'email'),
    disabled: readBoolean(data, 'disabled'),
    disabledAt: readDate(data, 'disabled_at'),
    registeredAt: readDate(data, 'registered_at'),
    createdAt: readDate(data, 'created_at'),
    loggedInAt: readDate(data, 'logged_in_at'),
    emailUpdatedAt: readDate(data, 'email_update_at'),
    passwordUpdatedAt: readDate(data, 'password_update_at'),
    currencies: {
      totalWater,
      usedWater,
      availableWater: Math.max(0, totalWater - usedWater),
    },
    unlockedSkills: readStringArray(data, 'unlocked_skills'),
  };
}

export function mapPlayerPoints(id: string, data: unknown): PlayerPoints {
  const dungeonBestScores = {} as Record<(typeof DUNGEON_NUMBERS)[number], number>;

  for (const dungeon of DUNGEON_NUMBERS) {
    dungeonBestScores[dungeon] = readNumber(data, DUNGEON_FIELDS[dungeon]);
  }

  return {
    id,
    userId: nonEmptyOr(readString(data, 'userId'), id),
    username: nonEmptyOr(readString(data, 'username'), id),
    totalTrash: readNumber(data, 'total_trash'),
    recycledTrash: readNumber(data, 'recicled_trash'),
    nonBioTrash: readNumber(data, 'non_bio_trash'),
    bioTrash: readNumber(data, 'bio_trash'),
    dailies: readNumber(data, 'dailies'),
    dungeonBestScores,
    scanCounts: {
      plastic: readNumber(data, 'plastic_scan_count'),
      paper: readNumber(data, 'paper_scan_count'),
      foodWaste: readNumber(data, 'food_waste_scan_count'),
      metal: readNumber(data, 'metal_scan_count'),
      ewaste: readNumber(data, 'e_waste_scan_count'),
    },
  };
}

function mapOwnedCard(value: unknown): OwnedCard | null {
  if (!isRecord(value)) {
    return null;
  }

  const cardName = readString(value, 'cardName').trim();
  const trashType = readString(value, 'trashType').trim();

  if (!cardName && !trashType) {
    return null;
  }

  return {
    trashType,
    cardName,
    rarity: readNumber(value, 'rarity'),
  };
}

export function mapCardCollection(id: string, data: unknown): CardCollection {
  const cards = readArray(data, 'cards')
    .map(mapOwnedCard)
    .filter((card): card is OwnedCard => card !== null);

  return {
    id,
    username: nonEmptyOr(readString(data, 'username'), id),
    cards,
    disabledCards: readStringArray(data, 'disabled_cards'),
    storedScanCounts: {
      plastic: readNumber(data, 'plastic_scan_count'),
      paper: readNumber(data, 'paper_scan_count'),
      foodWaste: readNumber(data, 'food_waste_scan_count'),
    },
  };
}

function mapQuestDefinition(
  questNumber: number,
  data: unknown,
): DailyQuestDefinition {
  return {
    number: questNumber,
    title: readString(data, 'title'),
    minAmount: readNumber(data, 'minAmount'),
    maxAmount: readNumber(data, 'maxAmount'),
    targetAmount: readNumber(data, 'amount'),
    wasteType: readNullableString(data, 'wasteType'),
  };
}

export function mapDailyQuestSet(id: string, data: unknown): DailyQuestSet {
  const quests: DailyQuestDefinition[] = [];

  for (let questNumber = 1; questNumber <= 5; questNumber += 1) {
    const questData = readMap(data, `quest${questNumber}`);

    if (Object.keys(questData).length > 0) {
      quests.push(mapQuestDefinition(questNumber, questData));
    }
  }

  return {
    id,
    date: nonEmptyOr(readString(data, 'date'), id),
    schemaVersion: readOptionalNumber(data, 'schemaVersion'),
    quests,
  };
}

export function mapDailyQuestUserProgress(
  date: string,
  id: string,
  data: unknown,
): DailyQuestUserProgress {
  const quests: DailyQuestItemProgress[] = [];

  for (let questNumber = 1; questNumber <= 5; questNumber += 1) {
    quests.push({
      number: questNumber,
      progress: readNumber(data, `quest${questNumber}_progress`),
      completed: readBoolean(data, `quest${questNumber}_completed`),
      rewarded: readBoolean(data, `quest${questNumber}_rewarded`),
    });
  }

  return {
    date,
    username: nonEmptyOr(readString(data, 'username'), id),
    quests,
    seenTypes: readStringArray(data, 'seen_types'),
  };
}
