export type MinesweeperDifficulty = 'beginner' | 'intermediate' | 'expert';

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export type InteractionMode = 'reveal' | 'flag';

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
  isExploded?: boolean; // True only for the specific mine clicked
  isWrongFlag?: boolean; // True if flagged but had no mine upon game over
}

export type BoardGrid = Cell[][];

export interface MinesweeperConfig {
  id: MinesweeperDifficulty;
  label: string;
  rows: number;
  cols: number;
  totalMines: number;
  multiplier: number;
}
