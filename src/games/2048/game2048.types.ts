export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type Grid = number[][];

export type Game2048Status = 'playing' | 'won' | 'gameover';

export interface MoveResult {
  newGrid: Grid;
  scoreGain: number;
  hasMoved: boolean;
  maxTile: number;
}
