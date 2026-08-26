import { useState, useEffect, useCallback, useRef } from 'react';
import type { MouseEvent } from 'react';
import {
  MinesweeperDifficulty,
  BoardGrid,
  GameStatus,
  InteractionMode,
} from './minesweeper.types';
import { DIFFICULTY_CONFIGS } from './minesweeper.constants';
import {
  createBlankBoard,
  populateMinesAndCounts,
  revealCellAt,
  checkWinCondition,
  revealAllMinesGameOver,
} from './minesweeper.logic';
import { calculateMinesweeperScore } from './minesweeper.utils';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface UseMinesweeperProps {
  initialDifficulty?: MinesweeperDifficulty;
  onFinish?: (
    result: 'win' | 'loss',
    difficulty: MinesweeperDifficulty,
    timeSecs: number,
    finalScore: number
  ) => void;
}

export function useMinesweeper({
  initialDifficulty = 'beginner',
  onFinish,
}: UseMinesweeperProps = {}) {
  const [difficulty, setDifficulty] = useState<MinesweeperDifficulty>(initialDifficulty);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('reveal');
  const [isMinesGenerated, setIsMinesGenerated] = useState(false);
  const [flagsCount, setFlagsCount] = useState(0);
  const [timeSecs, setTimeSecs] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const config = DIFFICULTY_CONFIGS[difficulty];
  const [board, setBoard] = useState<BoardGrid>(() =>
    createBlankBoard(config.rows, config.cols)
  );

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (status === 'playing' && !isPaused) {
      interval = setInterval(() => {
        setTimeSecs((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, isPaused]);

  // Restart / change difficulty
  const restartGame = useCallback(
    (newDiff?: MinesweeperDifficulty) => {
      const activeDiff = newDiff || difficulty;
      if (newDiff && newDiff !== difficulty) {
        setDifficulty(newDiff);
      }

      const activeConfig = DIFFICULTY_CONFIGS[activeDiff];
      setBoard(createBlankBoard(activeConfig.rows, activeConfig.cols));
      setStatus('idle');
      setIsMinesGenerated(false);
      setFlagsCount(0);
      setTimeSecs(0);
      setIsPaused(false);
    },
    [difficulty]
  );

  // Toggle flag on cell
  const toggleFlag = useCallback(
    (row: number, col: number) => {
      if (status === 'won' || status === 'lost' || isPaused) return;

      setBoard((prevBoard) => {
        const target = prevBoard[row][col];
        if (target.isRevealed) return prevBoard;

        const nextBoard = prevBoard.map((r) => r.map((c) => ({ ...c })));
        const nextFlagState = !target.isFlagged;
        nextBoard[row][col].isFlagged = nextFlagState;

        setFlagsCount((prev) => (nextFlagState ? prev + 1 : prev - 1));
        soundService.playClick();
        vibrationService.tap();

        return nextBoard;
      });
    },
    [status, isPaused]
  );

  // Left click / touch handler
  const handleCellClick = useCallback(
    (row: number, col: number, forceFlagMode = false) => {
      if (status === 'won' || status === 'lost' || isPaused) return;

      const target = board[row][col];
      if (target.isRevealed) return;

      // Handle Flag action
      if (interactionMode === 'flag' || forceFlagMode) {
        toggleFlag(row, col);
        return;
      }

      // Handle Reveal action
      if (target.isFlagged) return; // Cannot reveal flagged cell

      let currentBoard = board;

      // Guaranteed first-click safe generation
      if (!isMinesGenerated) {
        currentBoard = populateMinesAndCounts(board, row, col, config.totalMines);
        setIsMinesGenerated(true);
        setStatus('playing');
      }

      const { nextBoard, hitMine } = revealCellAt(currentBoard, row, col);

      if (hitMine) {
        // MINE DETONATED
        const finalBoard = revealAllMinesGameOver(nextBoard, row, col);
        setBoard(finalBoard);
        setStatus('lost');

        soundService.playGameOver();
        vibrationService.error();

        const score = calculateMinesweeperScore(difficulty, timeSecs, false);
        if (onFinishRef.current) {
          onFinishRef.current('loss', difficulty, timeSecs, score);
        }
      } else {
        // SAFE REVEAL
        setBoard(nextBoard);
        soundService.playPop(560);
        vibrationService.tap();

        const isWin = checkWinCondition(nextBoard, config.totalMines);
        if (isWin) {
          setStatus('won');
          soundService.playWin();
          vibrationService.record();

          const score = calculateMinesweeperScore(difficulty, timeSecs, true);
          if (onFinishRef.current) {
            onFinishRef.current('win', difficulty, timeSecs, score);
          }
        }
      }
    },
    [status, isPaused, board, interactionMode, isMinesGenerated, config.totalMines, difficulty, timeSecs, toggleFlag]
  );

  // Right-click desktop handler
  const handleCellContextMenu = useCallback(
    (e: MouseEvent, row: number, col: number) => {
      e.preventDefault();
      toggleFlag(row, col);
    },
    [toggleFlag]
  );

  // Toggle pause
  const togglePause = useCallback(() => {
    if (status !== 'playing') return;
    setIsPaused((prev) => !prev);
    soundService.playClick();
    vibrationService.tap();
  }, [status]);

  // Remaining mines counter
  const remainingMines = Math.max(0, config.totalMines - flagsCount);
  const currentScore = calculateMinesweeperScore(difficulty, timeSecs, status === 'won');

  return {
    difficulty,
    board,
    status,
    interactionMode,
    flagsCount,
    remainingMines,
    timeSecs,
    isPaused,
    currentScore,
    handleCellClick,
    handleCellContextMenu,
    toggleFlag,
    setInteractionMode,
    restartGame,
    togglePause,
    setDifficulty: (newDiff: MinesweeperDifficulty) => restartGame(newDiff),
  };
}
