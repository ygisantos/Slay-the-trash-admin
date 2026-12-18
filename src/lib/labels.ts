import { hashString } from './chartColors';

const AVATAR_COLORS = [
  '#1B3B2C',
  '#4A7893',
  '#7461A3',
  '#986A3B',
  '#B25A47',
  '#4B8978',
  '#6F5A9D',
  '#8A6B2D',
];

const ACTION_LABELS: Record<string, string> = {
  Authentication: 'Authentication',
  Leaderboard: 'Leaderboard',
  DailyQuest: 'Daily Quest',
  Game: 'Game',
  Collection: 'Collection',
};

export function prettyAction(action: string): string {
  return ACTION_LABELS[action] ?? action;
}

export function getInitials(username: string): string {
  const normalized = username.trim().replace(/[^a-zA-Z0-9]/g, '');

  if (!normalized) {
    return '?';
  }

  return normalized.slice(0, 2).toUpperCase();
}

export function avatarColor(username: string): string {
  return AVATAR_COLORS[hashString(username.trim().toLowerCase()) % AVATAR_COLORS.length];
}
