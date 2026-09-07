import { useState, useEffect, useCallback, useRef } from 'react';
import type { TouchEvent } from 'react';
import {
  Ball,
  Paddle,
  PongDifficulty,
  PongGameMode,
  PongGameStatus,
  PongStats,
  PongTargetScore,
} from './pong.types';
import {
  COURT_HEIGHT,
  COURT_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_SPEED,
  AI_CONFIGS,
} from './pong.constants';
import {
  createInitialBall,
  createPaddle,
  stepPongPhysics,
} from './pong.logic';
import { useGameLoop } from '../../hooks/useGameLoop';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

interface UsePongProps {
  onGameOver?: (stats: PongStats, winner: 'player1' | 'player2') => void;
}

export function usePong({ onGameOver }: UsePongProps = {}) {
  const [mode, setMode] = useState<PongGameMode>('pve');
  const [difficulty, setDifficulty] = useState<PongDifficulty>('medium');
  const [targetScore, setTargetScore] = useState<PongTargetScore>(5);

  const [ball, setBall] = useState<Ball>(() => createInitialBall('right'));
  const [p1, setP1] = useState<Paddle>(() => createPaddle('left'));
  const [p2, setP2] = useState<Paddle>(() => createPaddle('right'));

  const [p1Score, setP1Score] = useState<number>(0);
  const [p2Score, setP2Score] = useState<number>(0);
  const [currentRally, setCurrentRally] = useState<number>(0);
  const [maxRally, setMaxRally] = useState<number>(0);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [gameStatus, setGameStatus] = useState<PongGameStatus>('idle');

  // Active key state for smooth continuous keyboard movement
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Refs for current physics state in game loop
  const ballRef = useRef<Ball>(ball);
  ballRef.current = ball;

  const p1Ref = useRef<Paddle>(p1);
  p1Ref.current = p1;

  const p2Ref = useRef<Paddle>(p2);
  p2Ref.current = p2;

  const modeRef = useRef<PongGameMode>(mode);
  modeRef.current = mode;

  const diffRef = useRef<PongDifficulty>(difficulty);
  diffRef.current = difficulty;

  const targetScoreRef = useRef<PongTargetScore>(targetScore);
  targetScoreRef.current = targetScore;

  const statusRef = useRef<PongGameStatus>(gameStatus);
  statusRef.current = gameStatus;

  const p1ScoreRef = useRef<number>(p1Score);
  p1ScoreRef.current = p1Score;

  const p2ScoreRef = useRef<number>(p2Score);
  p2ScoreRef.current = p2Score;

  const currentRallyRef = useRef<number>(currentRally);
  currentRallyRef.current = currentRally;

  const maxRallyRef = useRef<number>(maxRally);
  maxRallyRef.current = maxRally;

  const timeSpentRef = useRef<number>(timeSpent);
  timeSpentRef.current = timeSpent;

  // AI error noise updated periodically
  const aiNoiseRef = useRef<number>(0);
  const lastNoiseUpdateRef = useRef<number>(0);

  // Continuous movement directions for touch/virtual controls
  const p1MoveDirRef = useRef<'up' | 'down' | null>(null);
  const p2MoveDirRef = useRef<'up' | 'down' | null>(null);

  const setP1MoveDirection = useCallback((dir: 'up' | 'down' | null) => {
    p1MoveDirRef.current = dir;
  }, []);

  const setP2MoveDirection = useCallback((dir: 'up' | 'down' | null) => {
    p2MoveDirRef.current = dir;
  }, []);

  // Discrete delta move helpers (exact same step up & down)
  const moveP1By = useCallback((deltaY: number) => {
    setP1((prev) => ({
      ...prev,
      y: Math.max(0, Math.min(COURT_HEIGHT - PADDLE_HEIGHT, prev.y + deltaY)),
    }));
  }, []);

  const moveP2By = useCallback((deltaY: number) => {
    setP2((prev) => ({
      ...prev,
      y: Math.max(0, Math.min(COURT_HEIGHT - PADDLE_HEIGHT, prev.y + deltaY)),
    }));
  }, []);

  // Serve ball after score or at start
  const serveBall = useCallback((serveTowards: 'left' | 'right') => {
    const freshBall = createInitialBall(serveTowards);
    setBall(freshBall);
    ballRef.current = freshBall;
    setGameStatus('playing');
    soundService.playPop(520);
    vibrationService.tap();
  }, []);

  const startNewGame = useCallback(() => {
    setP1Score(0);
    setP2Score(0);
    setCurrentRally(0);
    setMaxRally(0);
    setTimeSpent(0);
    p1MoveDirRef.current = null;
    p2MoveDirRef.current = null;
    keysPressed.current = {};

    const initialP1 = createPaddle('left');
    const initialP2 = createPaddle('right');
    setP1(initialP1);
    setP2(initialP2);

    const initialBall = createInitialBall('right');
    setBall(initialBall);

    setGameStatus('playing');
    soundService.playPop(600);
  }, []);

  const togglePause = useCallback(() => {
    if (statusRef.current === 'playing') {
      setGameStatus('paused');
      soundService.playClick();
    } else if (statusRef.current === 'paused') {
      setGameStatus('playing');
      soundService.playClick();
    }
  }, []);

  // Direct paddle position setter (for mouse / touch dragging)
  const setP1TargetY = useCallback((normalizedY: number) => {
    const rawY = normalizedY * COURT_HEIGHT - PADDLE_HEIGHT / 2;
    const clampedY = Math.max(0, Math.min(COURT_HEIGHT - PADDLE_HEIGHT, rawY));
    setP1((prev) => ({ ...prev, y: clampedY }));
  }, []);

  const setP2TargetY = useCallback((normalizedY: number) => {
    if (modeRef.current !== 'pvp') return;
    const rawY = normalizedY * COURT_HEIGHT - PADDLE_HEIGHT / 2;
    const clampedY = Math.max(0, Math.min(COURT_HEIGHT - PADDLE_HEIGHT, rawY));
    setP2((prev) => ({ ...prev, y: clampedY }));
  }, []);

  // Main delta-time Game Loop
  useGameLoop(
    (dt) => {
      if (statusRef.current !== 'playing') return;

      // Update AI noise every 400ms
      const now = performance.now();
      if (now - lastNoiseUpdateRef.current > 400) {
        const config = AI_CONFIGS[diffRef.current];
        aiNoiseRef.current = (Math.random() * 2 - 1) * config.predictionNoise;
        lastNoiseUpdateRef.current = now;
      }

      // Continuous movement for Player 1 (Keyboard or Virtual Controls)
      let newP1Y = p1Ref.current.y;
      const isP1Up =
        Boolean(keysPressed.current['ArrowUp'] ||
        keysPressed.current['w'] ||
        keysPressed.current['W'] ||
        p1MoveDirRef.current === 'up');
      const isP1Down =
        Boolean(keysPressed.current['ArrowDown'] ||
        keysPressed.current['s'] ||
        keysPressed.current['S'] ||
        p1MoveDirRef.current === 'down');

      if (isP1Up && !isP1Down) {
        newP1Y = Math.max(0, newP1Y - PADDLE_SPEED * dt);
      } else if (isP1Down && !isP1Up) {
        newP1Y = Math.min(COURT_HEIGHT - PADDLE_HEIGHT, newP1Y + PADDLE_SPEED * dt);
      }
      const updatedP1 = { ...p1Ref.current, y: newP1Y };

      // Continuous movement for Player 2 (in PvP mode)
      let updatedP2 = { ...p2Ref.current };
      if (modeRef.current === 'pvp') {
        let newP2Y = updatedP2.y;
        const isP2Up =
          Boolean(keysPressed.current['i'] ||
          keysPressed.current['I'] ||
          keysPressed.current['8'] ||
          p2MoveDirRef.current === 'up');
        const isP2Down =
          Boolean(keysPressed.current['k'] ||
          keysPressed.current['K'] ||
          keysPressed.current['2'] ||
          p2MoveDirRef.current === 'down');

        if (isP2Up && !isP2Down) {
          newP2Y = Math.max(0, newP2Y - PADDLE_SPEED * dt);
        } else if (isP2Down && !isP2Up) {
          newP2Y = Math.min(COURT_HEIGHT - PADDLE_HEIGHT, newP2Y + PADDLE_SPEED * dt);
        }
        updatedP2.y = newP2Y;
      }

      // Step physics
      const result = stepPongPhysics(
        ballRef.current,
        updatedP1,
        updatedP2,
        dt,
        modeRef.current,
        diffRef.current,
        aiNoiseRef.current
      );

      // Sound & feedback
      if (result.hitPaddle) {
        soundService.playPaddleHit(result.paddleHitPitch);
        vibrationService.tap();
        const nextRally = currentRallyRef.current + 1;
        setCurrentRally(nextRally);
        setMaxRally((prev) => Math.max(prev, nextRally));
      } else if (result.hitWall) {
        soundService.playWallHit();
      }

      // Handle Goal / Score
      if (result.scored) {
        soundService.playScore();
        vibrationService.medium();
        setCurrentRally(0);

        if (result.scored === 'player1') {
          const newScore = p1ScoreRef.current + 1;
          setP1Score(newScore);

          if (newScore >= targetScoreRef.current) {
            // Player 1 Victory
            setGameStatus('gameover');
            soundService.playWin();
            vibrationService.success();
            onGameOver?.(
              {
                player1Score: newScore,
                player2Score: p2ScoreRef.current,
                rallies: currentRallyRef.current,
                maxRally: maxRallyRef.current,
                winner: 'player1',
                timeSpent: timeSpentRef.current,
              },
              'player1'
            );
            return;
          } else {
            // Next serve towards player 2
            serveBall('right');
            return;
          }
        } else {
          const newScore = p2ScoreRef.current + 1;
          setP2Score(newScore);

          if (newScore >= targetScoreRef.current) {
            // Player 2 / CPU Victory
            setGameStatus('gameover');
            if (modeRef.current === 'pve') {
              soundService.playGameOver();
              vibrationService.error();
            } else {
              soundService.playWin();
              vibrationService.success();
            }
            onGameOver?.(
              {
                player1Score: p1ScoreRef.current,
                player2Score: newScore,
                rallies: currentRallyRef.current,
                maxRally: maxRallyRef.current,
                winner: 'player2',
                timeSpent: timeSpentRef.current,
              },
              'player2'
            );
            return;
          } else {
            // Next serve towards player 1
            serveBall('left');
            return;
          }
        }
      }

      setBall(result.ball);
      setP1(result.p1);
      setP2(result.p2);
    },
    gameStatus === 'playing'
  );

  // Time tracker
  useEffect(() => {
    if (gameStatus !== 'playing') return;
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStatus]);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        togglePause();
        return;
      }

      if (e.key === ' ' && statusRef.current === 'serving') {
        serveBall('right');
        return;
      }

      keysPressed.current[e.key] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
    };

    const handleWindowBlur = () => {
      keysPressed.current = {};
      p1MoveDirRef.current = null;
      p2MoveDirRef.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [togglePause, serveBall]);

  // Touch handlers for direct on-screen movement
  const handleTouchMove = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (statusRef.current !== 'playing') return;
      const target = e.currentTarget.getBoundingClientRect();
      const touch = e.touches[0];
      const normalizedY = (touch.clientY - target.top) / target.height;
      setP1TargetY(normalizedY);
    },
    [setP1TargetY]
  );

  return {
    mode,
    setMode,
    difficulty,
    setDifficulty,
    targetScore,
    setTargetScore,
    ball,
    p1,
    p2,
    p1Score,
    p2Score,
    currentRally,
    maxRally,
    timeSpent,
    gameStatus,
    startNewGame,
    togglePause,
    setP1TargetY,
    setP2TargetY,
    moveP1By,
    moveP2By,
    setP1MoveDirection,
    setP2MoveDirection,
    handleTouchMove,
  };
}
