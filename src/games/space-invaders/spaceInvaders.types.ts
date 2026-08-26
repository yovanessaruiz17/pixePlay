export type InvaderType = 'basic' | 'fast' | 'strong';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Invader {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: InvaderType;
  hp: number;
  maxHp: number;
  points: number;
  color: string;
  animFrame: number;
}

export type ProjectileOwner = 'player' | 'enemy' | 'boss';

export interface SpaceProjectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  owner: ProjectileOwner;
  color: string;
}

export type PowerUpType = 'rapidfire' | 'shield' | 'tripleshot' | 'extralife';

export interface ActivePowerUp {
  id: string;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  type: PowerUpType;
}

export interface BossEnemy {
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  vx: number;
  shootCooldown: number;
  attackTimer: number;
  phase: number;
  isDefeated: boolean;
}

export interface SpaceParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface SpaceBackgroundStar {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
}

export interface PlayerShip {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  fireCooldown: number;
  isInvulnerable: boolean;
  invulnerableTimer: number;
  hasShield: boolean;
  hasRapidFire: boolean;
  rapidFireTimer: number;
  hasTripleShot: boolean;
  tripleShotTimer: number;
}

export type SpaceInvadersStatus = 
  | 'idle' 
  | 'playing' 
  | 'paused' 
  | 'wave_complete' 
  | 'boss' 
  | 'game_over' 
  | 'invasion' 
  | 'victory';

export type SpaceDifficulty = 'easy' | 'normal' | 'hard';

export interface SpaceInvadersStats {
  score: number;
  wave: number;
  lives: number;
  enemiesDefeated: number;
  bossesDefeated: number;
  combo: number;
  maxCombo: number;
  powerUpsCollected: number;
  shotsFired: number;
  shotsHit: number;
  timeSpent: number;
  damageTakenThisWave: boolean;
}
