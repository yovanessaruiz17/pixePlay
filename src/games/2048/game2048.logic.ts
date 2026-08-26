import { Direction, Grid, MoveResult } from './game2048.types';
import { GRID_SIZE, WINNING_VALUE } from './game2048.constants';
import { spawnRandomTileInGrid } from './game2048.utils';

/**
 * Compresses and merges a single row of tiles towards the left
 * Strict rule: Each tile can only merge once per movement step
 */
export function slideAndMergeRow(row: number[]): {
  newRow: number[];
  scoreGain: number;
} {
  // 1. Remove zeroes
  const nonZero = row.filter((v) => v !== 0);
  const result: number[] = [];
  let scoreGain = 0;

  // 2. Merge matching adjacent tiles
  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const mergedValue = nonZero[i] * 2;
      result.push(mergedValue);
      scoreGain += mergedValue;
      i += 2; // Both tiles consumed in merge
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }

  // 3. Fill remaining space with zeroes
  while (result.length < GRID_SIZE) {
    result.push(0);
  }

  return { newRow: result, scoreGain };
}

/**
 * Pure helper to rotate a 4x4 matrix 90 degrees clockwise
 */
export function rotateMatrixClockwise(grid: Grid): Grid {
  const size = grid.length;
  const rotated: Grid = Array.from({ length: size }, () => Array(size).fill(0));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      rotated[c][size - 1 - r] = grid[r][c];
    }
  }
  return rotated;
}

/**
 * Slides all rows leftwards
 */
export function moveLeft(grid: Grid): MoveResult {
  let totalScoreGain = 0;
  const newGrid: Grid = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    const { newRow, scoreGain } = slideAndMergeRow(grid[r]);
    newGrid.push(newRow);
    totalScoreGain += scoreGain;
  }

  let hasMoved = false;
  let maxTile = 0;

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (newGrid[r][c] !== grid[r][c]) {
        hasMoved = true;
      }
      if (newGrid[r][c] > maxTile) {
        maxTile = newGrid[r][c];
      }
    }
  }

  return { newGrid, scoreGain: totalScoreGain, hasMoved, maxTile };
}

/**
 * Moves grid in any of the four cardinal directions
 */
export function moveGrid(grid: Grid, direction: Direction): MoveResult {
  let rotated = grid;
  let rotationsNeeded = 0;

  if (direction === 'UP') {
    // 3 clockwise rotations = rotate 270 deg (Up becomes Left)
    rotationsNeeded = 3;
  } else if (direction === 'RIGHT') {
    // 2 clockwise rotations = rotate 180 deg (Right becomes Left)
    rotationsNeeded = 2;
  } else if (direction === 'DOWN') {
    // 1 clockwise rotation = rotate 90 deg (Down becomes Left)
    rotationsNeeded = 1;
  }

  for (let i = 0; i < rotationsNeeded; i++) {
    rotated = rotateMatrixClockwise(rotated);
  }

  const { newGrid, scoreGain, hasMoved } = moveLeft(rotated);

  // Rotate back to original orientation
  let resultGrid = newGrid;
  const reverseRotations = (4 - rotationsNeeded) % 4;
  for (let i = 0; i < reverseRotations; i++) {
    resultGrid = rotateMatrixClockwise(resultGrid);
  }

  let maxTile = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (resultGrid[r][c] > maxTile) {
        maxTile = resultGrid[r][c];
      }
    }
  }

  return { newGrid: resultGrid, scoreGain, hasMoved, maxTile };
}

/**
 * Checks if any valid moves remain on the board
 */
export function canMakeAnyMove(grid: Grid): boolean {
  // Check if any empty cell exists
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) return true;
    }
  }

  // Check if any horizontal neighbors can merge
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE - 1; c++) {
      if (grid[r][c] === grid[r][c + 1]) return true;
    }
  }

  // Check if any vertical neighbors can merge
  for (let c = 0; c < GRID_SIZE; c++) {
    for (let r = 0; r < GRID_SIZE - 1; r++) {
      if (grid[r][c] === grid[r + 1][c]) return true;
    }
  }

  return false;
}

/**
 * Creates a fresh starting 4x4 grid with 2 random spawned tiles
 */
export function createStartingGrid(): Grid {
  const emptyGrid: Grid = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  const firstSpawn = spawnRandomTileInGrid(emptyGrid);
  const secondSpawn = spawnRandomTileInGrid(firstSpawn.newGrid);

  return secondSpawn.newGrid;
}
