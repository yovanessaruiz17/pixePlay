import { useState, useEffect, useCallback, useRef } from 'react';
import type { TouchEvent } from 'react';
import { Direction, Grid, Game2048Status } from './game2048.types';
import { WINNING_VALUE } from './game2048.constants';
import {
  createStartingGrid,
  moveGrid,
  canMakeAnyMove,
} from './game2048.logic';
import { spawnRandomTileInGrid } from './game2048.utils';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface UseGame2048Props {
  onWin?: (score: number, highestTile: number, timeSecs: number, moves: number) => void;
  onGameOver?: (score: number, highestTile: number, timeSecs: number, moves: number) => void;
}

export function useGame2048({ onWin, onGameOver }: UseGame2048Props = {}) {
  const [grid, setGrid] = useState<Grid>(() => createStartingGrid());
  const [score, setScore] = useState(0);
  const [movesCount, setMovesCount] = useState(0);
  const [timeSecs, setTimeSecs] = useState(0);
  const [status, setStatus] = useState<Game2048Status>('playing');
  const [hasWonAcknowledged, setHasWonAcknowledged] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [highestTile, setHighestTile] = useState(2);

  // Undo history buffer (1 step)
  const [prevSnapshot, setPrevSnapshot] = useState<{ grid: Grid; score: number } | null>(null);

  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  const onGameOverRef = useRef(onGameOver);
  onGameOverRef.current = onGameOver;

  // Touch coordinates for mobile swipe
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Timer interval effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (status === 'playing' && !isPaused && movesCount > 0) {
      interval = setInterval(() => {
        setTimeSecs((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, isPaused, movesCount]);

  // Execute a directional slide
  const handleMove = useCallback(
    (direction: Direction) => {
      if (status === 'gameover' || isPaused) return;

      const { newGrid, scoreGain, hasMoved, maxTile } = moveGrid(grid, direction);

      if (!hasMoved) {
        // Subtle tactile feedback that direction is blocked
        vibrationService.tap();
        return;
      }

      // Save previous state for undo
      setPrevSnapshot({ grid, score });

      // Spawn a new random tile in open space
      const spawnResult = spawnRandomTileInGrid(newGrid);
      const updatedGrid = spawnResult.newGrid;

      const newScore = score + scoreGain;
      const newMoves = movesCount + 1;

      setGrid(updatedGrid);
      setScore(newScore);
      setMovesCount(newMoves);

      if (maxTile > highestTile) {
        setHighestTile(maxTile);
      }

      // Sound & Haptics
      if (scoreGain > 0) {
        soundService.playScore();
        vibrationService.tap();
      } else {
        soundService.playPop(480);
        vibrationService.tap();
      }

      // Check Win condition (reaching 2048 for the first time)
      if (maxTile >= WINNING_VALUE && !hasWonAcknowledged) {
        setStatus('won');
        setHasWonAcknowledged(true);
        soundService.playWin();
        vibrationService.record();

        if (onWinRef.current) {
          onWinRef.current(newScore, maxTile, timeSecs, newMoves);
        }
        return;
      }

      // Check Game Over condition (no possible moves left)
      if (!canMakeAnyMove(updatedGrid)) {
        setStatus('gameover');
        soundService.playGameOver();
        vibrationService.error();

        if (onGameOverRef.current) {
          onGameOverRef.current(newScore, maxTile, timeSecs, newMoves);
        }
      }
    },
    [grid, score, status, isPaused, movesCount, highestTile, hasWonAcknowledged, timeSecs]
  );

  // Undo 1 step
  const undoMove = useCallback(() => {
    if (!prevSnapshot || status === 'gameover' || isPaused) return;

    setGrid(prevSnapshot.grid);
    setScore(prevSnapshot.score);
    setPrevSnapshot(null);
    soundService.playClick();
    vibrationService.tap();
  }, [prevSnapshot, status, isPaused]);

  // Restart / Reset
  const restartGame = useCallback(() => {
    setGrid(createStartingGrid());
    setScore(0);
    setMovesCount(0);
    setTimeSecs(0);
    setStatus('playing');
    setHasWonAcknowledged(false);
    setPrevSnapshot(null);
    setHighestTile(2);
    setIsPaused(false);
  }, []);

  // Continue playing after reaching 2048
  const continuePlaying = useCallback(() => {
    setStatus('playing');
    setHasWonAcknowledged(true);
  }, []);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          handleMove('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          handleMove('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          handleMove('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          handleMove('RIGHT');
          break;
        case 'z':
        case 'Z':
          if (e.ctrlKey || e.metaKey) {
            undoMove();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, undoMove]);

  // Touch Swipe Handlers
  const onTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (e: TouchEvent) => {
      if (!touchStartRef.current) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Minimum swipe distance threshold
      if (Math.max(absX, absY) < 30) return;

      if (absX > absY) {
        // Horizontal
        if (deltaX > 0) {
          handleMove('RIGHT');
        } else {
          handleMove('LEFT');
        }
      } else {
        // Vertical
        if (deltaY > 0) {
          handleMove('DOWN');
        } else {
          handleMove('UP');
        }
      }
    },
    [handleMove]
  );

  return {
    grid,
    score,
    highestTile,
    movesCount,
    timeSecs,
    status,
    isPaused,
    canUndo: prevSnapshot !== null,
    handleMove,
    undoMove,
    restartGame,
    continuePlaying,
    togglePause: () => setIsPaused((prev) => !prev),
    touchHandlers: {
      onTouchStart,
      onTouchEnd,
    },
  };
}
