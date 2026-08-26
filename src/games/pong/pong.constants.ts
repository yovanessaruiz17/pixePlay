import { PongDifficulty } from './pong.types';

export const COURT_WIDTH = 800;
export const COURT_HEIGHT = 500;

export const PADDLE_WIDTH = 14;
export const PADDLE_HEIGHT = 90;
export const PADDLE_OFFSET_X = 24;

export const BALL_RADIUS = 8;
export const INITIAL_BALL_SPEED = 420; // pixels per second
export const SPEED_INCREMENT_PER_HIT = 18;
export const MAX_BALL_SPEED = 780;

export const PADDLE_SPEED = 460; // pixels per second for keyboard/smooth moves

// AI settings per difficulty
export interface AiConfig {
  speed: number; // max pixels per second
  reactionDelaySec: number;
  predictionNoise: number; // random offset in pixels
  trackingFactor: number;
}

export const AI_CONFIGS: Record<PongDifficulty, AiConfig> = {
  easy: {
    speed: 280,
    reactionDelaySec: 0.28,
    predictionNoise: 40,
    trackingFactor: 0.65,
  },
  medium: {
    speed: 380,
    reactionDelaySec: 0.12,
    predictionNoise: 18,
    trackingFactor: 0.85,
  },
  hard: {
    speed: 460,
    reactionDelaySec: 0.04,
    predictionNoise: 6,
    trackingFactor: 0.96,
  },
};
