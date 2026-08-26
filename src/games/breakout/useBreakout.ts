import { useState, useEffect, useCallback, useRef } from 'react';
import type { TouchEvent } from 'react';
import {
  ActivePowerUp,
  BreakoutBall,
  BreakoutGameStatus,
  BreakoutPaddle,
  BreakoutStats,
  Brick,
  PowerUpType,
} from './breakout.types';
import {
  CANVAS_WIDTH,
  INITIAL_LIVES,
  MAX_LEVELS,
  PADDLE_BASE_WIDTH,
  PADDLE_SPEED,
  PADDLE_WIDE_WIDTH,
  WIDE_PADDLE_DURATION_SEC,
} from './breakout.constants';
import {
  buildLevelBricks,
  createBallOnPaddle,
  createInitialPaddle,
  stepBreakoutPhysics,
} from './breakout.logic';
import { useGameLoop } from '../../hooks/useGameLoop';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

interface UseBreakoutProps {
  onGameOver?: (stats: BreakoutStats) => void;
  onVictory?: (stats: BreakoutStats) => void;
  onLevelComplete?: (level: number, stats: BreakoutStats) => void;
}

export function useBreakout({ onGameOver, onVictory, onLevelComplete }: UseBreakoutProps = {}) {
  const [paddle, setPaddle] = useState<BreakoutPaddle>(() => createInitialPaddle());
  const [balls, setBalls] = useState<BreakoutBall[]>([]);
  const [bricks, setBricks] = useState<Brick[]>(() => buildLevelBricks(1));
  const [powerUps, setPowerUps] = useState<ActivePowerUp[]>([]);
  const [gameStatus, setGameStatus] = useState<BreakoutGameStatus>('idle');

  const [stats, setStats] = useState<BreakoutStats>({
    score: 0,
    level: 1,
    lives: INITIAL_LIVES,
    bricksDestroyed: 0,
    powerUpsCollected: 0,
    combo: 0,
    maxCombo: 0,
    timeSpent: 0,
  });

  const keysPressed = useRef<{ [key: string]: boolean }>({});

  const paddleRef = useRef<BreakoutPaddle>(paddle);
  paddleRef.current = paddle;

  const ballsRef = useRef<BreakoutBall[]>(balls);
  ballsRef.current = balls;

  const bricksRef = useRef<Brick[]>(bricks);
  bricksRef.current = bricks;

  const powerUpsRef = useRef<ActivePowerUp[]>(powerUps);
  powerUpsRef.current = powerUps;

  const statusRef = useRef<BreakoutGameStatus>(gameStatus);
  statusRef.current = gameStatus;

  const statsRef = useRef<BreakoutStats>(stats);
  statsRef.current = stats;

  // Prepare a ready ball sitting on the paddle
  const prepareReadyBall = useCallback((pad: BreakoutPaddle) => {
    const readyBall = createBallOnPaddle(pad);
    setBalls([readyBall]);
    setGameStatus('ready');
  }, []);

  // Launch the ball from the paddle into play
  const launchBall = useCallback(() => {
    if (statusRef.current !== 'ready') return;
    setGameStatus('playing');
    soundService.playPop(550);
    vibrationService.tap();
  }, []);

  // Start fresh game at Level 1
  const startNewGame = useCallback(() => {
    const initialPaddle = createInitialPaddle();
    const initialBricks = buildLevelBricks(1);

    setPaddle(initialPaddle);
    setBricks(initialBricks);
    setPowerUps([]);

    const initialStats: BreakoutStats = {
      score: 0,
      level: 1,
      lives: INITIAL_LIVES,
      bricksDestroyed: 0,
      powerUpsCollected: 0,
      combo: 0,
      maxCombo: 0,
      timeSpent: 0,
    };
    setStats(initialStats);
    prepareReadyBall(initialPaddle);
    soundService.playPop(600);
  }, [prepareReadyBall]);

  // Advance to next level
  const advanceToNextLevel = useCallback(() => {
    const nextLevelNum = statsRef.current.level + 1;
    if (nextLevelNum > MAX_LEVELS) {
      // Victory!
      setGameStatus('victory');
      soundService.playWin();
      vibrationService.success();
      onVictory?.(statsRef.current);
      return;
    }

    const nextBricks = buildLevelBricks(nextLevelNum);
    const resetPaddle = {
      ...paddleRef.current,
      width: PADDLE_BASE_WIDTH,
      isWide: false,
      wideTimer: 0,
    };

    setPaddle(resetPaddle);
    setBricks(nextBricks);
    setPowerUps([]);
    setStats((prev) => ({
      ...prev,
      level: nextLevelNum,
      combo: 0,
      score: prev.score + 500 * (nextLevelNum - 1), // level clear bonus
    }));

    prepareReadyBall(resetPaddle);
    soundService.playLevelUp();
    vibrationService.success();
  }, [onVictory, prepareReadyBall]);

  const togglePause = useCallback(() => {
    if (statusRef.current === 'playing') {
      setGameStatus('paused');
      soundService.playClick();
    } else if (statusRef.current === 'paused') {
      setGameStatus('playing');
      soundService.playClick();
    }
  }, []);

  // Direct normalized target X setter (0 to 1)
  const setPaddleTargetX = useCallback((normalizedX: number) => {
    const currentPad = paddleRef.current;
    const rawX = normalizedX * CANVAS_WIDTH - currentPad.width / 2;
    const clampedX = Math.max(0, Math.min(CANVAS_WIDTH - currentPad.width, rawX));

    const updatedPad = { ...currentPad, x: clampedX };
    setPaddle(updatedPad);

    if (statusRef.current === 'ready') {
      // Keep ready ball attached to moving paddle
      setBalls([createBallOnPaddle(updatedPad)]);
    }
  }, []);

  // Main Delta-Time Physics Game Loop
  useGameLoop(
    (dt) => {
      if (statusRef.current !== 'playing') return;

      let currentPad = { ...paddleRef.current };

      // Wide paddle timer countdown
      if (currentPad.isWide) {
        const nextTimer = currentPad.wideTimer - dt;
        if (nextTimer <= 0) {
          currentPad.isWide = false;
          currentPad.width = PADDLE_BASE_WIDTH;
          currentPad.wideTimer = 0;
        } else {
          currentPad.wideTimer = nextTimer;
        }
      }

      // Keyboard movement
      if (keysPressed.current['ArrowLeft'] || keysPressed.current['a'] || keysPressed.current['A']) {
        currentPad.x = Math.max(0, currentPad.x - PADDLE_SPEED * dt);
      }
      if (keysPressed.current['ArrowRight'] || keysPressed.current['d'] || keysPressed.current['D']) {
        currentPad.x = Math.min(CANVAS_WIDTH - currentPad.width, currentPad.x + PADDLE_SPEED * dt);
      }

      // Step physics
      const result = stepBreakoutPhysics(
        ballsRef.current,
        currentPad,
        bricksRef.current,
        powerUpsRef.current,
        dt
      );

      // Sound & feedback
      if (result.hitPaddle) {
        soundService.playPaddleHit(0);
        vibrationService.tap();
      } else if (result.hitWall) {
        soundService.playWallHit();
      }

      if (result.bricksHitCount > 0) {
        soundService.playBrickBreak(result.destroyedBrickHp);
        vibrationService.medium();
      }

      // Handle collected power-ups
      if (result.powerUpsCollected.length > 0) {
        soundService.playPowerUp();
        vibrationService.success();

        for (const pwr of result.powerUpsCollected) {
          if (pwr === 'widepaddle') {
            currentPad.isWide = true;
            currentPad.width = PADDLE_WIDE_WIDTH;
            currentPad.wideTimer = WIDE_PADDLE_DURATION_SEC;
            // Clamp within screen with new width
            currentPad.x = Math.max(0, Math.min(CANVAS_WIDTH - currentPad.width, currentPad.x));
          } else if (pwr === 'multiball') {
            if (result.balls.length > 0) {
              const baseBall = result.balls[0];
              const extraBall1: BreakoutBall = {
                id: `ball-${Date.now()}-1`,
                x: baseBall.x,
                y: baseBall.y,
                vx: -baseBall.vx * 0.9,
                vy: baseBall.vy,
                radius: baseBall.radius,
                speed: baseBall.speed,
              };
              result.balls.push(extraBall1);
            }
          } else if (pwr === 'extralife') {
            setStats((prev) => ({ ...prev, lives: Math.min(5, prev.lives + 1) }));
          }
        }
      }

      // Update stats
      if (result.scoreGained > 0 || result.powerUpsCollected.length > 0) {
        const nextCombo = result.bricksHitCount > 0 ? statsRef.current.combo + result.bricksHitCount : statsRef.current.combo;
        setStats((prev) => ({
          ...prev,
          score: prev.score + result.scoreGained,
          bricksDestroyed: prev.bricksDestroyed + result.bricksHitCount,
          powerUpsCollected: prev.powerUpsCollected + result.powerUpsCollected.length,
          combo: nextCombo,
          maxCombo: Math.max(prev.maxCombo, nextCombo),
        }));
      }

      // Check if all bricks in level are cleared!
      const remainingBricks = result.bricks.filter((b) => !b.destroyed);
      if (remainingBricks.length === 0) {
        setBricks(result.bricks);
        setBalls([]);
        setPowerUps([]);
        setGameStatus('levelcomplete');
        onLevelComplete?.(statsRef.current.level, statsRef.current);
        return;
      }

      // Check if all active balls were lost
      if (result.lostBall) {
        soundService.playLifeLost();
        vibrationService.error();
        const nextLives = statsRef.current.lives - 1;

        if (nextLives <= 0) {
          // Game Over!
          setStats((prev) => ({ ...prev, lives: 0 }));
          setGameStatus('gameover');
          soundService.playGameOver();
          onGameOver?.({ ...statsRef.current, lives: 0 });
          return;
        } else {
          // Reset ball on paddle
          setStats((prev) => ({ ...prev, lives: nextLives, combo: 0 }));
          prepareReadyBall(currentPad);
          setPaddle(currentPad);
          return;
        }
      }

      setPaddle(currentPad);
      setBalls(result.balls);
      setBricks(result.bricks);
      setPowerUps(result.powerUps);
    },
    gameStatus === 'playing'
  );

  // Time tracker
  useEffect(() => {
    if (gameStatus !== 'playing') return;
    const timer = setInterval(() => {
      setStats((prev) => ({ ...prev, timeSpent: prev.timeSpent + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStatus]);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        togglePause();
        return;
      }

      if (e.key === ' ' && statusRef.current === 'ready') {
        launchBall();
        return;
      }

      keysPressed.current[e.key] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [togglePause, launchBall]);

  // Touch handlers on canvas
  const handleTouchMove = useCallback(
    (e: TouchEvent<HTMLCanvasElement | HTMLDivElement>) => {
      const target = e.currentTarget.getBoundingClientRect();
      const touch = e.touches[0];
      const normalizedX = (touch.clientX - target.left) / target.width;
      setPaddleTargetX(normalizedX);
    },
    [setPaddleTargetX]
  );

  return {
    paddle,
    balls,
    bricks,
    powerUps,
    stats,
    gameStatus,
    startNewGame,
    launchBall,
    advanceToNextLevel,
    togglePause,
    setPaddleTargetX,
    handleTouchMove,
  };
}
