import { BoardGrid, Cell } from './minesweeper.types';

/**
 * Creates an empty unpopulated grid
 */
export function createBlankBoard(rows: number, cols: number): BoardGrid {
  const board: BoardGrid = [];
  for (let r = 0; r < rows; r++) {
    const rowCells: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      rowCells.push({
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0,
      });
    }
    board.push(rowCells);
  }
  return board;
}

/**
 * Retrieves valid adjacent neighbor coordinates
 */
export function getNeighborCoords(
  rows: number,
  cols: number,
  row: number,
  col: number
): { r: number; c: number }[] {
  const neighbors: { r: number; c: number }[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        neighbors.push({ r: nr, c: nc });
      }
    }
  }
  return neighbors;
}

/**
 * Generates mines guaranteeing that safeRow, safeCol (and its immediate perimeter if space permits) is safe
 */
export function populateMinesAndCounts(
  initialBoard: BoardGrid,
  safeRow: number,
  safeCol: number,
  totalMines: number
): BoardGrid {
  const rows = initialBoard.length;
  const cols = initialBoard[0].length;
  const newBoard: BoardGrid = initialBoard.map((row) =>
    row.map((cell) => ({ ...cell }))
  );

  // Safe zone: clicked cell + immediate neighbors
  const safeZoneSet = new Set<string>();
  safeZoneSet.add(`${safeRow},${safeCol}`);
  const immediateNeighbors = getNeighborCoords(rows, cols, safeRow, safeCol);
  
  // If total cells minus 9 is still >= totalMines, protect all 8 neighbors too!
  if (rows * cols - (immediateNeighbors.length + 1) >= totalMines) {
    immediateNeighbors.forEach((n) => safeZoneSet.add(`${n.r},${n.c}`));
  }

  // Eligible coordinates for mine placement
  const candidateCoords: { r: number; c: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!safeZoneSet.has(`${r},${c}`)) {
        candidateCoords.push({ r, c });
      }
    }
  }

  // Shuffle candidate coordinates using Fisher-Yates
  for (let i = candidateCoords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidateCoords[i], candidateCoords[j]] = [candidateCoords[j], candidateCoords[i]];
  }

  // Place mines
  const minesToPlace = Math.min(totalMines, candidateCoords.length);
  for (let i = 0; i < minesToPlace; i++) {
    const { r, c } = candidateCoords[i];
    newBoard[r][c].isMine = true;
  }

  // Calculate adjacent mines for all cells
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (newBoard[r][c].isMine) continue;
      const neighbors = getNeighborCoords(rows, cols, r, c);
      let count = 0;
      for (const n of neighbors) {
        if (newBoard[n.r][n.c].isMine) {
          count++;
        }
      }
      newBoard[r][c].adjacentMines = count;
    }
  }

  return newBoard;
}

/**
 * Reveals a cell and executes an iterative BFS flood fill for safe 0-mine cells
 */
export function revealCellAt(
  board: BoardGrid,
  row: number,
  col: number
): { nextBoard: BoardGrid; hitMine: boolean; newlyRevealedCount: number } {
  const rows = board.length;
  const cols = board[0].length;

  const nextBoard: BoardGrid = board.map((r) => r.map((c) => ({ ...c })));
  const target = nextBoard[row][col];

  if (target.isRevealed || target.isFlagged) {
    return { nextBoard, hitMine: false, newlyRevealedCount: 0 };
  }

  if (target.isMine) {
    return { nextBoard, hitMine: true, newlyRevealedCount: 0 };
  }

  // Iterative BFS Queue for safe flood fill
  const queue: { r: number; c: number }[] = [{ r: row, c: col }];
  let newlyRevealedCount = 0;

  target.isRevealed = true;
  newlyRevealedCount++;

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentCell = nextBoard[current.r][current.c];

    // Only continue flood fill if current cell has 0 adjacent mines
    if (currentCell.adjacentMines === 0) {
      const neighbors = getNeighborCoords(rows, cols, current.r, current.c);
      for (const n of neighbors) {
        const neighborCell = nextBoard[n.r][n.c];
        if (!neighborCell.isRevealed && !neighborCell.isFlagged && !neighborCell.isMine) {
          neighborCell.isRevealed = true;
          newlyRevealedCount++;
          if (neighborCell.adjacentMines === 0) {
            queue.push({ r: n.r, c: n.c });
          }
        }
      }
    }
  }

  return { nextBoard, hitMine: false, newlyRevealedCount };
}

/**
 * Checks whether all non-mine cells have been revealed
 */
export function checkWinCondition(board: BoardGrid, totalMines: number): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const totalCells = rows * cols;
  const requiredSafeCells = totalCells - totalMines;

  let revealedCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isRevealed && !board[r][c].isMine) {
        revealedCount++;
      }
    }
  }

  return revealedCount === requiredSafeCells;
}

/**
 * Reveals all mines and highlights wrong flags on game over
 */
export function revealAllMinesGameOver(
  board: BoardGrid,
  explodedRow: number,
  explodedCol: number
): BoardGrid {
  return board.map((row) =>
    row.map((cell) => {
      const isExploded = cell.row === explodedRow && cell.col === explodedCol;
      const isWrongFlag = cell.isFlagged && !cell.isMine;

      if (cell.isMine) {
        return {
          ...cell,
          isRevealed: true,
          isExploded,
        };
      }

      if (isWrongFlag) {
        return {
          ...cell,
          isWrongFlag: true,
        };
      }

      return cell;
    })
  );
}
