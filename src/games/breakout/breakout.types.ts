export type BrickType = 'normal' | 'strong' | 'armored';

export interface Brick {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: BrickType;
  maxHp: number;
  hp: number;
  points: number;
  destroyed: boolean;
  color: string;
  powerUp?: PowerUpType;
}

export type PowerUpType = 'multiball' | 'widepaddle' | 'extralife';

export interface ActivePowerUp {
  id: string;
  type: PowerUpType;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
}

export interface BreakoutBall {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
}

export interface BreakoutPaddle {
  x: number;
  y: number;
  width: number;
  height: number;
  baseWidth: number;
  isWide: boolean;
  wideTimer: number; // seconds remaining
}

export type BreakoutGameStatus = 'idle' | 'ready' | 'playing' | 'paused' | 'levelcomplete' | 'victory' | 'gameover';

export interface BreakoutStats {
  score: number;
  level: number;
  lives: number;
  bricksDestroyed: number;
  powerUpsCollected: number;
  combo: number;
  maxCombo: number;
  timeSpent: number;
}
