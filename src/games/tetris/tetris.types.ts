export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type RotationIndex = 0 | 1 | 2 | 3;

export interface Position {
  x: number;
  y: number;
}

export interface Piece {
  type: TetrominoType;
  shape: number[][];
  rotation: RotationIndex;
  position: Position;
}

export type CellValue = TetrominoType | null;

export type BoardMatrix = CellValue[][];

export type TetrisGameStatus = 'idle' | 'playing' | 'paused' | 'gameover';

export interface TetrisStats {
  score: number;
  lines: number;
  level: number;
  combo: number;
  highestCombo: number;
  piecesPlaced: number;
  tetrisCount: number;
  singles: number;
  doubles: number;
  triples: number;
  timeSpent: number;
}
