import { describe, expect, it } from 'vitest';

import { makeCardCollection } from '../../test/factories';
import {
  aggregateCards,
  normalizeTrashType,
  rarityLabel,
  summarizeCardCollections,
} from './cardAnalytics';

const collection = makeCardCollection({
  id: 'alice',
  username: 'alice',
  cards: [
    { trashType: 'plastic bottle', cardName: 'Bottle Blaster', rarity: 1 },
    { trashType: 'plastic', cardName: 'Bottle Blaster', rarity: 1 },
    { trashType: 'e_waste', cardName: 'Recharge', rarity: 2 },
    { trashType: 'paper', cardName: 'Crumpled', rarity: 0 },
  ],
  disabledCards: ['Crumpled'],
});

describe('card analytics', () => {
  it('normalizes waste types from legacy spellings', () => {
    expect(normalizeTrashType('plastic bottle')).toBe('plastic');
    expect(normalizeTrashType('e_waste')).toBe('e-waste');
    expect(normalizeTrashType(' Food Waste ')).toBe('food waste');
  });

  it('aggregates duplicate entries by name, type, and rarity', () => {
    const cards = aggregateCards(collection.cards);

    expect(cards).toHaveLength(3);
    expect(cards.find((card) => card.cardName === 'Bottle Blaster')).toMatchObject({
      trashType: 'plastic',
      rarity: 1,
      rarityLabel: 'Silver',
      copies: 2,
    });
    expect(cards.find((card) => card.cardName === 'Recharge')?.trashType).toBe(
      'e-waste',
    );
  });

  it('summarizes copies, unique entries, names, disabled entries, and types', () => {
    expect(summarizeCardCollections([collection])).toEqual({
      totalCopies: 4,
      uniqueCardEntries: 3,
      uniqueCardNames: 3,
      disabledCards: 1,
      byType: {
        plastic: 2,
        'e-waste': 1,
        paper: 1,
      },
    });
  });

  it('falls back for unknown rarity values', () => {
    expect(rarityLabel(0)).toBe('Bronze');
    expect(rarityLabel(9)).toBe('Rarity 9');
  });
});
