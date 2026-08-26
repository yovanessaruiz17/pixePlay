import { Grid } from './game2048.types';
import { GRID_SIZE } from './game2048.constants';

/**
 * Returns list of empty cell coordinates in the grid
 */
export function getEmptyCells(grid: Grid): { row: number; col: number }[] {
  const empty: { row: number; col: number }[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) {
        empty.push({ row: r, col: c });
      }
    }
  }
  return empty;
}

/**
 * Returns a random starting value: 2 (90% chance) or 4 (10% chance)
 */
export function getRandomTileValue(): number {
  return Math.random() < 0.9 ? 2 : 4;
}

/**
 * Places a new random tile into an unoccupied cell on the grid
 */
export function spawnRandomTileInGrid(grid: Grid): {
  newGrid: Grid;
  addedTile: { r: number; c: number; value: number } | null;
} {
  const emptyCells = getEmptyCells(grid);
  if (emptyCells.length === 0) {
    return { newGrid: grid, addedTile: null };
  }

  const chosenIndex = Math.floor(Math.random() * emptyCells.length);
  const { row, col } = emptyCells[chosenIndex];
  const value = getRandomTileValue();

  const newGrid: Grid = grid.map((r) => [...r]);
  newGrid[row][col] = value;

  return {
    newGrid,
    addedTile: { r: row, c: col, value },
  };
}
