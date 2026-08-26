export const CANVAS_WIDTH = 600;
export const CANVAS_HEIGHT = 720;

export const PLAYER_BASE_WIDTH = 44;
export const PLAYER_BASE_HEIGHT = 26;
export const PLAYER_BASE_SPEED = 340;
export const PLAYER_DEFAULT_COOLDOWN = 0.26;
export const PLAYER_RAPID_COOLDOWN = 0.13;

export const INITIAL_LIVES = 3;
export const MAX_LIVES = 5;
export const INVULNERABILITY_DURATION_SEC = 1.5;
export const POWERUP_DURATION_SEC = 8.5;
export const POWERUP_DROP_CHANCE = 0.16;

export const BOSS_INTERVAL_WAVES = 5;
export const TOTAL_MAIN_WAVES = 10;

export const DIFFICULTY_CONFIG = {
  easy: {
    enemySpeedMultiplier: 0.8,
    enemyShootFrequency: 0.7,
    playerCooldownMultiplier: 0.9,
    bossHpMultiplier: 0.8,
    scoreMultiplier: 0.9,
  },
  normal: {
    enemySpeedMultiplier: 1.0,
    enemyShootFrequency: 1.0,
    playerCooldownMultiplier: 1.0,
    bossHpMultiplier: 1.0,
    scoreMultiplier: 1.0,
  },
  hard: {
    enemySpeedMultiplier: 1.25,
    enemyShootFrequency: 1.35,
    playerCooldownMultiplier: 1.05,
    bossHpMultiplier: 1.3,
    scoreMultiplier: 1.25,
  },
};

export const ENEMY_TYPES_CONFIG = {
  basic: {
    points: 100,
    hp: 1,
    color: '#10b981', // emerald
    label: 'Caza Invasor',
  },
  fast: {
    points: 150,
    hp: 1,
    color: '#eab308', // amber
    label: 'Interceptor Veloz',
  },
  strong: {
    points: 250,
    hp: 2,
    color: '#a855f7', // purple
    label: 'Acorazado Estelar',
  },
};
