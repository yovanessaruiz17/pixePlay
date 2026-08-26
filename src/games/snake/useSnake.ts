import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Direction, SnakeState } from './snake.types';
import {
  createInitialSnakeState,
  stepSnake,
  isOppositeDirection,
  GRID_SIZE,
} from './snake.logic';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface UseSnakeProps {
  onGameOver?: (finalScore: number, applesEaten: number, durationSecs: number) => void;
}

export function useSnake({ onGameOver }: UseSnakeProps = {}) {
  const [gameState, setGameState] = useState<SnakeState>(createInitialSnakeState);
  const [isPlaying, setIsPlaying] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);

  // Refs for loop stability
  const stateRef = useRef(gameState);
  stateRef.current = gameState;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const onGameOverRef = useRef(onGameOver);
  onGameOverRef.current = onGameOver;
  const startTimeRef = useRef(startTime);
  startTimeRef.current = startTime;

  // Change direction
  const changeDirection = useCallback((newDir: Direction) => {
    const current = stateRef.current;
    if (current.isGameOver || current.isPaused) return;
    if (isOppositeDirection(current.direction, newDir)) return;
    if (current.nextDirection === newDir) return;

    setGameState((prev) => ({
      ...prev,
      nextDirection: newDir,
    }));
  }, []);

  // Toggle pause
  const togglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev.isGameOver) return prev;
      const nextPaused = !prev.isPaused;
      if (nextPaused) {
        soundService.playClick();
      } else {
        soundService.playPop();
      }
      return { ...prev, isPaused: nextPaused };
    });
  }, []);

  // Restart game
  const restartGame = useCallback(() => {
    const fresh = createInitialSnakeState();
    setGameState(fresh);
    setIsPlaying(true);
    setStartTime(Date.now());
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          changeDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          changeDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          changeDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          changeDirection('RIGHT');
          break;
        case ' ':
        case 'p':
        case 'P':
          e.preventDefault();
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, togglePause]);

  // Main game tick loop
  useEffect(() => {
    if (!isPlaying || gameState.isGameOver || gameState.isPaused) {
      return;
    }

    const interval = setInterval(() => {
      const { nextState, events } = stepSnake(stateRef.current, GRID_SIZE);

      if (events.ateFood) {
        if (events.foodType === 'golden') {
          soundService.playScore();
          vibrationService.success();
        } else {
          soundService.playPop(520 + Math.min(nextState.applesEaten * 15, 600));
          vibrationService.tap();
        }
      }

      if (events.isGameOver) {
        soundService.playGameOver();
        vibrationService.error();
        setIsPlaying(false);

        const duration = startTimeRef.current
          ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
          : 0;

        if (onGameOverRef.current) {
          onGameOverRef.current(nextState.score, nextState.applesEaten, duration);
        }
      }

      setGameState(nextState);
    }, gameState.speedMs);

    return () => clearInterval(interval);
  }, [isPlaying, gameState.isGameOver, gameState.isPaused, gameState.speedMs]);

  // Touch Swipe Handlers
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const minSwipe = 25;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (Math.abs(deltaX) > minSwipe) {
        if (deltaX > 0) changeDirection('RIGHT');
        else changeDirection('LEFT');
      }
    } else {
      if (Math.abs(deltaY) > minSwipe) {
        if (deltaY > 0) changeDirection('DOWN');
        else changeDirection('UP');
      }
    }

    touchStartRef.current = null;
  };

  return {
    gameState,
    isPlaying,
    changeDirection,
    togglePause,
    restartGame,
    handleTouchStart,
    handleTouchEnd,
  };
}
