export type PongGameMode = 'pve' | 'pvp';

export type PongDifficulty = 'easy' | 'medium' | 'hard';

export type PongTargetScore = 5 | 7 | 11;

export type PongGameStatus = 'idle' | 'serving' | 'playing' | 'paused' | 'gameover';

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  vy: number;
  targetY?: number;
}

export interface PongStats {
  player1Score: number;
  player2Score: number;
  rallies: number;
  maxRally: number;
  winner: 'player1' | 'player2' | null;
  timeSpent: number;
}
