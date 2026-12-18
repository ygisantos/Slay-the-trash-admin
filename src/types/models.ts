export interface BoundedResult<T> {
  items: T[];
  truncated: boolean;
}

export const DUNGEON_NUMBERS = [1, 2, 3, 4, 5] as const;
export type DungeonNumber = (typeof DUNGEON_NUMBERS)[number];

export interface ActivityLog {
  id: string;
  username: string;
  action: string;
  description: string;
  occurredAt: Date | null;
}

export interface AdminUser {
  id: string;
  userId: string;
  username: string;
  email: string | null;
  disabled: boolean;
  disabledAt: Date | null;
  registeredAt: Date | null;
  createdAt: Date | null;
  loggedInAt: Date | null;
  emailUpdatedAt: Date | null;
  passwordUpdatedAt: Date | null;
  currencies: {
    totalWater: number;
    usedWater: number;
    availableWater: number;
  };
  unlockedSkills: string[];
}

export interface ScanCounts {
  plastic: number;
  paper: number;
  foodWaste: number;
  metal: number;
  ewaste: number;
}

export interface PlayerPoints {
  id: string;
  userId: string;
  username: string;
  totalTrash: number;
  recycledTrash: number;
  nonBioTrash: number;
  bioTrash: number;
  dailies: number;
  dungeonBestScores: Record<DungeonNumber, number>;
  scanCounts: ScanCounts;
}

export interface OwnedCard {
  trashType: string;
  cardName: string;
  rarity: number;
}

export interface CardCollection {
  id: string;
  username: string;
  cards: OwnedCard[];
  disabledCards: string[];
  storedScanCounts: {
    plastic: number;
    paper: number;
    foodWaste: number;
  };
}

export interface DailyQuestDefinition {
  number: number;
  title: string;
  minAmount: number;
  maxAmount: number;
  targetAmount: number;
  wasteType: string | null;
}

export interface DailyQuestSet {
  id: string;
  date: string;
  schemaVersion: number | null;
  quests: DailyQuestDefinition[];
}

export interface DailyQuestItemProgress {
  number: number;
  progress: number;
  completed: boolean;
  rewarded: boolean;
}

export interface DailyQuestUserProgress {
  date: string;
  username: string;
  quests: DailyQuestItemProgress[];
  seenTypes: string[];
}
