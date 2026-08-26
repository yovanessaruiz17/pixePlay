export type MemoryDifficulty = 'easy' | 'medium' | 'hard';

export type CardStatus = 'hidden' | 'flipped' | 'matched';

export interface CardItem {
  id: string; // Unique instance ID (e.g., 'gem-0', 'gem-1')
  pairId: string; // Shared identifier for matching (e.g., 'gem')
  icon: string; // Emoji or Lucide icon key
  label: string; // Accessible text description
  color: string;
  bgLight: string;
  borderColor: string;
  status: CardStatus;
}

export interface MemoryDifficultyConfig {
  id: MemoryDifficulty;
  label: string;
  pairsCount: number;
  totalCards: number;
  columnsDesktop: number;
  columnsMobile: number;
  multiplier: number;
}

export interface MemoryStats {
  moves: number;
  mistakes: number;
  timeSecs: number;
  score: number;
}
