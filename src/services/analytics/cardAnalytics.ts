import { RARITY_LABELS } from '../../firebase/schema';
import type { CardCollection, OwnedCard } from '../../types/models';

export interface AggregatedCard {
  key: string;
  cardName: string;
  trashType: string;
  rarity: number;
  rarityLabel: string;
  copies: number;
}

export interface CardCollectionSummary {
  totalCopies: number;
  uniqueCardEntries: number;
  uniqueCardNames: number;
  disabledCards: number;
  byType: Record<string, number>;
}

export function normalizeTrashType(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

  if (normalized === 'plastic bottle') {
    return 'plastic';
  }

  if (normalized === 'e waste' || normalized === 'ewaste') {
    return 'e-waste';
  }

  return normalized || 'unknown';
}

export function normalizeCardName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function cardIdentityKey(card: OwnedCard): string {
  return [
    normalizeCardName(card.cardName),
    normalizeTrashType(card.trashType),
    String(card.rarity),
  ].join('|');
}

export function rarityLabel(rarity: number): string {
  return RARITY_LABELS[rarity] ?? `Rarity ${rarity}`;
}

export function aggregateCards(cards: OwnedCard[]): AggregatedCard[] {
  const aggregated = new Map<string, AggregatedCard>();

  for (const card of cards) {
    const key = cardIdentityKey(card);
    const existing = aggregated.get(key);

    if (existing) {
      existing.copies += 1;
      continue;
    }

    aggregated.set(key, {
      key,
      cardName: card.cardName,
      trashType: normalizeTrashType(card.trashType),
      rarity: card.rarity,
      rarityLabel: rarityLabel(card.rarity),
      copies: 1,
    });
  }

  return [...aggregated.values()].sort(
    (left, right) =>
      left.trashType.localeCompare(right.trashType) ||
      left.cardName.localeCompare(right.cardName, undefined, {
        sensitivity: 'base',
      }) ||
      left.rarity - right.rarity,
  );
}

export function summarizeCardCollections(
  collections: CardCollection[],
): CardCollectionSummary {
  const byType: Record<string, number> = {};
  const uniqueEntries = new Set<string>();
  const uniqueNames = new Set<string>();
  let totalCopies = 0;
  let disabledCards = 0;

  for (const collection of collections) {
    disabledCards += collection.disabledCards.length;

    for (const card of collection.cards) {
      const type = normalizeTrashType(card.trashType);
      totalCopies += 1;
      byType[type] = (byType[type] ?? 0) + 1;
      uniqueEntries.add(cardIdentityKey(card));
      uniqueNames.add(normalizeCardName(card.cardName));
    }
  }

  return {
    totalCopies,
    uniqueCardEntries: uniqueEntries.size,
    uniqueCardNames: uniqueNames.size,
    disabledCards,
    byType,
  };
}
