import { useState, useEffect, useCallback, useRef } from 'react';
import type { TouchEvent } from 'react';
import {
  BoardMatrix,
  Piece,
  Position,
  TetrisGameStatus,
  TetrisStats,
  TetrominoType,
} from './tetris.types';
import {
  LINES_PER_LEVEL,
} from './tetris.constants';
import {
  createEmptyBoard,
  generate7Bag,
  createPiece,
  checkCollision,
  rotatePiece,
  getGhostPosition,
  mergePieceIntoBoard,
  clearCompletedLines,
  calculateDropInterval,
} from './tetris.logic';
import {
  calculateLineScore,
  calculateHardDropScore,
  calculateSoftDropScore,
} from './tetris.utils';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

interface UseTetrisProps {
  onGameOver?: (stats: TetrisStats) => void;
  onLineClear?: (lines: number, combo: number) => void;
}

export function useTetris({ onGameOver, onLineClear }: UseTetrisProps = {}) {
  const [board, setBoard] = useState<BoardMatrix>(() => createEmptyBoard());
  const [currentPiece, setCurrentPiece] = useState<Piece | null>(null);
  const [bag, setBag] = useState<TetrominoType[]>([]);
  const [nextPieces, setNextPieces] = useState<TetrominoType[]>([]);
  const [holdPiece, setHoldPiece] = useState<TetrominoType | null>(null);
  const [canHold, setCanHold] = useState<boolean>(true);
  const [clearingRows, setClearingRows] = useState<number[]>([]);
  const [gameStatus, setGameStatus] = useState<TetrisGameStatus>('idle');

  const [stats, setStats] = useState<TetrisStats>({
    score: 0,
    lines: 0,
    level: 1,
    combo: 0,
    highestCombo: 0,
    piecesPlaced: 0,
    tetrisCount: 0,
    singles: 0,
    doubles: 0,
    triples: 0,
    timeSpent: 0,
  });

  // Refs for current mutable state in game loop
  const boardRef = useRef<BoardMatrix>(board);
  boardRef.current = board;

  const currentPieceRef = useRef<Piece | null>(currentPiece);
  currentPieceRef.current = currentPiece;

  const bagRef = useRef<TetrominoType[]>(bag);
  bagRef.current = bag;

  const nextPiecesRef = useRef<TetrominoType[]>(nextPieces);
  nextPiecesRef.current = nextPieces;

  const statsRef = useRef<TetrisStats>(stats);
  statsRef.current = stats;

  const gameStatusRef = useRef<TetrisGameStatus>(gameStatus);
  gameStatusRef.current = gameStatus;

  const canHoldRef = useRef<boolean>(canHold);
  canHoldRef.current = canHold;

  const holdPieceRef = useRef<TetrominoType | null>(holdPiece);
  holdPieceRef.current = holdPiece;

  const lastDropTimeRef = useRef<number>(0);
  const lockDelayRef = useRef<number | null>(null);
  const lockResetsRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Helper to draw from 7-bag pool
  const drawNextPieceType = useCallback((): { pieceType: TetrominoType; newBag: TetrominoType[]; newNextQueue: TetrominoType[] } => {
    let currentBag = [...bagRef.current];
    let currentNext = [...nextPiecesRef.current];

    while (currentNext.length < 4) {
      if (currentBag.length === 0) {
        currentBag = generate7Bag();
      }
      currentNext.push(currentBag.shift()!);
    }

    const pieceType = currentNext.shift()!;

    if (currentBag.length === 0) {
      currentBag = generate7Bag();
    }
    currentNext.push(currentBag.shift()!);

    return { pieceType, newBag: currentBag, newNextQueue: currentNext };
  }, []);

  // Lock current piece into board and trigger line clear / next piece spawn
  const lockPiece = useCallback((pieceToLock: Piece) => {
    lockDelayRef.current = null;
    lockResetsRef.current = 0;
    const updatedBoard = mergePieceIntoBoard(boardRef.current, pieceToLock);
    soundService.playHardDrop();
    vibrationService.tap();

    const { newBoard, linesCleared, clearedRowIndices } = clearCompletedLines(updatedBoard);

    const prevStats = statsRef.current;
    let newCombo = linesCleared > 0 ? prevStats.combo + 1 : 0;
    let newHighestCombo = Math.max(prevStats.highestCombo, newCombo);

    let lineScore = 0;
    if (linesCleared > 0) {
      lineScore = calculateLineScore(linesCleared, prevStats.level, newCombo);
      soundService.playLineClear(linesCleared);
      vibrationService.medium();
      onLineClear?.(linesCleared, newCombo);
    }

    const totalLines = prevStats.lines + linesCleared;
    const newLevel = Math.floor(totalLines / LINES_PER_LEVEL) + 1;

    if (newLevel > prevStats.level) {
      soundService.playLevelUp();
      vibrationService.success();
    }

    const newStats: TetrisStats = {
      ...prevStats,
      score: prevStats.score + lineScore,
      lines: totalLines,
      level: newLevel,
      combo: newCombo,
      highestCombo: newHighestCombo,
      piecesPlaced: prevStats.piecesPlaced + 1,
      tetrisCount: prevStats.tetrisCount + (linesCleared === 4 ? 1 : 0),
      singles: prevStats.singles + (linesCleared === 1 ? 1 : 0),
      doubles: prevStats.doubles + (linesCleared === 2 ? 1 : 0),
      triples: prevStats.triples + (linesCleared === 3 ? 1 : 0),
    };

    setStats(newStats);

    if (clearedRowIndices.length > 0) {
      setClearingRows(clearedRowIndices);
      setTimeout(() => {
        setBoard(newBoard);
        setClearingRows([]);
      }, 120);
    } else {
      setBoard(newBoard);
    }

    // Spawn next piece
    const { pieceType, newBag, newNextQueue } = drawNextPieceType();
    setBag(newBag);
    setNextPieces(newNextQueue);

    const nextPiece = createPiece(pieceType);
    setCanHold(true);

    // Check game over
    if (checkCollision(newBoard, nextPiece.shape, nextPiece.position)) {
      setGameStatus('gameover');
      setCurrentPiece(null);
      soundService.playGameOver();
      vibrationService.error();
      onGameOver?.(newStats);
    } else {
      setCurrentPiece(nextPiece);
    }
  }, [drawNextPieceType, onGameOver, onLineClear]);

  // Movement actions
  const moveLeft = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current) return;
    const piece = currentPieceRef.current;
    const newPos = { x: piece.position.x - 1, y: piece.position.y };

    if (!checkCollision(boardRef.current, piece.shape, newPos)) {
      setCurrentPiece({ ...piece, position: newPos });
      if (lockDelayRef.current !== null && lockResetsRef.current < 15) {
        lockDelayRef.current = performance.now();
        lockResetsRef.current += 1;
      }
      soundService.playPop(300);
      vibrationService.tap();
    }
  }, []);

  const moveRight = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current) return;
    const piece = currentPieceRef.current;
    const newPos = { x: piece.position.x + 1, y: piece.position.y };

    if (!checkCollision(boardRef.current, piece.shape, newPos)) {
      setCurrentPiece({ ...piece, position: newPos });
      if (lockDelayRef.current !== null && lockResetsRef.current < 15) {
        lockDelayRef.current = performance.now();
        lockResetsRef.current += 1;
      }
      soundService.playPop(300);
      vibrationService.tap();
    }
  }, []);

  const rotateCW = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current) return;
    const rotated = rotatePiece(boardRef.current, currentPieceRef.current, 'cw');
    if (rotated) {
      setCurrentPiece(rotated);
      if (lockDelayRef.current !== null && lockResetsRef.current < 15) {
        lockDelayRef.current = performance.now();
        lockResetsRef.current += 1;
      }
      soundService.playPop(450);
      vibrationService.tap();
    }
  }, []);

  const rotateCCW = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current) return;
    const rotated = rotatePiece(boardRef.current, currentPieceRef.current, 'ccw');
    if (rotated) {
      setCurrentPiece(rotated);
      if (lockDelayRef.current !== null && lockResetsRef.current < 15) {
        lockDelayRef.current = performance.now();
        lockResetsRef.current += 1;
      }
      soundService.playPop(420);
      vibrationService.tap();
    }
  }, []);

  const softDrop = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current) return;
    const piece = currentPieceRef.current;
    const newPos = { x: piece.position.x, y: piece.position.y + 1 };

    if (!checkCollision(boardRef.current, piece.shape, newPos)) {
      setCurrentPiece({ ...piece, position: newPos });
      const addedScore = calculateSoftDropScore(1);
      setStats((prev) => ({ ...prev, score: prev.score + addedScore }));
    } else {
      lockPiece(piece);
    }
  }, [lockPiece]);

  const hardDrop = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current) return;
    const piece = currentPieceRef.current;
    const ghostPos = getGhostPosition(boardRef.current, piece);
    const dropDistance = ghostPos.y - piece.position.y;

    const lockedPiece: Piece = {
      ...piece,
      position: ghostPos,
    };

    const addedScore = calculateHardDropScore(dropDistance);
    setStats((prev) => ({ ...prev, score: prev.score + addedScore }));
    lockPiece(lockedPiece);
  }, [lockPiece]);

  const hold = useCallback(() => {
    if (gameStatusRef.current !== 'playing' || !currentPieceRef.current || !canHoldRef.current) return;

    const currentType = currentPieceRef.current.type;
    soundService.playClick();
    vibrationService.tap();

    if (holdPieceRef.current === null) {
      setHoldPiece(currentType);
      const { pieceType, newBag, newNextQueue } = drawNextPieceType();
      setBag(newBag);
      setNextPieces(newNextQueue);
      setCurrentPiece(createPiece(pieceType));
    } else {
      const prevHold = holdPieceRef.current;
      setHoldPiece(currentType);
      setCurrentPiece(createPiece(prevHold));
    }

    setCanHold(false);
  }, [drawNextPieceType]);

  const togglePause = useCallback(() => {
    if (gameStatusRef.current === 'playing') {
      setGameStatus('paused');
      soundService.playClick();
    } else if (gameStatusRef.current === 'paused') {
      setGameStatus('playing');
      lastDropTimeRef.current = performance.now();
      soundService.playClick();
    }
  }, []);

  const startNewGame = useCallback(() => {
    const freshBoard = createEmptyBoard();
    setBoard(freshBoard);
    setClearingRows([]);
    setHoldPiece(null);
    setCanHold(true);

    const initialBag = generate7Bag();
    const nextQueue = [
      initialBag.shift()!,
      initialBag.shift()!,
      initialBag.shift()!,
      initialBag.shift()!,
    ];
    const firstType = nextQueue.shift()!;
    nextQueue.push(initialBag.shift()!);

    setBag(initialBag);
    setNextPieces(nextQueue);

    const firstPiece = createPiece(firstType);
    setCurrentPiece(firstPiece);

    setStats({
      score: 0,
      lines: 0,
      level: 1,
      combo: 0,
      highestCombo: 0,
      piecesPlaced: 0,
      tetrisCount: 0,
      singles: 0,
      doubles: 0,
      triples: 0,
      timeSpent: 0,
    });

    setGameStatus('playing');
    lockDelayRef.current = null;
    lockResetsRef.current = 0;
    lastDropTimeRef.current = performance.now();
    soundService.playPop(500);
  }, []);

  // Main Gravity loop
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    let animId: number;

    const tick = (now: number) => {
      if (lastDropTimeRef.current === 0) {
        lastDropTimeRef.current = now;
      }

      if (currentPieceRef.current && gameStatusRef.current === 'playing') {
        const piece = currentPieceRef.current;
        const nextPos = { x: piece.position.x, y: piece.position.y + 1 };
        const isGrounded = checkCollision(boardRef.current, piece.shape, nextPos);

        if (isGrounded) {
          if (lockDelayRef.current === null) {
            lockDelayRef.current = now;
          } else if (now - lockDelayRef.current >= 500) {
            lockPiece(piece);
            lastDropTimeRef.current = now;
          }
        } else {
          lockDelayRef.current = null;
          const dropInterval = calculateDropInterval(statsRef.current.level);
          if (now - lastDropTimeRef.current >= dropInterval) {
            setCurrentPiece({ ...piece, position: nextPos });
            lastDropTimeRef.current = now;
          }
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [gameStatus, lockPiece]);

  // Game timer
  useEffect(() => {
    if (gameStatus !== 'playing') return;
    const timer = setInterval(() => {
      setStats((prev) => ({ ...prev, timeSpent: prev.timeSpent + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStatus]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        togglePause();
        return;
      }

      if (gameStatusRef.current !== 'playing') return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          moveLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          moveRight();
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case 'x':
        case 'X':
          rotateCW();
          break;
        case 'z':
        case 'Z':
          rotateCCW();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          softDrop();
          break;
        case ' ':
          hardDrop();
          break;
        case 'c':
        case 'C':
          hold();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePause, moveLeft, moveRight, rotateCW, rotateCCW, softDrop, hardDrop, hold]);

  // Mobile Touch Gestures
  const onTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const onTouchEnd = useCallback((e: TouchEvent) => {
    if (!touchStartRef.current || gameStatusRef.current !== 'playing') return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    const minSwipeDist = 28;

    if (absX > minSwipeDist && absX > absY) {
      if (dx > 0) moveRight();
      else moveLeft();
    } else if (absY > minSwipeDist && absY > absX) {
      if (dy > 0) softDrop();
      else rotateCW(); // Swipe up rotates
    } else if (absX < 10 && absY < 10) {
      // Tap rotates
      rotateCW();
    }

    touchStartRef.current = null;
  }, [moveLeft, moveRight, rotateCW, softDrop]);

  const ghostPosition = currentPiece ? getGhostPosition(board, currentPiece) : null;

  return {
    board,
    currentPiece,
    ghostPosition,
    nextPieces,
    holdPiece,
    canHold,
    clearingRows,
    stats,
    gameStatus,
    startNewGame,
    togglePause,
    moveLeft,
    moveRight,
    rotateCW,
    rotateCCW,
    softDrop,
    hardDrop,
    hold,
    onTouchStart,
    onTouchEnd,
  };
}
