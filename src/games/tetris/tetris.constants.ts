import { TetrominoType } from './tetris.types';

export const BOARD_COLS = 10;
export const BOARD_ROWS = 20;

// Standard Super Rotation System shapes
export const TETROMINO_SHAPES: Record<TetrominoType, number[][][]> = {
  I: [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ],
  ],
  O: [
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
  ],
  T: [
    [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  S: [
    [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 0, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  Z: [
    [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
  J: [
    [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 1],
      [0, 1, 0],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  ],
  L: [
    [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [1, 0, 0],
    ],
    [
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
  ],
};

export const TETROMINO_COLORS: Record<
  TetrominoType,
  {
    bg: string;
    border: string;
    shadow: string;
    light: string;
    rawHex: string;
  }
> = {
  I: {
    bg: 'bg-cyan-500',
    border: 'border-cyan-400',
    shadow: 'shadow-cyan-500/50',
    light: 'bg-cyan-400',
    rawHex: '#06b6d4',
  },
  O: {
    bg: 'bg-amber-400',
    border: 'border-amber-300',
    shadow: 'shadow-amber-400/50',
    light: 'bg-amber-300',
    rawHex: '#fbbf24',
  },
  T: {
    bg: 'bg-purple-500',
    border: 'border-purple-400',
    shadow: 'shadow-purple-500/50',
    light: 'bg-purple-400',
    rawHex: '#a855f7',
  },
  S: {
    bg: 'bg-emerald-500',
    border: 'border-emerald-400',
    shadow: 'shadow-emerald-500/50',
    light: 'bg-emerald-400',
    rawHex: '#10b981',
  },
  Z: {
    bg: 'bg-rose-500',
    border: 'border-rose-400',
    shadow: 'shadow-rose-500/50',
    light: 'bg-rose-400',
    rawHex: '#f43f5e',
  },
  J: {
    bg: 'bg-blue-500',
    border: 'border-blue-400',
    shadow: 'shadow-blue-500/50',
    light: 'bg-blue-400',
    rawHex: '#3b82f6',
  },
  L: {
    bg: 'bg-orange-500',
    border: 'border-orange-400',
    shadow: 'shadow-orange-500/50',
    light: 'bg-orange-400',
    rawHex: '#f97316',
  },
};

export const INITIAL_DROP_INTERVAL_MS = 800; // Level 1
export const MIN_DROP_INTERVAL_MS = 90; // Top speed
export const SOFT_DROP_INTERVAL_MS = 40;

export const LINES_PER_LEVEL = 10;

// Standard line clear points
export const POINTS_LINE_CLEAR = [0, 100, 300, 500, 800]; // 0, 1, 2, 3, 4 lines
export const POINTS_SOFT_DROP = 1;
export const POINTS_HARD_DROP = 2;
export const COMBO_MULTIPLIER_BONUS = 50;
