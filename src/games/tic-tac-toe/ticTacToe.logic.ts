import { BoardState, PlayerSymbol, WinResult, CpuDifficulty } from './ticTacToe.types';

export const WINNING_COMBOS: [number, number, number][] = [
  // Rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Columns
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonals
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): BoardState {
  return Array(9).fill(null);
}

export function checkWinResult(board: BoardState): WinResult {
  for (const [a, b, c] of WINNING_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as PlayerSymbol, line: [a, b, c] };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }

  return { winner: null, line: null };
}

export function getAvailableIndices(board: BoardState): number[] {
  const available: number[] = [];
  board.forEach((cell, idx) => {
    if (cell === null) available.push(idx);
  });
  return available;
}

/**
 * Minimax Algorithm for unbeatable Hard CPU mode
 */
function minimax(
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiSymbol: PlayerSymbol,
  humanSymbol: PlayerSymbol
): { score: number; bestIndex?: number } {
  const result = checkWinResult(board);

  if (result.winner === aiSymbol) {
    return { score: 10 - depth };
  }
  if (result.winner === humanSymbol) {
    return { score: depth - 10 };
  }
  if (result.winner === 'draw') {
    return { score: 0 };
  }

  const available = getAvailableIndices(board);

  if (isMaximizing) {
    let maxScore = -Infinity;
    let bestIndex = available[0];

    for (const idx of available) {
      const nextBoard = [...board];
      nextBoard[idx] = aiSymbol;
      const evalResult = minimax(nextBoard, depth + 1, false, aiSymbol, humanSymbol);
      if (evalResult.score > maxScore) {
        maxScore = evalResult.score;
        bestIndex = idx;
      }
    }
    return { score: maxScore, bestIndex };
  } else {
    let minScore = Infinity;
    let bestIndex = available[0];

    for (const idx of available) {
      const nextBoard = [...board];
      nextBoard[idx] = humanSymbol;
      const evalResult = minimax(nextBoard, depth + 1, true, aiSymbol, humanSymbol);
      if (evalResult.score < minScore) {
        minScore = evalResult.score;
        bestIndex = idx;
      }
    }
    return { score: minScore, bestIndex };
  }
}

/**
 * Heuristic/Strategic CPU Move Selector
 */
export function getCpuMove(
  board: BoardState,
  difficulty: CpuDifficulty,
  aiSymbol: PlayerSymbol,
  humanSymbol: PlayerSymbol
): number {
  const available = getAvailableIndices(board);
  if (available.length === 0) return -1;

  // 1. Hard Mode: Pure Minimax (Unbeatable)
  if (difficulty === 'hard') {
    const { bestIndex } = minimax(board, 0, true, aiSymbol, humanSymbol);
    return bestIndex !== undefined ? bestIndex : available[0];
  }

  // 2. Medium Mode: Smart Heuristic (Check immediate win/block, center priority, 70% optimal)
  if (difficulty === 'medium') {
    // 70% chance to play optimal minimax
    if (Math.random() < 0.7) {
      const { bestIndex } = minimax(board, 0, true, aiSymbol, humanSymbol);
      if (bestIndex !== undefined) return bestIndex;
    }

    // Check immediate win
    for (const idx of available) {
      const testBoard = [...board];
      testBoard[idx] = aiSymbol;
      if (checkWinResult(testBoard).winner === aiSymbol) {
        return idx;
      }
    }

    // Check immediate block
    for (const idx of available) {
      const testBoard = [...board];
      testBoard[idx] = humanSymbol;
      if (checkWinResult(testBoard).winner === humanSymbol) {
        return idx;
      }
    }

    // Take center if free
    if (board[4] === null) return 4;

    // Random fallback
    return available[Math.floor(Math.random() * available.length)];
  }

  // 3. Easy Mode: Casual Play (30% smart, 70% random)
  if (Math.random() < 0.3) {
    // Occasional block or win
    for (const idx of available) {
      const testBoard = [...board];
      testBoard[idx] = aiSymbol;
      if (checkWinResult(testBoard).winner === aiSymbol) {
        return idx;
      }
    }
  }

  return available[Math.floor(Math.random() * available.length)];
}
