import {
  BOARD_COLS,
  BOARD_ROWS,
  TETROMINO_SHAPES,
  INITIAL_DROP_INTERVAL_MS,
  MIN_DROP_INTERVAL_MS,
} from './tetris.constants';
import {
  BoardMatrix,
  CellValue,
  Piece,
  Position,
  RotationIndex,
  TetrominoType,
} from './tetris.types';

export function createEmptyBoard(): BoardMatrix {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array(BOARD_COLS).fill(null)
  );
}

// 7-Bag Randomizer: Shuffles all 7 tetrominoes so no starvation or infinite drought occurs
export function generate7Bag(): TetrominoType[] {
  const pieces: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  return pieces;
}

export function createPiece(type: TetrominoType): Piece {
  const shape = TETROMINO_SHAPES[type][0];
  const width = shape[0].length;
  // Center horizontally at the top
  const startX = Math.floor((BOARD_COLS - width) / 2);
  const startY = 0;

  return {
    type,
    shape,
    rotation: 0,
    position: { x: startX, y: startY },
  };
}

export function checkCollision(
  board: BoardMatrix,
  shape: number[][],
  position: Position
): boolean {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] !== 0) {
        const boardX = position.x + c;
        const boardY = position.y + r;

        // Check boundaries
        if (boardX < 0 || boardX >= BOARD_COLS || boardY >= BOARD_ROWS) {
          return true;
        }

        // Check already occupied cells (ignore if piece hasn't dropped into board yet y < 0)
        if (boardY >= 0 && board[boardY][boardX] !== null) {
          return true;
        }
      }
    }
  }
  return false;
}

// SRS Wall Kicks offsets for standard pieces (J, L, S, T, Z)
const STANDARD_WALL_KICKS: Record<string, Position[]> = {
  '0->1': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: 2 }, { x: -1, y: 2 }],
  '1->0': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: -2 }, { x: 1, y: -2 }],
  '1->2': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: -2 }, { x: 1, y: -2 }],
  '2->1': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: 2 }, { x: -1, y: 2 }],
  '2->3': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: -1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
  '3->2': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: 1 }, { x: 0, y: -2 }, { x: -1, y: -2 }],
  '3->0': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: -1, y: 1 }, { x: 0, y: -2 }, { x: -1, y: -2 }],
  '0->3': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: -1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
};

// SRS Wall Kicks offsets for I piece
const I_WALL_KICKS: Record<string, Position[]> = {
  '0->1': [{ x: 0, y: 0 }, { x: -2, y: 0 }, { x: 1, y: 0 }, { x: -2, y: 1 }, { x: 1, y: -2 }],
  '1->0': [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 0 }, { x: 2, y: -1 }, { x: -1, y: 2 }],
  '1->2': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 0 }, { x: -1, y: -2 }, { x: 2, y: 1 }],
  '2->1': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: -2, y: 0 }, { x: 1, y: 2 }, { x: -2, y: -1 }],
  '2->3': [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 0 }, { x: 2, y: -1 }, { x: -1, y: 2 }],
  '3->2': [{ x: 0, y: 0 }, { x: -2, y: 0 }, { x: 1, y: 0 }, { x: -2, y: 1 }, { x: 1, y: -2 }],
  '3->0': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: -2, y: 0 }, { x: 1, y: 2 }, { x: -2, y: -1 }],
  '0->3': [{ x: 0, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 0 }, { x: -1, y: -2 }, { x: 2, y: 1 }],
};

export function rotatePiece(
  board: BoardMatrix,
  piece: Piece,
  direction: 'cw' | 'ccw' = 'cw'
): Piece | null {
  if (piece.type === 'O') {
    return piece; // O doesn't need rotation
  }

  const currentRot = piece.rotation;
  const nextRot: RotationIndex =
    direction === 'cw'
      ? ((currentRot + 1) % 4 as RotationIndex)
      : (((currentRot + 3) % 4) as RotationIndex);

  const nextShape = TETROMINO_SHAPES[piece.type][nextRot];
  const kickKey = `${currentRot}->${nextRot}`;
  const kicks =
    piece.type === 'I'
      ? I_WALL_KICKS[kickKey] || [{ x: 0, y: 0 }]
      : STANDARD_WALL_KICKS[kickKey] || [{ x: 0, y: 0 }];

  for (const kick of kicks) {
    const testPos = {
      x: piece.position.x + kick.x,
      y: piece.position.y - kick.y, // standard SRS uses inverted Y for board matrix
    };

    if (!checkCollision(board, nextShape, testPos)) {
      return {
        ...piece,
        rotation: nextRot,
        shape: nextShape,
        position: testPos,
      };
    }
  }

  return null; // Rotation blocked
}

export function getGhostPosition(board: BoardMatrix, piece: Piece): Position {
  let ghostY = piece.position.y;
  while (!checkCollision(board, piece.shape, { x: piece.position.x, y: ghostY + 1 })) {
    ghostY++;
  }
  return { x: piece.position.x, y: ghostY };
}

export function mergePieceIntoBoard(board: BoardMatrix, piece: Piece): BoardMatrix {
  const newBoard = board.map((row) => [...row]);
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c] !== 0) {
        const boardY = piece.position.y + r;
        const boardX = piece.position.x + c;
        if (boardY >= 0 && boardY < BOARD_ROWS && boardX >= 0 && boardX < BOARD_COLS) {
          newBoard[boardY][boardX] = piece.type;
        }
      }
    }
  }
  return newBoard;
}

export function clearCompletedLines(board: BoardMatrix): {
  newBoard: BoardMatrix;
  linesCleared: number;
  clearedRowIndices: number[];
} {
  const clearedRowIndices: number[] = [];
  const remainingRows: CellValue[][] = [];

  for (let r = 0; r < BOARD_ROWS; r++) {
    const isFull = board[r].every((cell) => cell !== null);
    if (isFull) {
      clearedRowIndices.push(r);
    } else {
      remainingRows.push([...board[r]]);
    }
  }

  const linesCleared = clearedRowIndices.length;
  if (linesCleared === 0) {
    return { newBoard: board, linesCleared: 0, clearedRowIndices: [] };
  }

  // Prepend empty rows at top
  const newRows = Array.from({ length: linesCleared }, () =>
    Array(BOARD_COLS).fill(null)
  );

  const newBoard = [...newRows, ...remainingRows];
  return { newBoard, linesCleared, clearedRowIndices };
}

export function calculateDropInterval(level: number): number {
  // Speed formula that scales smoothly from 800ms down to 90ms
  const speed = INITIAL_DROP_INTERVAL_MS * Math.pow(0.85, level - 1);
  return Math.max(MIN_DROP_INTERVAL_MS, Math.round(speed));
}
