import { CardItem, MemoryDifficulty } from './memory.types';
import { MEMORY_CARD_TEMPLATES, DIFFICULTY_CONFIGS } from './memory.constants';
import { fisherYatesShuffle } from './memory.utils';

/**
 * Creates and shuffles a fresh deck of paired cards for the given difficulty
 */
export function createMemoryDeck(difficulty: MemoryDifficulty): CardItem[] {
  const config = DIFFICULTY_CONFIGS[difficulty];
  const selectedTemplates = MEMORY_CARD_TEMPLATES.slice(0, config.pairsCount);

  const cardList: CardItem[] = [];

  selectedTemplates.forEach((template) => {
    // Card 1 of pair
    cardList.push({
      id: `${template.pairId}-a`,
      pairId: template.pairId,
      icon: template.icon,
      label: template.label,
      color: template.color,
      bgLight: template.bgLight,
      borderColor: template.borderColor,
      status: 'hidden',
    });

    // Card 2 of pair
    cardList.push({
      id: `${template.pairId}-b`,
      pairId: template.pairId,
      icon: template.icon,
      label: template.label,
      color: template.color,
      bgLight: template.bgLight,
      borderColor: template.borderColor,
      status: 'hidden',
    });
  });

  return fisherYatesShuffle(cardList);
}

/**
 * Checks if two cards form a matching pair
 */
export function checkCardsMatch(cardA: CardItem, cardB: CardItem): boolean {
  return cardA.pairId === cardB.pairId && cardA.id !== cardB.id;
}

/**
 * Checks whether all cards on the board are successfully matched
 */
export function isGameCompleted(cards: CardItem[]): boolean {
  if (cards.length === 0) return false;
  return cards.every((card) => card.status === 'matched');
}
