export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Position {
  x: number;
  y: number;
}

export type FoodType = 'normal' | 'golden' | 'speed';

export interface FoodItem {
  position: Position;
  type: FoodType;
  points: number;
  expiresAt?: number;
}

export interface SnakeState {
  snake: Position[];
  direction: Direction;
  nextDirection: Direction;
  food: FoodItem;
  score: number;
  applesEaten: number;
  goldenEaten: number;
  isGameOver: boolean;
  isPaused: boolean;
  speedMs: number;
  combo: number;
}
